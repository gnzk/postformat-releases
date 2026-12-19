// src/shared/mascot.ts
/**
* MASCOTE "FAÍSCA" — personagem original do PostFormat.
* A personalização é cosmética; nenhuma configuração do mascote altera o PC.
*/
var MascotStateSchema = zod.z.enum([
	"neutral",
	"thinking",
	"working",
	"happy",
	"celebrating",
	"worried",
	"sleeping"
]);
var MascotToneSchema = zod.z.enum([
	"serious",
	"fun",
	"short"
]);
var MascotPositionSchema = zod.z.enum([
	"bottom-right",
	"bottom-left",
	"top-right",
	"top-left"
]);
var MascotAccessoryIdSchema = zod.z.enum([
	"hat",
	"glasses",
	"cape",
	"headphones",
	"crown",
	"scarf",
	"halo",
	"visor"
]);
var MascotCustomizationSchema = zod.z.object({
	name: createUserTextSchema(24).prefault("Faísca"),
	color: HexColorSchema.prefault("#8B5CF6"),
	equippedAccessories: zod.z.array(MascotAccessoryIdSchema).max(3).prefault([]),
	tone: MascotToneSchema.prefault("fun"),
	visible: zod.z.boolean().prefault(true),
	minimized: zod.z.boolean().prefault(false),
	position: MascotPositionSchema.prefault("bottom-right"),
	tipsEnabled: zod.z.boolean().prefault(true)
});
var MascotProfileStateSchema = zod.z.object({
	customization: MascotCustomizationSchema.prefault({}),
	unlockedAccessoryIds: zod.z.array(MascotAccessoryIdSchema).max(32).prefault([]),
	seenTipIds: zod.z.array(StableIdSchema).max(400).prefault([])
});
var MascotAccessoryDefinitionSchema = zod.z.object({
	id: MascotAccessoryIdSchema,
	name: LocalizedTextSchema,
	description: LocalizedTextSchema,
	/** Conquista que libera o cosmético; nunca afeta o sistema. */
	unlockAchievementId: StableIdSchema.optional()
}).strict();
var MascotEventTypeSchema = zod.z.enum([
	"app-open",
	"onboarding",
	"thinking",
	"tweak-applying",
	"tweak-success",
	"tweak-error",
	"backup-started",
	"backup-success",
	"backup-error",
	"drift-detected",
	"health-alert",
	"achievement-unlocked",
	"idle",
	"game-boost-started",
	"game-boost-ended"
]);
var MascotReactionSchema = zod.z.object({
	state: MascotStateSchema,
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({}),
	durationMs: zod.z.number().int().min(900).max(3e4).prefault(4500)
}).strict();
var MascotTipActionSchema = zod.z.enum([
	"none",
	"open-health",
	"open-optimize",
	"open-drift",
	"open-backup",
	"open-customize"
]);
var MascotTipSchema = zod.z.object({
	id: StableIdSchema,
	state: MascotStateSchema,
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({}),
	priority: zod.z.number().int().min(0).max(100).prefault(50),
	action: MascotTipActionSchema.prefault("none")
}).strict();
