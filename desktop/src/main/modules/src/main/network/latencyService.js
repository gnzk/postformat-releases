// src/main/network/latencyService.ts
/**
* Teste de latência REAL. Usa System.Net.NetworkInformation.Ping em um script
* PowerShell fixo, sem shell e sem host livre. O gateway é resolvido no main e
* nunca é exibido: o resultado persistido usa o rótulo "gateway".
*/
var HISTORY_LIMIT$1 = 100;
var HISTORY_MAX_BYTES$1 = 2097152;
var DEFAULT_HISTORY_LIMIT = 20;
var TARGET_HOSTS = {
	cloudflare: "1.1.1.1",
	google: "8.8.8.8",
	quad9: "9.9.9.9"
};
var POWERSHELL_PREFIX$2 = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference='Stop'"
].join("; ");
var GATEWAY_SCRIPT = [
	POWERSHELL_PREFIX$2,
	"$route=Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1",
	"if ($null -eq $route) { exit 8 }",
	"[string]$route.NextHop"
].join("; ");
var PING_SCRIPT = [
	POWERSHELL_PREFIX$2,
	"$ping=New-Object System.Net.NetworkInformation.Ping",
	"$samples=@()",
	"for ($i=0; $i -lt [int]$env:PF_PING_COUNT; $i++) {",
	"try {",
	"$reply=$ping.Send($env:PF_PING_HOST,1000)",
	"if ($reply.Status -eq 'Success') { $samples += [double]$reply.RoundtripTime } else { $samples += $null }",
	"} catch { $samples += $null }",
	"if ($i -lt ([int]$env:PF_PING_COUNT - 1)) { Start-Sleep -Milliseconds ([int]$env:PF_PING_INTERVAL) }",
	"}",
	"$ping.Dispose()",
	"$samples | ConvertTo-Json -Compress"
].join("; ");
var LatencyHistoryFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	results: zod.z.array(LatencyTestResultSchema).max(HISTORY_LIMIT$1)
}).strict();
function invalid(messageKey) {
	return new AppErrorException(createAppError({
		code: "VALIDATION",
		messageKey,
		retryable: false
	}));
}
function safeJson$5(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
function roundOne(value) {
	return Math.round(value * 10) / 10;
}
function parseIPv4(value) {
	const parts = value.trim().split(".");
	if (parts.length !== 4) return null;
	const octets = parts.map((part) => Number.parseInt(part, 10));
	if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) return null;
	return octets.join(".");
}
function samplesFromOutput(stdout, count) {
	const parsed = safeJson$5(stdout);
	const raw = Array.isArray(parsed) ? parsed : parsed === null ? [] : [parsed];
	return Array.from({ length: count }, (_, index) => {
		const value = raw[index];
		return typeof value === "number" && Number.isFinite(value) && value >= 0 ? roundOne(value) : null;
	});
}
function calculatePingResult(targetId, host, samples, errorKey) {
	const receivedSamples = samples.filter((sample) => sample !== null);
	const sent = samples.length;
	const received = receivedSamples.length;
	const lossPercent = sent === 0 ? 0 : roundOne((sent - received) / sent * 100);
	if (receivedSamples.length === 0) return {
		targetId,
		host,
		sent,
		received: 0,
		lossPercent: 100,
		minMs: null,
		avgMs: null,
		maxMs: null,
		jitterMs: null,
		samplesMs: [...samples],
		...errorKey ? { errorKey } : {}
	};
	const avg = receivedSamples.reduce((sum, sample) => sum + sample, 0) / receivedSamples.length;
	const jitterValues = [];
	for (let index = 1; index < samples.length; index += 1) {
		const previous = samples[index - 1];
		const current = samples[index];
		if (previous !== null && previous !== void 0 && current !== null && current !== void 0) jitterValues.push(Math.abs(current - previous));
	}
	return {
		targetId,
		host,
		sent,
		received,
		lossPercent,
		minMs: roundOne(Math.min(...receivedSamples)),
		avgMs: roundOne(avg),
		maxMs: roundOne(Math.max(...receivedSamples)),
		jitterMs: jitterValues.length > 0 ? roundOne(jitterValues.reduce((sum, value) => sum + value, 0) / jitterValues.length) : null,
		samplesMs: [...samples],
		...errorKey ? { errorKey } : {}
	};
}
var LatencyHistoryStore = class {
	directory;
	filePath;
	constructor(directory) {
		this.directory = directory;
		this.filePath = node_path.default.join(directory, "latency-history.json");
	}
	async list() {
		try {
			const raw = await readJsonFile(this.filePath, HISTORY_MAX_BYTES$1);
			if (raw === null) return [];
			const parsed = LatencyHistoryFileSchema.safeParse(raw);
			return parsed.success ? [...parsed.data.results] : [];
		} catch {
			return [];
		}
	}
	async append(result) {
		const next = [result, ...await this.list()].slice(0, HISTORY_LIMIT$1);
		await writeJsonAtomic(this.filePath, {
			schemaVersion: 1,
			results: next
		}, this.directory);
	}
};
var DefaultLatencyService = class {
	executor;
	store;
	clock;
	ids;
	constructor(options) {
		this.executor = options.executor;
		this.store = new LatencyHistoryStore(options.directory);
		this.clock = options.clock;
		this.ids = options.ids ?? { uuid: () => (0, node_crypto.randomUUID)() };
	}
	async runLatencyTest(rawRequest) {
		const parsed = LatencyTestRequestSchema.safeParse(rawRequest);
		if (!parsed.success) throw invalid("errors.network.invalidLatencyRequest");
		const request = parsed.data;
		const startedAt = this.clock.now().toISOString();
		const gateway = request.targets.includes("gateway") ? await this.resolveGateway() : null;
		const targets = await Promise.all(request.targets.map(async (targetId) => {
			if (targetId === "gateway") {
				if (!gateway) return calculatePingResult("gateway", "gateway", Array.from({ length: request.pingCount }, () => null), "errors.network.gatewayUnavailable");
				return this.pingTarget("gateway", gateway, "gateway", request.pingCount, request.intervalMs);
			}
			return this.pingTarget(targetId, TARGET_HOSTS[targetId], TARGET_HOSTS[targetId], request.pingCount, request.intervalMs);
		}));
		const averageValues = targets.map((target) => target.avgMs).filter((value) => value !== null);
		const jitterValues = targets.map((target) => target.jitterMs).filter((value) => value !== null);
		const sent = targets.reduce((sum, target) => sum + target.sent, 0);
		const received = targets.reduce((sum, target) => sum + target.received, 0);
		const result = LatencyTestResultSchema.parse({
			schemaVersion: 1,
			id: this.ids.uuid(),
			startedAt,
			finishedAt: this.clock.now().toISOString(),
			targets,
			averageMs: averageValues.length > 0 ? roundOne(averageValues.reduce((sum, value) => sum + value, 0) / averageValues.length) : null,
			jitterMs: jitterValues.length > 0 ? roundOne(jitterValues.reduce((sum, value) => sum + value, 0) / jitterValues.length) : null,
			lossPercent: sent === 0 ? 0 : roundOne((sent - received) / sent * 100)
		});
		await this.store.append(result);
		return result;
	}
	async getHistory(limit = DEFAULT_HISTORY_LIMIT) {
		if (!Number.isInteger(limit) || limit < 1 || limit > HISTORY_LIMIT$1) throw invalid("errors.network.invalidHistoryLimit");
		return (await this.store.list()).slice(0, limit);
	}
	async compareLatest() {
		const results = await this.store.list();
		const current = results[0];
		if (!current) return null;
		const previous = results[1] ?? null;
		if (!previous) return {
			currentResultId: current.id,
			previousResultId: null,
			averageDeltaMs: null,
			jitterDeltaMs: null,
			lossDeltaPercent: null,
			verdict: "unknown"
		};
		const averageDeltaMs = current.averageMs !== null && previous.averageMs !== null ? roundOne(current.averageMs - previous.averageMs) : null;
		const jitterDeltaMs = current.jitterMs !== null && previous.jitterMs !== null ? roundOne(current.jitterMs - previous.jitterMs) : null;
		const lossDeltaPercent = roundOne(current.lossPercent - previous.lossPercent);
		let verdict = "unknown";
		if (lossDeltaPercent <= -1) verdict = "improved";
		else if (lossDeltaPercent >= 1) verdict = "worse";
		else if (averageDeltaMs !== null) {
			const threshold = Math.max(2, (previous.averageMs ?? 0) * .05);
			if (averageDeltaMs <= -threshold) verdict = "improved";
			else if (averageDeltaMs >= threshold) verdict = "worse";
			else verdict = "unchanged";
		}
		return {
			currentResultId: current.id,
			previousResultId: previous.id,
			averageDeltaMs,
			jitterDeltaMs,
			lossDeltaPercent,
			verdict
		};
	}
	async flushDns() {
		const result = await this.runPowerShell([POWERSHELL_PREFIX$2, "Clear-DnsClientCache"].join("; "), "network.dns.flush", 2e4);
		return DnsCacheFlushResultSchema.parse({
			success: result !== null,
			messageKey: result !== null ? "network.dns.flushSuccess" : "errors.network.dnsFlushFailed"
		});
	}
	async resolveGateway() {
		const result = await this.runPowerShell(GATEWAY_SCRIPT, "network.latency.gateway", 15e3);
		if (!result) return null;
		const match = result.stdout.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/);
		return match ? parseIPv4(match[0]) : null;
	}
	async pingTarget(targetId, host, displayHost, count, intervalMs) {
		const result = await this.runPowerShell(PING_SCRIPT, "network.latency.ping", Math.min(12e4, count * (intervalMs + 1200) + 5e3), {
			PF_PING_HOST: host,
			PF_PING_COUNT: String(count),
			PF_PING_INTERVAL: String(intervalMs)
		});
		if (!result) return calculatePingResult(targetId, displayHost, Array.from({ length: count }, () => null), "errors.network.latencyFailed");
		return calculatePingResult(targetId, displayHost, samplesFromOutput(result.stdout, count));
	}
	async runPowerShell(script, purpose, timeoutMs, env = {}) {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				script
			],
			purpose,
			requiresElevation: false,
			timeoutMs,
			sensitiveOutput: true,
			env
		};
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0 || result.timedOut) return null;
			return result;
		} catch {
			return null;
		}
	}
};
