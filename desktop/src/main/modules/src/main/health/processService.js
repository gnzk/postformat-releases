// src/main/health/processService.ts
var PROCESS_LIST_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"Get-Process -ErrorAction SilentlyContinue | Select-Object Id,ProcessName,WorkingSet64,Company,Product,Description | ConvertTo-Json -Compress -Depth 3"
];
var TERMINATE_SCRIPT = [
	"$ProgressPreference='SilentlyContinue'",
	"$target=Get-Process -Id ([int]$env:PF_PID) -ErrorAction SilentlyContinue",
	"if(-not $target){exit 2}",
	"$blocked=@('system','registry','smss','csrss','wininit','services','lsass','winlogon','dwm','svchost','fontdrvhost','sihost','ctfmon','explorer','electron','postformat')",
	"if($blocked -contains $target.ProcessName.ToLowerInvariant()){exit 3}",
	"Stop-Process -Id $target.Id -Force",
	"exit 0"
];
function processError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
var DefaultProcessService = class {
	executor;
	logger;
	constructor(options) {
		this.executor = options.executor;
		if (options.logger) this.logger = options.logger;
	}
	async list() {
		let raw;
		try {
			raw = await runPowerShellJson(this.executor, PROCESS_LIST_SCRIPT, "processes.list", { timeoutMs: 45e3 });
		} catch {
			this.logger?.warn("processes.list_failed");
			throw processError("IO", "errors.processes.listFailed");
		}
		const processes = [];
		for (const record of asRecordArray(raw).slice(0, 2e3)) {
			const pid = finiteNumber(record["Id"]);
			const nameRaw = textValue(record["ProcessName"], 160);
			if (pid === null || pid <= 0 || !Number.isInteger(pid) || !nameRaw) continue;
			const nameParsed = ProcessNameSchema.safeParse(nameRaw);
			if (!nameParsed.success) continue;
			const name = nameParsed.data;
			const knowledge = findProcessKnowledge(name);
			const ramBytes = finiteNumber(record["WorkingSet64"]);
			const ramMb = ramBytes !== null ? Math.max(0, ramBytes / 1024 ** 2) : 0;
			const protectedProcess = PROTECTED_PROCESS_NAMES.has(name.toLowerCase()) || knowledge?.recommendation === "system";
			const impact = protectedProcess ? "high" : ramMb >= 1500 ? "high" : ramMb >= 400 ? "medium" : ramMb > 0 ? "low" : "unknown";
			processes.push({
				pid: Math.round(pid),
				name,
				displayName: textValue(record["Product"], 160) ?? textValue(record["Description"], 160) ?? knowledge?.displayName ?? null,
				publisher: textValue(record["Company"], 160) ?? knowledge?.developer ?? null,
				descriptionKey: null,
				ramMb: Math.round(ramMb * 10) / 10,
				cpuPercent: null,
				impact,
				protected: protectedProcess,
				knowledgeId: knowledge?.id ?? null
			});
		}
		return processes.sort((a, b) => b.ramMb - a.ramMb || a.name.localeCompare(b.name));
	}
	async terminate(rawRequest) {
		const request = TerminateProcessRequestSchema.parse(rawRequest);
		const result = await this.executor.run({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				TERMINATE_SCRIPT.join("; ")
			],
			purpose: "processes.terminate",
			requiresElevation: false,
			timeoutMs: 2e4,
			sensitiveOutput: true,
			env: { PF_PID: String(request.pid) }
		});
		if (result.exitCode === 0) {
			this.logger?.warn("processes.terminated");
			return;
		}
		if (result.exitCode === 2) throw processError("NOT_FOUND", "errors.processes.notFound");
		if (result.exitCode === 3) throw processError("PERMISSION_DENIED", "errors.processes.protected");
		throw processError("IO", "errors.processes.terminateFailed");
	}
	async getKnowledgeBase() {
		return PROCESS_KNOWLEDGE.map((entry) => ({ ...entry }));
	}
};
