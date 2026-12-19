// src/shared/automation.ts
/**
* REGRAS AUTOMÁTICAS "SE... ENTÃO"
* -----------------------------------------------------------------------------
* Nunca há scripts livres. Condições e ações são dados validados. Ações só
* podem alternar aparência/energia/perfil de otimização já conhecidos, e uma
* regra só executa depois de habilitada explicitamente pelo usuário.
*/
var HHmmSchema$1 = zod.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
var SsidSchema = zod.z.string().min(1).max(32).refine((value) => !/[\u0000-\u001F\u007F]/.test(value), "SSID inválido");
var AutomationConditionSchema = zod.z.discriminatedUnion("type", [
	zod.z.object({
		type: zod.z.literal("game-running"),
		gameId: GameIdSchema.optional()
	}).strict(),
	zod.z.object({
		type: zod.z.literal("power-source"),
		value: PowerSourceSchema
	}).strict(),
	zod.z.object({
		type: zod.z.literal("time-window"),
		/** 0 = domingo ... 6 = sábado. */
		days: zod.z.array(zod.z.number().int().min(0).max(6)).min(1).max(7).refine((days) => new Set(days).size === days.length, "Dias duplicados"),
		from: HHmmSchema$1,
		to: HHmmSchema$1
	}).strict(),
	zod.z.object({
		type: zod.z.literal("external-monitor"),
		connected: zod.z.boolean()
	}).strict(),
	zod.z.object({
		type: zod.z.literal("network-ssid"),
		ssid: SsidSchema
	}).strict()
]);
var AutomationConditionTypeSchema = zod.z.enum([
	"game-running",
	"power-source",
	"time-window",
	"external-monitor",
	"network-ssid"
]);
var AutomationActionSchema = zod.z.discriminatedUnion("type", [
	zod.z.object({
		type: zod.z.literal("set-power-scheme"),
		scheme: PowerSchemeAliasSchema
	}).strict(),
	zod.z.object({
		type: zod.z.literal("set-appearance-theme"),
		themePresetId: ThemePresetIdSchema
	}).strict(),
	zod.z.object({
		type: zod.z.literal("set-optimization-profile"),
		profileId: OptimizationProfileIdSchema
	}).strict()
]);
var AutomationActionTypeSchema = zod.z.enum([
	"set-power-scheme",
	"set-appearance-theme",
	"set-optimization-profile"
]);
var AutomationMatchModeSchema = zod.z.enum(["all", "any"]);
var AutomationRuleSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	name: createUserTextSchema(60).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	enabled: zod.z.boolean().prefault(false),
	match: AutomationMatchModeSchema.prefault("all"),
	conditions: zod.z.array(AutomationConditionSchema).min(1).max(8),
	actions: zod.z.array(AutomationActionSchema).min(1).max(5),
	cooldownSeconds: zod.z.number().int().min(0).max(86400).prefault(300),
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema
}).strict();
var AutomationRuleDraftSchema = AutomationRuleSchema.omit({
	id: true,
	schemaVersion: true,
	createdAt: true,
	updatedAt: true
});
zod.z.object({
	capturedAt: IsoDateTimeSchema,
	powerSource: PowerSourceSchema,
	gameRunningId: GameIdSchema.nullable().prefault(null),
	localTime: HHmmSchema$1,
	/** 0 = domingo ... 6 = sábado. */
	dayOfWeek: zod.z.number().int().min(0).max(6),
	externalMonitorConnected: zod.z.boolean(),
	wifiSsid: SsidSchema.nullable().prefault(null)
}).strict();
var AutomationConditionResultSchema = zod.z.object({
	conditionIndex: zod.z.number().int().nonnegative(),
	type: AutomationConditionTypeSchema,
	matched: zod.z.boolean()
}).strict();
var AutomationActionPlanSchema = zod.z.object({
	actionIndex: zod.z.number().int().nonnegative(),
	type: AutomationActionTypeSchema,
	labelKey: I18nKeySchema
}).strict();
zod.z.object({
	ruleId: UuidSchema,
	ruleName: zod.z.string().max(60),
	matched: zod.z.boolean(),
	conditions: zod.z.array(AutomationConditionResultSchema),
	actions: zod.z.array(AutomationActionPlanSchema),
	evaluatedAt: IsoDateTimeSchema
}).strict();
