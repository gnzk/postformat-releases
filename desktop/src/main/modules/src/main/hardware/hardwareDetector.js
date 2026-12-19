// src/main/hardware/hardwareDetector.ts
var PORTABLE_CHASSIS_TYPES = /* @__PURE__ */ new Set([
	8,
	9,
	10,
	11,
	12,
	14,
	21,
	30,
	31,
	32
]);
var AC_BATTERY_STATES = /* @__PURE__ */ new Set([
	2,
	3,
	6,
	7,
	8,
	9,
	11
]);
var BATTERY_STATES = /* @__PURE__ */ new Set([
	1,
	4,
	5
]);
var VALID_DISK_KINDS = /* @__PURE__ */ new Set([
	"ssd",
	"nvme",
	"hdd",
	"unknown"
]);
function hardwareError() {
	return new AppErrorException(createAppError({
		code: "IO",
		messageKey: "errors.hardware.detectFailed",
		retryable: true
	}));
}
function warning$1(code, messageKey, params = {}) {
	return {
		code,
		messageKey,
		params
	};
}
function clampInt(value, min, max, fallback) {
	if (value === null || !Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, Math.trunc(value)));
}
function clampNumber(value, min, max, fallback) {
	if (value === null || !Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, value));
}
function round1(value) {
	return Math.round(value * 10) / 10;
}
function mapEdition(editionId, productName, caption) {
	const text = `${editionId} ${productName} ${caption}`.toLowerCase();
	if (text.includes("iot")) return "iot";
	if (text.includes("enterprise")) return "enterprise";
	if (text.includes("education")) return "education";
	if (text.includes("professional") || /\bpro\b/.test(text)) return "pro";
	if (text.includes("home") || text.includes("core")) return "home";
	return "unknown";
}
function mapArchitecture(raw) {
	const value = raw.toLowerCase();
	if (value.includes("arm64") || value === "arm64") return "arm64";
	if (value.includes("64") || value === "amd64" || value === "x64") return "x64";
	if (value.includes("86") || value === "x86") return "x86";
	return process.arch === "arm64" ? "arm64" : process.arch === "x64" ? "x64" : "x86";
}
function inferBuildFromNode() {
	const parts = (0, node_os.release)().split(".");
	const build = Number(parts[2]);
	return Number.isFinite(build) && build > 0 ? Math.trunc(build) : 10240;
}
function mapRamType(smbiosType) {
	switch (smbiosType) {
		case 24: return "ddr3";
		case 26: return "ddr4";
		case 34: return "ddr5";
		case 30: return "lpddr4";
		case 35: return "lpddr5";
		default: return "unknown";
	}
}
function gpuVendor(name, manufacturer) {
	const text = `${name} ${manufacturer}`.toLowerCase();
	if (text.includes("nvidia")) return "nvidia";
	if (text.includes("advanced micro devices") || text.includes("amd") || text.includes("ati")) return "amd";
	if (text.includes("intel")) return "intel";
	if (text.trim() === "") return "unknown";
	return "other";
}
function isDedicatedGpu(vendor, name) {
	const normalized = name.toLowerCase().replace(/\(tm\)/g, "").replace(/\(r\)/g, "");
	if (vendor === "nvidia") return true;
	if (vendor === "intel") return /\barc\b.*\b[ab]\d{3}\b/.test(normalized);
	if (vendor === "amd") return !(/radeon\s+(vega\s+)?graphics/.test(normalized) || /\bradeon\s+\d{3}[mg]\b/.test(normalized) || /\bvega\s+\d+\b/.test(normalized) || /\b(renoir|cezanne|rembrandt|phoenix|apu)\b/.test(normalized));
	return false;
}
function normalizeGpu(raw, warnings) {
	const record = readRecord(raw);
	if (!record) return null;
	const name = readString(record.name, 200);
	if (!name) return null;
	const vendor = gpuVendor(name, readString(record.vendor, 120));
	const vramBytes = readNumber(record.vram);
	const reportedVramMb = vramBytes !== null && vramBytes > 0 ? clampInt(Math.round(vramBytes / 1048576), 1, 1e6, 1) : void 0;
	/**
	* AdapterRAM é 32-bit no WMI: 4095 MB significa "pelo menos ~4 GB", não a
	* VRAM real. Nesse caso omitimos o número e avisamos em vez de mentir.
	*/
	const vramMb = reportedVramMb !== void 0 && reportedVramMb < 4095 ? reportedVramMb : void 0;
	if (reportedVramMb !== void 0 && reportedVramMb >= 4095) warnings.push(warning$1("gpu-vram-capped", "hardware.warning.gpuVramCapped", { reportedMb: reportedVramMb }));
	const driverVersion = readString(record.driverVersion, 64);
	const driverDate = readString(record.driverDate, 40);
	return {
		name,
		vendor,
		dedicated: isDedicatedGpu(vendor, name),
		...vramMb ? { vramMb } : {},
		...driverVersion ? { driverVersion } : {},
		...driverDate ? { driverDate } : {}
	};
}
function normalizeCpu(raw, warnings) {
	const record = readRecord(raw) ?? {};
	const fallbackThreads = Math.max(1, (0, node_os.cpus)().length || Number(process.env["NUMBER_OF_PROCESSORS"]) || 1);
	const name = readString(record.name, 200) || "Processador não identificado";
	const manufacturer = readString(record.manufacturer, 100) || "Não identificado";
	const cores = clampInt(readNumber(record.cores), 1, 256, Math.max(1, Math.ceil(fallbackThreads / 2)));
	const threads = clampInt(readNumber(record.threads), 1, 512, fallbackThreads);
	const maxClock = readNumber(record.maxClock);
	const maxClockMhz = maxClock !== null && maxClock >= 100 && maxClock <= 1e4 ? Math.trunc(maxClock) : void 0;
	if (name === "Processador não identificado") warnings.push(warning$1("cpu-fallback", "hardware.warning.processorFallback"));
	return {
		name,
		manufacturer,
		physicalCores: Math.min(cores, threads),
		logicalThreads: Math.max(threads, cores),
		...maxClockMhz ? { maxClockMhz } : {}
	};
}
function normalizeMemory(raw, visibleKb, warnings) {
	const record = readRecord(raw) ?? {};
	const modules = readArray(record.modules).slice(0, 16).map((entry) => readRecord(entry)).filter((entry) => entry !== null).map((entry) => {
		const capacityMb = clampInt(readNumber(entry.capacityMb), 1, 1e6, 0);
		const speed = readNumber(entry.speed);
		const manufacturer = readString(entry.manufacturer, 100);
		return {
			capacityMb,
			...speed !== null && speed >= 100 && speed <= 2e4 ? { speedMhz: Math.trunc(speed) } : {},
			...manufacturer && manufacturer.toLowerCase() !== "unknown" ? { manufacturer } : {},
			smbiosType: readNumber(entry.type)
		};
	}).filter((entry) => entry.capacityMb > 0);
	const moduleTotal = modules.reduce((total, entry) => total + entry.capacityMb, 0);
	const totalBytes = readNumber(record.totalBytes);
	const totalMb = clampInt(totalBytes !== null && totalBytes > 0 ? Math.round(totalBytes / 1048576) : visibleKb !== null && visibleKb > 0 ? Math.round(visibleKb / 1024) : moduleTotal, 1, 8e6, 1024);
	if (totalMb === 1024 && moduleTotal === 0) warnings.push(warning$1("memory-fallback", "hardware.warning.memoryFallback"));
	const firstType = modules.find((entry) => typeof entry.smbiosType === "number")?.smbiosType ?? 0;
	const speeds = modules.map((entry) => entry.speedMhz).filter((speed) => speed !== void 0);
	const speedMhz = speeds.length > 0 ? Math.min(2e4, Math.max(...speeds)) : void 0;
	return {
		totalMb,
		type: mapRamType(firstType),
		...speedMhz ? { speedMhz } : {},
		modules: modules.map(({ smbiosType: _ignored, ...entry }) => entry)
	};
}
function normalizeOs(raw, warnings) {
	const record = readRecord(raw) ?? {};
	const rawBuild = readNumber(record.build);
	const build = rawBuild !== null && rawBuild >= 10240 ? clampInt(rawBuild, 10240, 99999, inferBuildFromNode()) : clampInt(inferBuildFromNode(), 10240, 99999, 10240);
	if (rawBuild === null || rawBuild < 10240) warnings.push(warning$1("build-fallback", "hardware.warning.buildFallback"));
	const displayVersion = readString(record.displayVersion, 40);
	const locale = readString(record.locale, 20);
	const ubr = readNumber(record.ubr);
	return {
		version: build >= 22e3 ? "11" : "10",
		build,
		...ubr !== null && ubr > 0 ? { ubr: clampInt(ubr, 0, 99999999, 0) } : {},
		edition: mapEdition(readString(record.editionId, 80), readString(record.productName, 160), readString(record.caption, 200)),
		architecture: mapArchitecture(readString(record.arch, 40)),
		...displayVersion ? { displayVersion } : {},
		.../^[a-z]{2,3}-[A-Z]{2}$/.test(locale) ? { locale } : {}
	};
}
function normalizeMotherboard(raw) {
	const record = readRecord(raw) ?? {};
	const bios = readString(record.bios, 80);
	return {
		manufacturer: readString(record.manufacturer, 120),
		product: readString(record.product, 160),
		...bios ? { biosVersion: bios } : {}
	};
}
function normalizeDiskKind(raw, bus, media) {
	const explicit = raw.toLowerCase();
	if (VALID_DISK_KINDS.has(explicit)) return explicit;
	if (bus.toLowerCase().includes("nvme")) return "nvme";
	if (media.toLowerCase() === "ssd") return "ssd";
	if (media.toLowerCase() === "hdd") return "hdd";
	return "unknown";
}
function normalizeSystemDisk(storageRaw, fallbackRaw, warnings) {
	const storage = readRecord(storageRaw) ?? {};
	const system = readRecord(storage.system) ?? {};
	const fallback = readRecord(fallbackRaw) ?? {};
	const fallbackMountRaw = readString(fallback.mount, 20) || process.env["SystemDrive"] || "C:";
	const fallbackMount = /^[A-Za-z]:$/.test(fallbackMountRaw) ? fallbackMountRaw : "C:";
	const mountRaw = readString(system.mount, 20) || fallbackMount;
	const mount = /^[A-Za-z]:$/.test(mountRaw) ? mountRaw : fallbackMount;
	const kind = normalizeDiskKind(readString(system.kind, 20), readString(system.bus, 40), readString(system.media, 40));
	const sizeGb = round1(clampNumber(readNumber(system.sizeGb) ?? readNumber(fallback.sizeGb), 1, 1e5, 1));
	const model = readString(system.model, 200);
	const fallbackFreeGb = round1(clampNumber(readNumber(fallback.freeGb), 0, sizeGb, 0));
	if (kind === "unknown") warnings.push(warning$1("disk-kind-unknown", "hardware.warning.diskKindUnknown"));
	if (readNumber(system.sizeGb) === null) warnings.push(warning$1("disk-fallback", "hardware.warning.diskFallback"));
	const mappedVolumes = readArray(storage.volumes).slice(0, 32).map((entry) => readRecord(entry)).filter((entry) => entry !== null).map((entry) => {
		const volumeMount = readString(entry.mount, 4);
		if (!/^[A-Za-z]:$/.test(volumeMount)) return null;
		const totalGb = round1(clampNumber(readNumber(entry.totalGb), 0, 1e5, 0));
		return {
			mount: volumeMount,
			totalGb,
			freeGb: round1(clampNumber(readNumber(entry.freeGb), 0, Math.max(totalGb, 0), 0)),
			kind: normalizeDiskKind(readString(entry.kind, 20), "", "")
		};
	}).filter((entry) => entry !== null);
	const volumes = mappedVolumes.length > 0 ? mappedVolumes : [{
		mount,
		totalGb: sizeGb,
		freeGb: Math.min(fallbackFreeGb, sizeGb),
		kind
	}];
	return {
		systemDisk: {
			kind,
			...model ? { model } : {},
			sizeGb,
			volumeMount: mount
		},
		volumes
	};
}
function normalizeMonitors(raw, gpuRaw, warnings) {
	const screens = readArray((readRecord(raw) ?? {}).screens).slice(0, 8).map((entry) => readRecord(entry)).filter((entry) => entry !== null).map((entry) => ({
		widthPx: clampInt(readNumber(entry.width), 1, 1e5, 1920),
		heightPx: clampInt(readNumber(entry.height), 1, 1e5, 1080),
		refreshHz: clampNumber(readNumber(entry.refresh), 1, 1e3, 60),
		primary: readBooleanish(entry.primary) === true
	}));
	if (screens.length > 0) return screens;
	warnings.push(warning$1("monitor-fallback", "hardware.warning.monitorFallback"));
	const gpu = readArray(gpuRaw).map((entry) => readRecord(entry)).find((entry) => entry !== null);
	return [{
		widthPx: clampInt(readNumber(gpu?.width), 1, 1e5, 1920),
		heightPx: clampInt(readNumber(gpu?.height), 1, 1e5, 1080),
		refreshHz: clampNumber(readNumber(gpu?.refresh), 1, 1e3, 60),
		primary: true
	}];
}
function normalizeDeviceType(systemPayload, batteryPresent) {
	const batteryOk = readBooleanish((readRecord(systemPayload.battery) ?? {}).ok) === true;
	const systemType = readNumber(systemPayload.systemType);
	const chassisTypes = readArray(systemPayload.chassisTypes).map((entry) => readNumber(entry)).filter((entry) => entry !== null);
	if (systemType === 2) return "laptop";
	if (systemType !== null && [
		1,
		3,
		4,
		5,
		6,
		7,
		8
	].includes(systemType)) return "desktop";
	if (batteryOk) return batteryPresent ? "laptop" : "desktop";
	return chassisTypes.some((type) => PORTABLE_CHASSIS_TYPES.has(type)) ? "laptop" : "desktop";
}
function determinePowerSource(batteryRaw, batteryPresent) {
	const record = readRecord(batteryRaw) ?? {};
	if (!(readBooleanish(record.ok) === true)) return null;
	if (!batteryPresent) return true;
	const statuses = readArray(record.statuses).map((entry) => readNumber(entry)).filter((entry) => entry !== null);
	if (statuses.some((status) => AC_BATTERY_STATES.has(status))) return true;
	if (statuses.some((status) => BATTERY_STATES.has(status))) return false;
	return null;
}
var WindowsHardwareDetector = class {
	executor;
	clock;
	constructor(options) {
		this.executor = options.executor;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async detect() {
		const [systemResult, storageResult, displaysResult] = await Promise.all([
			this.runScript(HARDWARE_SYSTEM_SCRIPT, "hardware.detect.system"),
			this.runScript(HARDWARE_STORAGE_SCRIPT, "hardware.detect.storage"),
			this.runScript(HARDWARE_DISPLAYS_SCRIPT, "hardware.detect.displays")
		]);
		if (!systemResult || systemResult.exitCode !== 0) throw hardwareError();
		const systemPayload = parseJsonObject(systemResult.stdout);
		if (!systemPayload) throw hardwareError();
		const storagePayload = storageResult && storageResult.exitCode === 0 ? parseJsonObject(storageResult.stdout) : null;
		const displaysPayload = displaysResult && displaysResult.exitCode === 0 ? parseJsonObject(displaysResult.stdout) : null;
		const warnings = [];
		const cpu = normalizeCpu(systemPayload.cpu, warnings);
		const os = normalizeOs(systemPayload.os, warnings);
		const motherboard = normalizeMotherboard(systemPayload.motherboard);
		const visibleKb = readNumber(readRecord(systemPayload.memory)?.visibleKb);
		const memory = normalizeMemory(systemPayload.memory, visibleKb, warnings);
		const gpuPayloads = readArray(systemPayload.gpus);
		const gpus = gpuPayloads.map((gpu) => normalizeGpu(gpu, warnings)).filter((gpu) => gpu !== null).slice(0, 4);
		if (gpus.length === 0) {
			warnings.push(warning$1("gpu-fallback", "hardware.warning.gpuFallback"));
			gpus.push({
				name: "Adaptador de vídeo não identificado",
				vendor: "unknown",
				dedicated: false
			});
		} else if (gpus.some((gpu) => /basic display/i.test(gpu.name))) warnings.push(warning$1("gpu-basic-driver", "hardware.warning.gpuBasicDriver"));
		const batteryRaw = readRecord(systemPayload.battery);
		const batteryOk = readBooleanish(batteryRaw?.ok) === true;
		const batteryPresent = clampInt(readNumber(batteryRaw?.count), 0, 16, 0) > 0;
		if (!batteryOk) warnings.push(warning$1("battery-unavailable", "hardware.warning.batteryUnavailable"));
		const deviceType = normalizeDeviceType(systemPayload, batteryPresent);
		const network = readRecord(systemPayload.network);
		const monitors = normalizeMonitors(displaysPayload ?? {}, gpuPayloads, warnings);
		const { systemDisk, volumes } = normalizeSystemDisk(storagePayload, systemPayload.systemDrive, warnings);
		const secureBootEnabled = readBooleanish(systemPayload.secureBoot);
		if (secureBootEnabled === null) warnings.push(warning$1("secure-boot-unknown", "hardware.warning.secureBootUnknown"));
		const hagsRaw = readNumber(systemPayload.hags);
		const capabilities = {
			hagsSupported: hagsRaw === 1 || hagsRaw === 2 ? true : hagsRaw === 0 ? false : null,
			batteryPresent,
			onAcPower: determinePowerSource(systemPayload.battery, batteryPresent),
			ethernetAdapters: clampInt(readNumber(network?.ethernet), 0, 64, 0),
			wifiAdapters: clampInt(readNumber(network?.wifi), 0, 64, 0),
			multipleMonitors: monitors.length > 1,
			secureBootEnabled
		};
		return HardwareProfileSchema.parse({
			schemaVersion: 1,
			cpu,
			gpus,
			memory,
			motherboard,
			systemDisk,
			volumes,
			monitors,
			deviceType,
			os,
			capabilities,
			sources: ["powershell", "cim"],
			warnings: warnings.slice(0, 20),
			capturedAt: this.clock.now().toISOString()
		});
	}
	async runScript(script, purpose) {
		try {
			return await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					script
				],
				purpose,
				requiresElevation: false,
				timeoutMs: 6e4,
				sensitiveOutput: true,
				env: {}
			});
		} catch {
			return null;
		}
	}
};
