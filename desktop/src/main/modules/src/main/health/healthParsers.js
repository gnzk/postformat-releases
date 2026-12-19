// src/main/health/healthParsers.ts
var BUGCHECK_NAMES = {
	"0X0000000A": "IRQL_NOT_LESS_OR_EQUAL",
	"0X0000001A": "MEMORY_MANAGEMENT",
	"0X0000001E": "KMODE_EXCEPTION_NOT_HANDLED",
	"0X0000003B": "SYSTEM_SERVICE_EXCEPTION",
	"0X00000050": "PAGE_FAULT_IN_NONPAGED_AREA",
	"0X0000007E": "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED",
	"0X0000009F": "DRIVER_POWER_STATE_FAILURE",
	"0X000000D1": "DRIVER_IRQL_NOT_LESS_OR_EQUAL",
	"0X000000EF": "CRITICAL_PROCESS_DIED",
	"0X00000101": "CLOCK_WATCHDOG_TIMEOUT",
	"0X00000124": "WHEA_UNCORRECTABLE_ERROR",
	"0X00000133": "DPC_WATCHDOG_VIOLATION",
	"0X00000139": "KERNEL_SECURITY_CHECK_FAILURE",
	"0X00000154": "UNEXPECTED_STORE_EXCEPTION",
	"0X000001D1": "DRIVER_IRQL_NOT_LESS_OR_EQUAL"
};
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
function round(value, decimals = 1) {
	const factor = 10 ** decimals;
	return Math.round(value * factor) / factor;
}
function parseSmartDiskHealth(raw) {
	const disks = [];
	for (const record of asRecordArray(raw).slice(0, 16)) {
		const diskName = textValue(record["name"], 200);
		if (!diskName) continue;
		const media = (textValue(record["media"], 40) ?? "").toLowerCase();
		const kind = (textValue(record["bus"], 40) ?? "").toLowerCase().includes("nvme") ? "nvme" : media.includes("ssd") ? "ssd" : media.includes("hdd") || media.includes("fixed hard disk") ? "hdd" : "unknown";
		const wear = finiteNumber(record["wear"]);
		const healthPercent = wear === null ? null : clamp(round(100 - clamp(wear, 0, 100), 0), 0, 100);
		const poweredOnHours = finiteNumber(record["hours"]);
		const temperature = finiteNumber(record["temp"]);
		const healthStatus = (textValue(record["health"], 40) ?? "").toLowerCase();
		const operational = (textValue(record["operational"], 120) ?? "").toLowerCase();
		let status = "unknown";
		if (healthStatus === "healthy") status = "healthy";
		else if (healthStatus === "warning") status = "warning";
		else if (healthStatus === "unhealthy") status = "critical";
		if (healthPercent !== null) {
			if (healthPercent <= 10) status = "critical";
			else if (healthPercent < 30 && status !== "critical") status = "warning";
		}
		if (operational && !operational.includes("ok") && status === "unknown") status = "warning";
		disks.push({
			diskName,
			kind,
			healthPercent,
			poweredOnHours: poweredOnHours !== null && poweredOnHours >= 0 ? Math.round(poweredOnHours) : null,
			reallocatedSectors: null,
			temperatureC: temperature !== null && temperature >= -20 && temperature <= 150 && temperature !== 0 ? round(temperature, 1) : null,
			status
		});
	}
	return disks;
}
function parseAcpiTemperatures(raw) {
	const readings = [];
	for (const record of asRecordArray(raw).slice(0, 32)) {
		const deciKelvin = finiteNumber(record["temperature"]);
		if (deciKelvin === null) continue;
		const celsius = round(deciKelvin / 10 - 273.15, 1);
		if (celsius < -20 || celsius > 150) continue;
		const label = textValue(record["name"], 120) ?? `Zona térmica ${readings.length + 1}`;
		readings.push({
			label,
			kind: "other",
			celsius,
			source: "acpi"
		});
	}
	return readings;
}
function parseBatteryHealth(raw) {
	const record = asRecordArray(raw)[0];
	if (!record) return null;
	const presentValue = record["present"];
	if (!(presentValue === true || presentValue === 1 || presentValue === "true" || finiteNumber(presentValue) === 1)) return {
		present: false,
		designCapacityMwh: null,
		fullChargeCapacityMwh: null,
		cycleCount: null,
		healthPercent: null,
		status: "unknown"
	};
	const design = finiteNumber(record["design"]);
	const full = finiteNumber(record["full"]);
	const cycles = finiteNumber(record["cycles"]);
	const healthPercent = design !== null && full !== null && design > 0 ? clamp(round(full / design * 100, 1), 0, 100) : null;
	return {
		present: true,
		designCapacityMwh: design !== null ? Math.max(0, Math.round(design)) : null,
		fullChargeCapacityMwh: full !== null ? Math.max(0, Math.round(full)) : null,
		cycleCount: cycles !== null ? Math.max(0, Math.round(cycles)) : null,
		healthPercent,
		status: healthPercent === null ? "unknown" : healthPercent >= 80 ? "good" : healthPercent >= 60 ? "fair" : "poor"
	};
}
function parseSystemUsage(raw, fallbackRamMb) {
	const record = asRecordArray(raw)[0] ?? {};
	const totalKb = finiteNumber(record["totalKb"]);
	const freeKb = finiteNumber(record["freeKb"]);
	const diskFree = finiteNumber(record["diskFree"]);
	const ramTotalMb = totalKb !== null && totalKb > 0 ? totalKb / 1024 : Math.max(1, fallbackRamMb);
	const ramUsedMb = totalKb !== null && freeKb !== null && totalKb > 0 ? Math.max(0, (totalKb - freeKb) / 1024) : 0;
	return {
		cpuPercent: clamp(round(finiteNumber(record["cpu"]) ?? 0, 1), 0, 100),
		ramUsedMb: Math.min(round(ramUsedMb, 0), round(ramTotalMb, 0)),
		ramTotalMb: round(ramTotalMb, 0),
		systemDiskFreeGb: diskFree !== null && diskFree >= 0 ? round(diskFree / 1024 ** 3, 1) : null
	};
}
function parseUptimeSeconds(raw) {
	const record = asRecordArray(raw)[0];
	if (!record) return 0;
	const lastBoot = Date.parse(textValue(record["lastBoot"], 64) ?? "");
	const now = Date.parse(textValue(record["now"], 64) ?? "");
	if (!Number.isFinite(lastBoot) || !Number.isFinite(now) || now < lastBoot) return 0;
	return Math.max(0, Math.round((now - lastBoot) / 1e3));
}
function parseBootHistory(raw) {
	const records = [];
	for (const entry of asRecordArray(raw).slice(0, 30)) {
		const time = textValue(entry["time"], 64);
		const bootMs = finiteNumber(entry["bootMs"]);
		if (!time || bootMs === null) continue;
		const timestamp = Date.parse(time);
		if (!Number.isFinite(timestamp)) continue;
		const seconds = clamp(bootMs / 1e3, 0, 3600);
		if (seconds <= 0) continue;
		records.push({
			recordedAt: new Date(timestamp).toISOString(),
			bootTimeSeconds: round(seconds, 1),
			source: "event-log"
		});
	}
	return records.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}
