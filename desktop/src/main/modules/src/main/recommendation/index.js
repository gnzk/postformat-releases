// src/main/recommendation/index.ts
function createRecommendationService(options) {
	return new DefaultRecommendationService({
		hardware: options.hardware,
		tweaks: options.tweaks,
		metrics: new WindowsMetricsCollector({
			executor: options.executor,
			clock: options.clock
		}),
		clock: options.clock,
		ids: { uuid: () => (0, node_crypto.randomUUID)() },
		...options.logger ? { logger: options.logger } : {}
	});
}
