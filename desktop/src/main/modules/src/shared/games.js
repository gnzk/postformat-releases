// src/shared/games.ts
/**
* BIBLIOTECA E GAME BOOSTER
* -----------------------------------------------------------------------------
* O overlay NUNCA injeta código no jogo e não funciona como hook. FPS só é
* exibido quando houver fonte oficial e segura; a UI alerta sobre anti-cheat.
*/
var LauncherIdSchema = zod.z.enum([
	"steam",
	"epic",
	"gog",
	"battlenet",
	"xbox",
	"manual",
	"other"
]);
var GameIdSchema = zod.z.string().min(3).max(240).regex(/^[A-Za-z0-9][A-Za-z0-9:._-]*$/, "ID de jogo inválido");
var GameSchema = zod.z.object({
	id: GameIdSchema,
	name: createUserTextSchema(200).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	launcher: LauncherIdSchema,
	installed: zod.z.boolean().prefault(true),
	installPath: WindowsAbsolutePathSchema.optional(),
	executableName: ProcessNameSchema.optional(),
	coverUrl: HttpsUrlSchema.optional(),
	lastPlayedAt: IsoDateTimeSchema.optional(),
	playtimeMinutes: zod.z.number().int().nonnegative().optional(),
	profileId: UuidSchema.nullable().prefault(null)
}).strict();
var GamePowerSchemeSchema = zod.z.enum([
	"balanced",
	"high-performance",
	"ultimate-performance",
	"no-change"
]);
var GameProfileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	gameId: GameIdSchema,
	name: createUserTextSchema(60).prefault(""),
	enabled: zod.z.boolean().prefault(true),
	powerScheme: GamePowerSchemeSchema.prefault("high-performance"),
	/** Lista aprovada explicitamente pelo usuário; nunca vem da comunidade. */
	closeProcessNames: zod.z.array(ProcessNameSchema).max(20).prefault([]),
	pauseMaintenance: zod.z.boolean().prefault(true),
	muteNotifications: zod.z.boolean().prefault(true),
	overlayEnabled: zod.z.boolean().prefault(false),
	/** O revert ao fechar o jogo é obrigatório por contrato. */
	restoreOnExit: zod.z.literal(true).prefault(true),
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema
}).strict();
var GameProfileDraftSchema = GameProfileSchema.omit({
	id: true,
	schemaVersion: true,
	createdAt: true,
	updatedAt: true
});
var OverlayPositionSchema = zod.z.enum([
	"top-left",
	"top-right",
	"bottom-left",
	"bottom-right"
]);
var OverlayFpsSourceSchema = zod.z.enum(["none", "official"]);
var OverlaySettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(false),
	position: OverlayPositionSchema.prefault("top-left"),
	opacity: zod.z.number().min(.2).max(1).prefault(.8),
	showPing: zod.z.boolean().prefault(true),
	showCpu: zod.z.boolean().prefault(true),
	showRam: zod.z.boolean().prefault(true),
	showGpu: zod.z.boolean().prefault(true),
	showFps: zod.z.boolean().prefault(false),
	fpsSource: OverlayFpsSourceSchema.prefault("none"),
	acknowledgedAntiCheatNotice: zod.z.boolean().prefault(false)
}).strict();
var GameBoosterSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	overlay: OverlaySettingsSchema.prefault({})
}).strict();
zod.z.object({
	gameId: GameIdSchema,
	gameName: zod.z.string().max(200),
	profileId: UuidSchema,
	startedAt: IsoDateTimeSchema,
	active: zod.z.boolean(),
	appliedActions: zod.z.array(zod.z.string().max(120)).prefault([])
}).strict();
var OverlayMetricsSchema = zod.z.object({
	capturedAt: IsoDateTimeSchema,
	cpuPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	ramPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	gpuPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	pingMs: zod.z.number().nonnegative().nullable().prefault(null),
	fps: zod.z.number().nonnegative().nullable().prefault(null),
	fpsSource: OverlayFpsSourceSchema.prefault("none")
}).strict();
var LauncherAvailabilitySchema = zod.z.object({
	launcher: LauncherIdSchema,
	detected: zod.z.boolean(),
	gamesFound: zod.z.number().int().nonnegative()
}).strict();
var GameLibraryScanResultSchema = zod.z.object({
	games: zod.z.array(GameSchema),
	launchers: zod.z.array(LauncherAvailabilitySchema),
	scannedAt: IsoDateTimeSchema,
	warnings: zod.z.array(zod.z.string().max(300)).prefault([])
}).strict();
var ManualGameInputSchema = zod.z.object({
	name: createUserTextSchema(200).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	executableName: ProcessNameSchema,
	installPath: WindowsAbsolutePathSchema.optional(),
	coverUrl: HttpsUrlSchema.optional()
}).strict();
