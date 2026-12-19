// src/main/overlay/overlayMetricsService.ts
var SYSTEM_METRICS_SCRIPT = [
	[
		"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
		"$ProgressPreference='SilentlyContinue'",
		"$ErrorActionPreference='Stop'"
	].join("; "),
	"$cpu=(Get-CimInstance -ClassName Win32_Processor -ErrorAction Stop | Measure-Object -Property LoadPercentage -Average).Average",
	"$os=Get-CimInstance -ClassName Win32_OperatingSystem -ErrorAction Stop",
	"$total=[double]$os.TotalVisibleMemorySize",
	"$free=[double]$os.FreePhysicalMemory",
	"$ram=$null",
	"if ($total -gt 0) { $ram=[math]::Round((($total-$free)/$total)*100,1) }",
	"[ordered]@{cpuPercent=$cpu;ramPercent=$ram}|ConvertTo-Json -Compress"
].join("; ");
var CACHE_TTL_MS = 3e3;
function clampPercent$1(value) {
	if (typeof value !== "number" || !Number.isFinite(value)) return null;
	return Math.min(100, Math.max(0, Math.round(value * 10) / 10));
}
function safeJson$4(stdout) {
	try {
		return JSON.parse(stdout);
	} catch {
		return null;
	}
}
/**
* Métricas somente leitura do mini-overlay. CPU/RAM vêm de CIM; ping é o último
* teste persistido. FPS/GPU continuam nulos nesta fase e a UI não inventa.
*/
var OverlayMetricsService = class {
	executor;
	latency;
	clock;
	cached = null;
	inFlight = null;
	constructor(options) {
		this.executor = options.executor;
		this.latency = options.latency;
		this.clock = options.clock;
	}
	async collect() {
		if (this.cached && this.cached.expiresAt > Date.now()) return this.cached.value;
		if (this.inFlight) return this.inFlight;
		this.inFlight = this.collectInternal().finally(() => {
			this.inFlight = null;
		});
		return this.inFlight;
	}
	async collectInternal() {
		const [system, history] = await Promise.all([this.readSystemMetrics(), this.readLatency().catch(() => null)]);
		const metrics = OverlayMetricsSchema.parse({
			capturedAt: this.clock.now().toISOString(),
			cpuPercent: system.cpuPercent,
			ramPercent: system.ramPercent,
			gpuPercent: null,
			pingMs: history?.[0]?.averageMs ?? null,
			fps: null,
			fpsSource: "none"
		});
		this.cached = {
			value: metrics,
			expiresAt: Date.now() + CACHE_TTL_MS
		};
		return metrics;
	}
	async readSystemMetrics() {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				SYSTEM_METRICS_SCRIPT
			],
			purpose: "overlay.metrics.system",
			requiresElevation: false,
			timeoutMs: 15e3,
			sensitiveOutput: true,
			env: {}
		};
		let result;
		try {
			result = await this.executor.run(request);
		} catch {
			return {
				cpuPercent: null,
				ramPercent: null
			};
		}
		if (result.exitCode !== 0 || result.timedOut) return {
			cpuPercent: null,
			ramPercent: null
		};
		const payload = safeJson$4(result.stdout);
		if (!payload || typeof payload !== "object") return {
			cpuPercent: null,
			ramPercent: null
		};
		const record = payload;
		return {
			cpuPercent: clampPercent$1(record.cpuPercent),
			ramPercent: clampPercent$1(record.ramPercent)
		};
	}
	async readLatency() {
		return this.latency.getHistory(1);
	}
};
