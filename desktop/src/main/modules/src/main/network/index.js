// src/main/network/index.ts
function createLatencyService(options) {
	return new DefaultLatencyService({
		executor: options.executor,
		directory: node_path.default.join(options.userDataPath, "network"),
		clock: options.clock,
		...options.ids ? { ids: options.ids } : {}
	});
}
