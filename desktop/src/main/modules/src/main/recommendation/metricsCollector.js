// src/main/recommendation/metricsCollector.ts
var METRICS_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference=\"SilentlyContinue\"",
	"$os=Get-CimInstance -ClassName Win32_OperatingSystem",
	"$processCount=@(Get-Process).Count",
	"$serviceCount=@(Get-CimInstance -ClassName Win32_Service|Where-Object { $_.State -eq \"Running\" }).Count",
	"$bootSeconds=$null",
	"try { $event=Get-WinEvent -FilterHashtable @{LogName=\"System\";ProviderName=\"Microsoft-Windows-Diagnostics-Performance\";Id=100} -MaxEvents 1 -ErrorAction Stop; $xml=[xml]$event.ToXml(); foreach ($data in @($xml.Event.EventData.Data)) { if ([string]$data.Name -eq \"BootTime\") { $bootSeconds=[double]($data.\"#text\")/1000.0 } } } catch {}",
	"$usedMb=[math]::Round(([double]$os.TotalVisibleMemorySize-[double]$os.FreePhysicalMemory)/1024.0,1)",
	"[ordered]@{backgroundProcesses=[int]$processCount;idleRamMb=[double]$usedMb;activeServices=[int]$serviceCount;bootTimeSeconds=$bootSeconds}|ConvertTo-Json -Compress"
].join("; ");
if (METRICS_SCRIPT.includes("\n") || METRICS_SCRIPT.includes("\r")) throw new Error("Script de métricas não pode conter quebra de linha.");
/**
* Contagens técnicas para antes/depois. Não coleta nomes de processos,
* usuários, caminhos, rede ou qualquer identificador.
*/
var WindowsMetricsCollector = class {
	executor;
	clock;
	constructor(options) {
		this.executor = options.executor;
		this.clock = options.clock;
	}
	async collect() {
		try {
			const result = await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					METRICS_SCRIPT
				],
				purpose: "metrics.system.snapshot",
				requiresElevation: false,
				timeoutMs: 6e4,
				sensitiveOutput: true,
				env: {}
			});
			if (result.exitCode !== 0 || result.timedOut) throw new Error("metrics command failed");
			const payload = parseJsonObject(result.stdout);
			if (!payload) throw new Error("invalid metrics payload");
			const processes = readNumber(payload.backgroundProcesses);
			const ram = readNumber(payload.idleRamMb);
			const services = readNumber(payload.activeServices);
			const boot = readNumber(payload.bootTimeSeconds);
			if (processes === null || ram === null || services === null) throw new Error("missing metrics fields");
			return BeforeAfterMetricsSchema.parse({
				capturedAt: this.clock.now().toISOString(),
				backgroundProcesses: Math.max(0, Math.trunc(processes)),
				idleRamMb: Math.max(0, Math.round(ram * 10) / 10),
				activeServices: Math.max(0, Math.trunc(services)),
				bootTimeSeconds: boot !== null && Number.isFinite(boot) && boot >= 0 ? Math.round(boot * 10) / 10 : null
			});
		} catch {
			throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.metrics.collectFailed",
				retryable: true
			}));
		}
	}
};
