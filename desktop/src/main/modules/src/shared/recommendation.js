// src/shared/recommendation.ts
/**
* PONTUAÇÃO E MODO INTELIGENTE
* -----------------------------------------------------------------------------
* A pontuação é uma heurística transparente, não uma promessa de FPS.
* Toda recomendação carrega os motivos e o efeito honesto.
*/
var OptimizationScoreBandSchema = zod.z.enum([
	"excellent",
	"good",
	"fair",
	"poor",
	"critical"
]);
var OptimizationScoreComponentSchema = zod.z.object({
	id: StableIdSchema,
	labelKey: I18nKeySchema,
	score: zod.z.number().int().min(0).max(100),
	weight: zod.z.number().min(0).max(1),
	detailKey: I18nKeySchema.optional()
}).strict();
var OptimizationScoreSchema = zod.z.object({
	score: zod.z.number().int().min(0).max(100),
	band: OptimizationScoreBandSchema,
	components: zod.z.array(OptimizationScoreComponentSchema).max(12),
	computedAt: IsoDateTimeSchema
}).strict();
function bandForScore(score) {
	if (score >= 90) return "excellent";
	if (score >= 75) return "good";
	if (score >= 55) return "fair";
	if (score >= 35) return "poor";
	return "critical";
}
var RecommendationReasonSchema = zod.z.object({
	code: zod.z.string().min(2).max(80).regex(/^[a-z0-9][a-z0-9._-]*$/),
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var RecommendedTweakSchema = zod.z.object({
	tweakId: StableIdSchema,
	recommended: zod.z.boolean(),
	preselected: zod.z.boolean(),
	risk: RiskLevelSchema,
	effect: EffectLevelSchema,
	reasons: zod.z.array(RecommendationReasonSchema).max(6).prefault([])
}).strict();
var OptimizationPlanExclusionSchema = zod.z.object({
	tweakId: StableIdSchema,
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var OptimizationProfileDefinitionSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: OptimizationProfileIdSchema,
	name: LocalizedTextSchema,
	description: LocalizedTextSchema,
	riskCeiling: RiskLevelSchema,
	/** Perfis modelo remotos podem indicar explicitamente seus tweaks. */
	tweakIds: zod.z.array(StableIdSchema).max(400).prefault([]),
	builtIn: zod.z.boolean().prefault(false)
}).strict();
var OptimizationPlanWarningSchema = zod.z.object({
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var OptimizationPlanSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	generatedAt: IsoDateTimeSchema,
	profileId: OptimizationProfileIdSchema,
	score: OptimizationScoreSchema,
	estimatedScoreAfter: zod.z.number().int().min(0).max(100),
	tweakIds: zod.z.array(StableIdSchema),
	preselectedTweakIds: zod.z.array(StableIdSchema),
	recommended: zod.z.array(RecommendedTweakSchema),
	exclusions: zod.z.array(OptimizationPlanExclusionSchema).max(200),
	warnings: zod.z.array(OptimizationPlanWarningSchema).max(20).prefault([]),
	requiresRestart: zod.z.boolean(),
	estimatedDurationSec: zod.z.number().int().nonnegative()
}).strict();
var BeforeAfterMetricsSchema = zod.z.object({
	capturedAt: IsoDateTimeSchema,
	backgroundProcesses: zod.z.number().int().nonnegative(),
	idleRamMb: zod.z.number().nonnegative(),
	activeServices: zod.z.number().int().nonnegative(),
	bootTimeSeconds: zod.z.number().nonnegative().nullable().prefault(null)
}).strict();
var SmartOptimizationRequestSchema = zod.z.object({
	profileId: OptimizationProfileIdSchema,
	dryRun: zod.z.boolean().prefault(false),
	createRestorePoint: zod.z.boolean().prefault(true),
	allowAdvanced: zod.z.boolean().prefault(false)
}).strict();
var SmartOptimizationResultSchema = zod.z.object({
	plan: OptimizationPlanSchema,
	before: BeforeAfterMetricsSchema,
	after: BeforeAfterMetricsSchema.nullable(),
	batch: TweakBatchResultSchema,
	scoreAfter: OptimizationScoreSchema.nullable(),
	requiresRestart: zod.z.boolean()
}).strict();
