// src/main/recommendation/recommendationService.ts
var DefaultRecommendationService = class {
	hardware;
	tweaks;
	metrics;
	clock;
	ids;
	profiles;
	logger;
	constructor(options) {
		this.hardware = options.hardware;
		this.tweaks = options.tweaks;
		this.metrics = options.metrics;
		this.clock = options.clock;
		this.ids = options.ids;
		this.logger = options.logger;
		this.profiles = Object.freeze((options.profiles ?? BUILT_IN_PROFILES).map((profile) => OptimizationProfileDefinitionSchema.parse(profile)));
	}
	async getScore(hardware) {
		return (await this.loadContext(hardware)).score;
	}
	async getPlan(profileId) {
		const profile = this.findProfile(profileId);
		const context = await this.loadContext();
		return buildOptimizationPlan({
			profile,
			hardware: context.hardware,
			views: context.views,
			score: context.score,
			metrics: context.metrics,
			allowAdvanced: false,
			clock: this.clock
		});
	}
	async getProfiles() {
		return this.profiles.map((profile) => OptimizationProfileDefinitionSchema.parse(profile));
	}
	async applySmartPlan(rawRequest) {
		const request = SmartOptimizationRequestSchema.parse(rawRequest);
		const profile = this.findProfile(request.profileId);
		const context = await this.loadContext();
		const plan = buildOptimizationPlan({
			profile,
			hardware: context.hardware,
			views: context.views,
			score: context.score,
			metrics: context.metrics,
			allowAdvanced: request.allowAdvanced,
			clock: this.clock
		});
		const selected = plan.preselectedTweakIds;
		const batch = selected.length > 0 ? await this.tweaks.apply(selected, {
			dryRun: request.dryRun,
			createRestorePoint: request.createRestorePoint,
			allowAdvanced: request.allowAdvanced,
			source: "smart-mode"
		}) : this.emptyBatch(request.dryRun);
		if (request.dryRun) return SmartOptimizationResultSchema.parse({
			plan,
			before: context.metrics,
			after: null,
			batch,
			scoreAfter: null,
			requiresRestart: plan.requiresRestart
		});
		if (!batch.success) return SmartOptimizationResultSchema.parse({
			plan,
			before: context.metrics,
			after: null,
			batch,
			scoreAfter: null,
			requiresRestart: plan.requiresRestart
		});
		if (selected.length === 0) return SmartOptimizationResultSchema.parse({
			plan,
			before: context.metrics,
			after: context.metrics,
			batch,
			scoreAfter: context.score,
			requiresRestart: plan.requiresRestart
		});
		try {
			const after = await this.metrics.collect();
			const views = await this.tweaks.list();
			const scoreAfter = calculateOptimizationScore({
				hardware: context.hardware,
				views,
				metrics: after,
				clock: this.clock
			});
			return SmartOptimizationResultSchema.parse({
				plan,
				before: context.metrics,
				after,
				batch,
				scoreAfter,
				requiresRestart: plan.requiresRestart
			});
		} catch (cause) {
			this.logger?.warn("recommendation.after_metrics_failed", { errorCode: toAppError(cause, "errors.metrics.collectFailed").code });
			return SmartOptimizationResultSchema.parse({
				plan,
				before: context.metrics,
				after: null,
				batch,
				scoreAfter: null,
				requiresRestart: plan.requiresRestart
			});
		}
	}
	async loadContext(hardwareOverride) {
		const hardware = hardwareOverride ?? await this.hardware.detect(false);
		const metrics = await this.metrics.collect();
		const views = await this.tweaks.list();
		return {
			hardware,
			views,
			metrics,
			score: calculateOptimizationScore({
				hardware,
				views,
				metrics,
				clock: this.clock
			})
		};
	}
	findProfile(profileId) {
		const profile = this.profiles.find((candidate) => candidate.id === profileId);
		if (!profile) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.recommendation.profileNotFound",
			params: { profileId },
			retryable: false
		}));
		return profile;
	}
	emptyBatch(dryRun) {
		const startedAt = this.clock.now().toISOString();
		const finishedAt = this.clock.now().toISOString();
		return TweakBatchResultSchema.parse({
			batchId: this.ids.uuid(),
			action: "apply",
			dryRun,
			steps: [],
			success: true,
			rolledBack: false,
			startedAt,
			finishedAt
		});
	}
};
