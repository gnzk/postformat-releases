// src/shared/achievements.ts
/**
* Conquistas e níveis são 100% cosméticos. Nunca alteram o Windows.
*/
var AchievementIconSchema = zod.z.enum([
	"rocket",
	"shield",
	"gauge",
	"wifi",
	"heart",
	"palette",
	"trophy",
	"star",
	"gamepad",
	"backup",
	"sparkles",
	"clock"
]);
var AchievementDefinitionSchema = zod.z.object({
	id: StableIdSchema,
	name: LocalizedTextSchema,
	description: LocalizedTextSchema,
	xp: zod.z.number().int().min(0).max(1e3),
	icon: AchievementIconSchema,
	secret: zod.z.boolean().prefault(false),
	cosmeticAccessoryId: MascotAccessoryIdSchema.optional()
}).strict();
var AchievementUnlockSchema = zod.z.object({
	achievementId: StableIdSchema,
	unlockedAt: IsoDateTimeSchema,
	seen: zod.z.boolean().prefault(false)
}).strict();
var AchievementProgressSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	xp: zod.z.number().int().nonnegative().prefault(0),
	level: zod.z.number().int().min(1).max(999).prefault(1),
	unlocked: zod.z.array(AchievementUnlockSchema).max(500).prefault([])
});
var AchievementWithProgressSchema = zod.z.object({
	definition: AchievementDefinitionSchema,
	progress: AchievementUnlockSchema.nullable()
}).strict();
/**
* Eventos emitidos pelo renderer após uma ação real confirmada. O main valida
* novamente e só desbloqueia conquistas; nenhum evento executa comando.
*/
var AchievementEventSchema = zod.z.enum([
	"app-open",
	"onboarding-completed",
	"health-viewed",
	"tweak-applied",
	"tweak-reverted",
	"backup-completed",
	"cleanup-completed",
	"duplicates-recycled",
	"game-session-started",
	"latency-tested",
	"vault-created",
	"theme-changed",
	"automation-rule-created",
	"maintenance-run",
	"uninstall-completed",
	"catalog-viewed"
]);
var AchievementEventResultSchema = zod.z.object({
	progress: AchievementProgressSchema,
	newlyUnlocked: zod.z.array(AchievementWithProgressSchema).max(20)
}).strict();
/** Níveis são apenas um selo visual; a fórmula fica no serviço. */
function levelForXp(xp) {
	return Math.max(1, Math.min(999, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1));
}
