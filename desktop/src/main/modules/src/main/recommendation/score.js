// src/main/recommendation/score.ts
var SCORE_COMPONENT_WEIGHTS = Object.freeze({
	cpu: .14,
	memory: .16,
	storage: .16,
	freeSpace: .06,
	gpu: .14,
	display: .05,
	tweaks: .19,
	background: .06,
	services: .04
});
function clampPercent(value) {
	return Math.min(100, Math.max(0, value));
}
function component(id, labelKey, score, weight, detailKey) {
	return {
		id,
		labelKey,
		score: Math.round(clampPercent(score)),
		weight,
		...detailKey ? { detailKey } : {}
	};
}
function logScale(value, maximum) {
	if (value <= 1) return 0;
	return clampPercent(Math.log2(value) / Math.log2(maximum) * 100);
}
function cpuScore(hardware) {
	const threads = Math.max(1, hardware.cpu.logicalThreads);
	const cores = Math.max(1, hardware.cpu.physicalCores);
	const clockMhz = hardware.cpu.maxClockMhz ?? 3e3;
	const threadScore = logScale(threads, 32);
	const coreScore = logScale(cores, 16);
	const clockScore = clampPercent((clockMhz - 1e3) / 5e3 * 100);
	return threadScore * .45 + coreScore * .35 + clockScore * .2;
}
function memoryScore(hardware) {
	const capacity = logScale(Math.max(.5, hardware.memory.totalMb / 1024), 64);
	const speed = hardware.memory.speedMhz;
	const speedScore = speed !== void 0 ? clampPercent((speed - 1600) / 3200 * 100) : 50;
	return capacity * .8 + speedScore * .2;
}
function storageScore(hardware) {
	switch (hardware.systemDisk.kind) {
		case "nvme": return 100;
		case "ssd": return 85;
		case "unknown": return 50;
		case "hdd": return 30;
		default: return hardware.systemDisk.kind;
	}
}
function freeSpaceScore(hardware) {
	const mount = hardware.systemDisk.volumeMount;
	const volume = hardware.volumes.find((candidate) => candidate.mount.toLowerCase() === mount?.toLowerCase()) ?? hardware.volumes[0];
	if (!volume || volume.totalGb <= 0) return null;
	return clampPercent(Math.min(1, Math.max(0, volume.freeGb / volume.totalGb)) / .25 * 100);
}
function gpuScore(hardware) {
	const scores = hardware.gpus.map((gpu) => {
		if (gpu.vendor === "unknown" && gpu.name.toLowerCase().includes("não identificado")) return 35;
		return clampPercent((gpu.dedicated ? 68 : 38) + Math.min(1, (gpu.vramMb ?? 0) / 12288) * 32);
	});
	return scores.length > 0 ? Math.max(...scores) : 35;
}
function displayScore(hardware) {
	const refresh = Math.max(0, ...hardware.monitors.map((monitor) => monitor.refreshHz));
	if (refresh >= 240) return 100;
	if (refresh >= 140) return 90;
	if (refresh >= 120) return 82;
	if (refresh >= 90) return 72;
	if (refresh >= 60) return 58;
	return 40;
}
function backgroundLoadScore(metrics) {
	const count = metrics.backgroundProcesses;
	if (count <= 80) return 100;
	if (count <= 120) return 85;
	if (count <= 160) return 70;
	if (count <= 220) return 55;
	if (count <= 300) return 35;
	return 20;
}
function servicesLoadScore(metrics) {
	const count = metrics.activeServices;
	if (count <= 60) return 100;
	if (count <= 90) return 85;
	if (count <= 120) return 70;
	if (count <= 180) return 55;
	if (count <= 250) return 35;
	return 20;
}
function effectWeight(view) {
	if (view.definition.effect === "high") return 3;
	if (view.definition.effect === "small") return 1;
	return .5;
}
function tweaksScore(views, extraApplied) {
	const eligible = views.filter((view) => view.compatibility.supported && !view.definition.irreversible && view.definition.recommendedFor.length > 0 && (view.status === "applied" || view.status === "partial" || view.status === "not-applied"));
	if (eligible.length === 0) return {
		score: 50,
		detailKey: "score.detail.tweaksUnavailable"
	};
	let totalWeight = 0;
	let achieved = 0;
	for (const view of eligible) {
		const weight = effectWeight(view);
		totalWeight += weight;
		const applied = extraApplied.has(view.definition.id) || view.status === "applied";
		const partial = view.status === "partial";
		achieved += weight * (applied ? 1 : partial ? .5 : 0);
	}
	return { score: totalWeight > 0 ? clampPercent(achieved / totalWeight * 100) : 50 };
}
/** Cálculo puro e determinístico; a UI recebe cada componente e seu peso. */
function calculateOptimizationScore(input) {
	const free = freeSpaceScore(input.hardware);
	const tweaks = tweaksScore(input.views, input.extraAppliedTweakIds ?? /* @__PURE__ */ new Set());
	const components = [
		component("cpu", "score.component.cpu", cpuScore(input.hardware), SCORE_COMPONENT_WEIGHTS.cpu),
		component("memory", "score.component.memory", memoryScore(input.hardware), SCORE_COMPONENT_WEIGHTS.memory),
		component("storage", "score.component.storage", storageScore(input.hardware), SCORE_COMPONENT_WEIGHTS.storage),
		component("free-space", "score.component.freeSpace", free ?? 50, SCORE_COMPONENT_WEIGHTS.freeSpace, free === null ? "score.detail.freeSpaceUnavailable" : void 0),
		component("gpu", "score.component.gpu", gpuScore(input.hardware), SCORE_COMPONENT_WEIGHTS.gpu),
		component("display", "score.component.display", displayScore(input.hardware), SCORE_COMPONENT_WEIGHTS.display),
		component("tweaks", "score.component.tweaks", tweaks.score, SCORE_COMPONENT_WEIGHTS.tweaks, tweaks.detailKey),
		component("background-load", "score.component.backgroundLoad", backgroundLoadScore(input.metrics), SCORE_COMPONENT_WEIGHTS.background),
		component("services-load", "score.component.servicesLoad", servicesLoadScore(input.metrics), SCORE_COMPONENT_WEIGHTS.services)
	];
	const weighted = components.reduce((total, item) => total + item.score * item.weight, 0);
	const score = Math.min(100, Math.max(0, Math.round(weighted)));
	return OptimizationScoreSchema.parse({
		score,
		band: bandForScore(score),
		components,
		computedAt: input.clock.now().toISOString()
	});
}