function causeKeysForBugCheck(code) {
	if (!code) return ["health.bluescreen.cause.unknown"];
	const normalized = code.toUpperCase();
	const name = BUGCHECK_NAMES[normalized] ?? "";
	if (name.includes("WHEA") || normalized === "0X00000124") return ["health.bluescreen.cause.hardware", "health.bluescreen.cause.thermal"];
	if (name.includes("POWER")) return ["health.bluescreen.cause.power", "health.bluescreen.cause.driver"];
	if (name.includes("MEMORY") || name.includes("PAGE_FAULT")) return ["health.bluescreen.cause.memory", "health.bluescreen.cause.driver"];
	if (name.includes("DRIVER") || name.includes("DPC") || name.includes("CLOCK")) return ["health.bluescreen.cause.driver", "health.bluescreen.cause.hardware"];
	if (name.includes("STORE") || name.includes("FILE_SYSTEM")) return ["health.bluescreen.cause.storage", "health.bluescreen.cause.driver"];
	return ["health.bluescreen.cause.driver"];
}
function parseBluescreenEvents(raw) {
	const events = [];
	for (const entry of asRecordArray(raw).slice(0, 20)) {
		const timestampRaw = textValue(entry["time"], 64);
		const message = textValue(entry["message"], 4e3) ?? "";
		if (!timestampRaw) continue;
		const timestamp = Date.parse(timestampRaw);
		if (!Number.isFinite(timestamp)) continue;
		const codeMatch = message.match(/0x[0-9A-Fa-f]{1,16}/);
		const code = codeMatch ? codeMatch[0].toUpperCase() : null;
		const dumpName = textValue(entry["dump"], 260);
		events.push({
			timestamp: new Date(timestamp).toISOString(),
			bugCheckCode: code,
			bugCheckName: code ? BUGCHECK_NAMES[code] ?? null : null,
			likelyCauseKeys: causeKeysForBugCheck(code),
			dumpFileName: dumpName,
			source: "event-log"
		});
	}
	return events.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}
function addMinidumpEvents(events, dumps) {
	const result = [...events];
	for (const dump of dumps.slice(0, 20)) {
		const fileName = stripControlCharacters(dump.fileName).slice(0, 260);
		if (!fileName.toLowerCase().endsWith(".dmp")) continue;
		const timestamp = dump.modifiedAt.toISOString();
		if (result.some((event) => Math.abs(Date.parse(event.timestamp) - dump.modifiedAt.getTime()) < 18e5)) continue;
		result.push({
			timestamp,
			bugCheckCode: null,
			bugCheckName: null,
			likelyCauseKeys: ["health.bluescreen.cause.unknown"],
			dumpFileName: fileName,
			source: "minidump"
		});
	}
	return result.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 30);
}
