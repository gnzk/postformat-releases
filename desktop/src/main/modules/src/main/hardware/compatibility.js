// src/main/hardware/compatibility.ts
function issue(code, messageKey, params) {
	return {
		code,
		messageKey,
		params
	};
}
function hasCompatibilityConstraints(definition) {
	const compatibility = definition.compatibility;
	return compatibility.windowsVersions.length > 0 || compatibility.minBuild !== void 0 || compatibility.maxBuild !== void 0 || compatibility.editions.length > 0 || compatibility.deviceTypes.length > 0 || compatibility.diskTypes.length > 0 || compatibility.gpuVendors.length > 0 || compatibility.requirements.length > 0;
}
function requirementSatisfied(requirement, hardware) {
	switch (requirement) {
		case "hags": return hardware.capabilities.hagsSupported === true;
		case "battery-present": return hardware.capabilities.batteryPresent;
		case "ac-power": return hardware.capabilities.onAcPower === true;
		case "wifi-adapter": return hardware.capabilities.wifiAdapters > 0;
		case "ethernet-adapter": return hardware.capabilities.ethernetAdapters > 0;
		case "dedicated-gpu": return hardware.gpus.some((gpu) => gpu.dedicated);
		case "integrated-gpu": return hardware.gpus.some((gpu) => !gpu.dedicated);
		case "multiple-gpus": return hardware.gpus.length >= 2;
		default: return requirement;
	}
}
/**
* Avalia o tweak contra o perfil real. Tweaks sem nenhuma restrição não
* disparam detecção de hardware. Se a detecção falhar, um tweak restrito é
* recusado em vez de ser liberado no escuro.
*/
var HardwareCompatibilityEvaluator = class {
	hardware;
	constructor(options) {
		this.hardware = options.hardware;
	}
	async evaluate(definition) {
		const compatibility = definition.compatibility;
		if (!hasCompatibilityConstraints(definition)) return {
			supported: true,
			issues: []
		};
		let hardware;
		try {
			hardware = await this.hardware.detect(false);
		} catch {
			return {
				supported: false,
				issues: [issue("state-unknown", "tweaks.compatibility.hardwareUnavailable", {})]
			};
		}
		const issues = [];
		if (compatibility.windowsVersions.length > 0 && !compatibility.windowsVersions.includes(hardware.os.version)) issues.push(issue("windows-version", "tweaks.compatibility.windowsVersion", {
			required: compatibility.windowsVersions.join(", "),
			actual: hardware.os.version
		}));
		if (compatibility.minBuild !== void 0 && hardware.os.build < compatibility.minBuild) issues.push(issue("build", "tweaks.compatibility.build", {
			required: `>= ${compatibility.minBuild}`,
			actual: hardware.os.build
		}));
		if (compatibility.maxBuild !== void 0 && hardware.os.build > compatibility.maxBuild) issues.push(issue("build", "tweaks.compatibility.build", {
			required: `<= ${compatibility.maxBuild}`,
			actual: hardware.os.build
		}));
		if (compatibility.editions.length > 0 && !compatibility.editions.includes(hardware.os.edition)) issues.push(issue("edition", "tweaks.compatibility.edition", {
			required: compatibility.editions.join(", "),
			actual: hardware.os.edition
		}));
		if (compatibility.deviceTypes.length > 0 && !compatibility.deviceTypes.includes(hardware.deviceType)) issues.push(issue("device-type", "tweaks.compatibility.deviceType", {
			required: compatibility.deviceTypes.join(", "),
			actual: hardware.deviceType
		}));
		if (compatibility.diskTypes.length > 0 && !compatibility.diskTypes.includes(hardware.systemDisk.kind)) issues.push(issue("disk-type", "tweaks.compatibility.diskType", {
			required: compatibility.diskTypes.join(", "),
			actual: hardware.systemDisk.kind
		}));
		if (compatibility.gpuVendors.length > 0 && !hardware.gpus.some((gpu) => compatibility.gpuVendors.includes(gpu.vendor))) issues.push(issue("gpu-vendor", "tweaks.compatibility.gpuVendor", {
			required: compatibility.gpuVendors.join(", "),
			actual: hardware.gpus.map((gpu) => gpu.vendor).join(", ")
		}));
		for (const requirement of compatibility.requirements) if (!requirementSatisfied(requirement, hardware)) issues.push(issue("requirement", "tweaks.compatibility.requirementMissing", { requirement }));
		return {
			supported: issues.length === 0,
			issues
		};
	}
};
