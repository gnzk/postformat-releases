// src/main/hardware/index.ts
function createHardwareService(options) {
	const clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	return new CachedHardwareService({
		detector: new WindowsHardwareDetector({
			executor: options.executor,
			clock
		}),
		cache: new FileHardwareCache(node_path.default.join(options.userDataPath, "hardware")),
		clock,
		...options.logger ? { logger: options.logger } : {},
		...options.maxAgeMs !== void 0 ? { maxAgeMs: options.maxAgeMs } : {}
	});
}
