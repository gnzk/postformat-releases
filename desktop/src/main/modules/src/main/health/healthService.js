// src/main/health/healthService.ts
var SMART_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"Get-PhysicalDisk -ErrorAction SilentlyContinue | ForEach-Object { $disk=$_; $rel=$disk | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue; [pscustomobject]@{ name=$disk.FriendlyName; media=\"$($disk.MediaType)\"; bus=\"$($disk.BusType)\"; health=\"$($disk.HealthStatus)\"; operational=(@($disk.OperationalStatus) -join \",\"); wear=$(if($rel){$rel.Wear}else{$null}); hours=$(if($rel){$rel.PowerOnHours}else{$null}); temp=$(if($rel){$rel.Temperature}else{$null}) } } | ConvertTo-Json -Compress -Depth 3"
];
var TEMPERATURE_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { Get-CimInstance -Namespace 'root/wmi' -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction Stop | Select-Object InstanceName,CurrentTemperature | ConvertTo-Json -Compress -Depth 3 } catch { '[]' }"
];
var BATTERY_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { $battery=Get-CimInstance Win32_Battery -ErrorAction Stop | Select-Object -First 1; if(-not $battery){ [pscustomobject]@{present=$false} | ConvertTo-Json -Compress } else { $full=Get-CimInstance -Namespace 'root/wmi' -ClassName BatteryFullChargedCapacity -ErrorAction SilentlyContinue | Select-Object -First 1; $static=Get-CimInstance -Namespace 'root/wmi' -ClassName BatteryStaticData -ErrorAction SilentlyContinue | Select-Object -First 1; [pscustomobject]@{present=$true; design=$(if($static){$static.DesignedCapacity}else{$null}); full=$(if($full){$full.FullChargedCapacity}else{$null}); cycles=$(if($static -and $static.PSObject.Properties['CycleCount']){$static.CycleCount}else{$null})} | ConvertTo-Json -Compress } } catch { [pscustomobject]@{present=$false} | ConvertTo-Json -Compress }"
];
var USAGE_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$os=Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue",
	"$cpu=(Get-CimInstance Win32_Processor -ErrorAction SilentlyContinue | Measure-Object -Property LoadPercentage -Average).Average",
	"$disk=Get-CimInstance Win32_LogicalDisk -Filter \"DeviceID='$env:PF_MOUNT'\" -ErrorAction SilentlyContinue",
	"[pscustomobject]@{cpu=$cpu; totalKb=$os.TotalVisibleMemorySize; freeKb=$os.FreePhysicalMemory; diskFree=$disk.FreeSpace; lastBoot=$(if($os){$os.LastBootUpTime.ToString(\"o\")}else{$null}); now=(Get-Date).ToString(\"o\")} | ConvertTo-Json -Compress"
];
var BOOT_HISTORY_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Diagnostics-Performance/Operational'; Id=100} -MaxEvents 30 -ErrorAction Stop | ForEach-Object { [pscustomobject]@{time=$_.TimeCreated.ToString('o'); bootMs=$_.Properties[0].Value} } | ConvertTo-Json -Compress -Depth 3 } catch { '[]' }"
];
var BLUESCREEN_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001; ProviderName='Microsoft-Windows-WER-SystemErrorReporting'} -MaxEvents 20 -ErrorAction Stop | ForEach-Object { [pscustomobject]@{time=$_.TimeCreated.ToString('o'); message=$_.Message} } | ConvertTo-Json -Compress -Depth 3 } catch { '[]' }"
];
var MINIDUMP_DIRECTORY = "C:\\Windows\\Minidump";
function safeMount(mount) {
	return mount && /^[A-Za-z]:$/.test(mount) ? mount : "C:";
}
function buildAlerts(overview) {
	const alerts = [];
	overview.disks.forEach((disk, index) => {
		if (disk.status === "critical") alerts.push({
			id: `health-disk-${index + 1}`,
			severity: "critical",
			code: "disk-health-critical",
			messageKey: "health.alert.diskCritical",
			params: {
				disk: disk.diskName,
				health: disk.healthPercent ?? 0
			},
			action: "open-smart"
		});
		else if (disk.status === "warning") alerts.push({
			id: `health-disk-${index + 1}`,
			severity: "warning",
			code: "disk-health-warning",
			messageKey: "health.alert.diskWarning",
			params: {
				disk: disk.diskName,
				health: disk.healthPercent ?? 0
			},
			action: "open-smart"
		});
	});
	if (overview.usage.systemDiskFreeGb !== null) {
		if (overview.usage.systemDiskFreeGb < 5) alerts.push({
			id: "health-disk-free",
			severity: "critical",
			code: "disk-free-critical",
			messageKey: "health.alert.diskFreeCritical",
			params: { freeGb: overview.usage.systemDiskFreeGb },
			action: "open-cleanup"
		});
		else if (overview.usage.systemDiskFreeGb < 10) alerts.push({
			id: "health-disk-free",
			severity: "warning",
			code: "disk-free-warning",
			messageKey: "health.alert.diskFreeWarning",
			params: { freeGb: overview.usage.systemDiskFreeGb },
			action: "open-cleanup"
		});
	}
	const ramPercent = overview.usage.ramTotalMb > 0 ? overview.usage.ramUsedMb / overview.usage.ramTotalMb * 100 : 0;
	if (ramPercent >= 92) alerts.push({
		id: "health-ram-pressure",
		severity: "warning",
		code: "ram-pressure",
		messageKey: "health.alert.ramPressure",
		params: { percent: Math.round(ramPercent) },
		action: "open-health"
	});
	if (overview.battery && overview.battery.healthPercent !== null) {
		if (overview.battery.healthPercent < 40) alerts.push({
			id: "health-battery-poor",
			severity: "warning",
			code: "battery-health-poor",
			messageKey: "health.alert.batteryPoor",
			params: { percent: overview.battery.healthPercent },
			action: "open-battery"
		});
		else if (overview.battery.healthPercent < 60) alerts.push({
			id: "health-battery-fair",
			severity: "info",
			code: "battery-health-fair",
			messageKey: "health.alert.batteryFair",
			params: { percent: overview.battery.healthPercent },
			action: "open-battery"
		});
	}
	if (overview.bootTimeSeconds !== null && overview.bootTimeSeconds > 120) alerts.push({
		id: "health-boot-slow",
		severity: "info",
		code: "boot-slow",
		messageKey: "health.alert.bootSlow",
		params: { seconds: overview.bootTimeSeconds },
		action: "open-health"
	});
	return alerts.slice(0, 30);
}
var DefaultHealthService = class {
	executor;
	hardware;
	documentsPath;
	clock;
	listProcesses;
	logger;
	constructor(options) {
		this.executor = options.executor;
		this.hardware = options.hardware;
		this.documentsPath = options.documentsPath;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.listProcesses) this.listProcesses = options.listProcesses;
		if (options.logger) this.logger = options.logger;
	}
	async getDiskHealth() {
		return parseSmartDiskHealth(await this.safeJson(SMART_SCRIPT, "health.smart"));
	}
	async getTemperatures() {
		const [acpiRaw, disks] = await Promise.all([this.safeJson(TEMPERATURE_SCRIPT, "health.temperatures"), this.getDiskHealth()]);
		const readings = parseAcpiTemperatures(acpiRaw);
		for (const disk of disks) {
			if (disk.temperatureC === null) continue;
			readings.push({
				label: disk.diskName,
				kind: "disk",
				celsius: disk.temperatureC,
				source: "wmi"
			});
		}
		return readings.slice(0, 32);
	}
	async getBatteryHealth() {
		const battery = parseBatteryHealth(await this.safeJson(BATTERY_SCRIPT, "health.battery"));
		return battery?.present ? battery : null;
	}
	async getBootHistory() {
		return parseBootHistory(await this.safeJson(BOOT_HISTORY_SCRIPT, "health.boot-history"));
	}
	async getBluescreens() {
		const [raw, dumps] = await Promise.all([this.safeJson(BLUESCREEN_SCRIPT, "health.bluescreens"), this.readMinidumps()]);
		return addMinidumpEvents(parseBluescreenEvents(raw), dumps);
	}
	async getOverview() {
		const cached = await this.hardware.getCached().catch(() => null);
		const mount = safeMount(cached?.systemDisk.volumeMount);
		const fallbackRamMb = cached?.memory.totalMb ?? 1;
		const [usageRaw, disks, temperatures, battery, bootHistory] = await Promise.all([
			runPowerShellJson(this.executor, USAGE_SCRIPT, "health.usage", {
				environment: { PF_MOUNT: mount },
				timeoutMs: 45e3
			}),
			this.getDiskHealth(),
			this.getTemperatures(),
			this.getBatteryHealth(),
			this.getBootHistory()
		]);
		const usage = parseSystemUsage(usageRaw, fallbackRamMb);
		const latestBoot = bootHistory[0]?.bootTimeSeconds ?? null;
		const uptimeSeconds = parseUptimeSeconds(usageRaw);
		const base = {
			schemaVersion: 1,
			capturedAt: this.clock.now().toISOString(),
			usage,
			disks,
			temperatures,
			battery,
			bootTimeSeconds: latestBoot,
			uptimeSeconds
		};
		return HealthOverviewSchema.parse({
			...base,
			alerts: buildAlerts(base)
		});
	}
	async generateReport(rawOptions) {
		const options = HealthReportOptionsSchema.parse(rawOptions ?? {});
		if (options.format === "pdf") throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.health.pdfUnsupported",
			retryable: false
		}));
		const [overview, bluescreens, processes] = await Promise.all([
			this.getOverview(),
			options.includeBluescreens ? this.getBluescreens() : Promise.resolve([]),
			options.includeProcessSummary && this.listProcesses ? this.listProcesses().catch(() => []) : Promise.resolve([])
		]);
		const generatedAt = this.clock.now().toISOString();
		const stamp = generatedAt.replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
		const directory = node_path.default.join(this.documentsPath, "PostFormat", "Relatorios");
		const filePath = node_path.default.join(directory, `saude-${stamp}.html`);
		const html = this.buildReportHtml(overview, bluescreens, processes, options, generatedAt);
		await (0, node_fs_promises.mkdir)(directory, {
			recursive: true,
			mode: 448
		});
		await (0, node_fs_promises.writeFile)(filePath, html, {
			encoding: "utf8",
			mode: 384
		});
		const info = await (0, node_fs_promises.stat)(filePath);
		this.logger?.info("health.report_generated", { sizeBytes: info.size });
		return {
			filePath,
			format: "html",
			generatedAt,
			sizeBytes: info.size,
			redacted: true
		};
	}
	async safeJson(lines, purpose) {
		try {
			return await runPowerShellJson(this.executor, lines, purpose, { timeoutMs: 45e3 });
		} catch {
			this.logger?.warn(`${purpose}_failed`);
			return null;
		}
	}
	async readMinidumps() {
		try {
			const names = await (0, node_fs_promises.readdir)(MINIDUMP_DIRECTORY);
			const dumps = [];
			for (const fileName of names.slice(0, 50)) {
				if (!fileName.toLowerCase().endsWith(".dmp")) continue;
				try {
					const info = await (0, node_fs_promises.stat)(node_path.default.join(MINIDUMP_DIRECTORY, fileName));
					if (info.isFile()) dumps.push({
						fileName,
						modifiedAt: info.mtime
					});
				} catch {}
			}
			return dumps;
		} catch {
			return [];
		}
	}
	buildReportHtml(overview, bluescreens, processes, options, generatedAt) {
		const diskRows = overview.disks.map((disk) => `<tr><td>${escapeHtml(disk.diskName)}</td><td>${escapeHtml(disk.kind)}</td><td>${disk.healthPercent === null ? "não exposto" : `${disk.healthPercent}%`}</td><td>${disk.poweredOnHours ?? "não exposto"}</td><td>${disk.temperatureC === null ? "não exposto" : `${disk.temperatureC} °C`}</td><td>${escapeHtml(disk.status)}</td></tr>`).join("");
		const alerts = overview.alerts.map((alert) => `<li class="severity-${escapeHtml(alert.severity)}"><strong>${escapeHtml(alert.severity)}</strong> — ${escapeHtml(alert.messageKey)}</li>`).join("");
		const bluescreenRows = bluescreens.map((event) => `<tr><td>${escapeHtml(event.timestamp)}</td><td>${escapeHtml(event.bugCheckCode ?? "não exposto")}</td><td>${escapeHtml(event.bugCheckName ?? "desconhecido")}</td><td>${escapeHtml(event.dumpFileName ?? "—")}</td></tr>`).join("");
		const processRows = [...processes].sort((a, b) => b.ramMb - a.ramMb).slice(0, 15).map((process) => `<tr><td>${escapeHtml(process.name)}</td><td>${Math.round(process.ramMb)} MB</td><td>${escapeHtml(process.impact)}</td></tr>`).join("");
		const battery = overview.battery === null ? "<p>Bateria não detectada ou dados indisponíveis.</p>" : `<p>Saúde: ${overview.battery.healthPercent === null ? "não exposta" : `${overview.battery.healthPercent}%`}; ciclos: ${overview.battery.cycleCount ?? "não expostos"}; estado: ${escapeHtml(overview.battery.status)}.</p>`;
		const temperatures = overview.temperatures.length === 0 ? "<p>Nenhum sensor de temperatura acessível sem drivers adicionais. O PostFormat não instala drivers de sensor.</p>" : `<ul>${overview.temperatures.map((reading) => `<li>${escapeHtml(reading.label)}: ${reading.celsius} °C (${escapeHtml(reading.source)})</li>`).join("")}</ul>`;
		return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PostFormat — Relatório de saúde</title>
<style>
body{font-family:Segoe UI,system-ui,sans-serif;margin:32px;color:#18202b;background:#fff;line-height:1.5}
h1{font-size:24px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 8px;border-bottom:1px solid #d8dee8;padding-bottom:4px}
p,li,td,th{font-size:12px}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #e4e8ef;padding:6px 8px;vertical-align:top}
th{background:#f4f6f9}.muted{color:#667085}.severity-critical{color:#b42318}.severity-warning{color:#9a6700}.severity-info{color:#175cd3}
</style></head><body>
<h1>Relatório de saúde do PC</h1>
<p class="muted">Gerado em ${escapeHtml(generatedAt)}. Sem nome de usuário, e-mail, IP, hostname ou caminhos pessoais.</p>
<h2>Resumo</h2>
<p>CPU: ${overview.usage.cpuPercent}% · RAM: ${Math.round(overview.usage.ramUsedMb)} MB de ${Math.round(overview.usage.ramTotalMb)} MB · Disco do sistema livre: ${overview.usage.systemDiskFreeGb === null ? "não exposto" : `${overview.usage.systemDiskFreeGb} GB`}</p>
<p>Tempo ligado: ${Math.round(overview.uptimeSeconds / 3600)} h · Última inicialização medida: ${overview.bootTimeSeconds === null ? "não exposta" : `${overview.bootTimeSeconds} s`}</p>
<h2>Alertas</h2>${alerts ? `<ul>${alerts}</ul>` : "<p>Nenhum alerta no momento.</p>"}
<h2>Discos</h2>${diskRows ? `<table><thead><tr><th>Disco</th><th>Tipo</th><th>Saúde</th><th>Horas ligadas</th><th>Temperatura</th><th>Estado</th></tr></thead><tbody>${diskRows}</tbody></table>` : "<p>Nenhum disco SMART acessível.</p>"}
<h2>Bateria</h2>${battery}
<h2>Temperaturas</h2>${temperatures}
<h2>Telas azuis</h2>${options.includeBluescreens ? bluescreenRows ? `<table><thead><tr><th>Quando</th><th>Código</th><th>Nome</th><th>Dump</th></tr></thead><tbody>${bluescreenRows}</tbody></table>` : "<p>Nenhum evento de tela azul encontrado.</p>" : "<p>Não incluído por opção.</p>"}
<h2>Processos (resumo)</h2>${options.includeProcessSummary ? processRows ? `<table><thead><tr><th>Processo</th><th>RAM</th><th>Impacto</th></tr></thead><tbody>${processRows}</tbody></table>` : "<p>Resumo de processos não disponível.</p>" : "<p>Não incluído por opção.</p>"}
<h2>Inicialização</h2><p>${options.includeStartup ? "A lista de inicialização ainda não faz parte desta versão; nada foi alterado." : "Não incluída por opção."}</p>
<p class="muted">Relatório gerado localmente pelo PostFormat. Nenhum dado foi enviado para a internet.</p>
</body></html>`;
	}
};
