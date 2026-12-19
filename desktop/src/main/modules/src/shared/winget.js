// src/shared/winget.ts
/**
* PROGRAMAS, WINGET E PERIFÉRICOS
* -----------------------------------------------------------------------------
* Instalações usam SEMPRE `winget install --id <ID> -e --silent
* --accept-package-agreements --accept-source-agreements`. O renderer só
* escolhe IDs de um catálogo validado; nunca fornece argumentos.
* Drivers: winget quando houver ID oficial; caso contrário, página do fabricante.
*/
var ProgramCategorySchema = zod.z.enum([
	"gaming",
	"development",
	"office",
	"creator",
	"student",
	"utilities",
	"browsers",
	"media",
	"communication",
	"security",
	"other"
]);
var ProgramCollectionIdSchema = zod.z.enum([
	"gamer",
	"developer",
	"office",
	"creator",
	"student"
]);
var WingetPackageIdSchema = zod.z.string().min(2).max(160).regex(/^[A-Za-z0-9][A-Za-z0-9._+-]*$/, "ID winget inválido");
var WingetPackageSchema = zod.z.object({
	id: WingetPackageIdSchema,
	name: zod.z.string().min(1).max(200),
	publisher: zod.z.string().min(1).max(160),
	description: LocalizedTextSchema,
	category: ProgramCategorySchema,
	collections: zod.z.array(ProgramCollectionIdSchema).max(5).prefault([]),
	iconKey: zod.z.string().min(1).max(80).regex(/^[a-z0-9][a-z0-9.-]*$/),
	officialUrl: HttpsUrlSchema.optional(),
	tags: zod.z.array(StableIdSchema).max(20).prefault([]),
	recommended: zod.z.boolean().prefault(false),
	requiresRestartHint: zod.z.boolean().prefault(false)
}).strict();
var ProgramCollectionSchema = zod.z.object({
	id: ProgramCollectionIdSchema,
	name: LocalizedTextSchema,
	description: LocalizedTextSchema,
	packageIds: zod.z.array(WingetPackageIdSchema).max(100)
}).strict();
var WingetJobActionSchema = zod.z.enum([
	"install",
	"upgrade",
	"uninstall"
]);
var WingetPackageJobStatusSchema = zod.z.enum([
	"queued",
	"running",
	"succeeded",
	"failed",
	"skipped",
	"cancelled"
]);
var WingetPackageJobStateSchema = zod.z.object({
	packageId: WingetPackageIdSchema,
	displayName: zod.z.string().max(200).optional(),
	status: WingetPackageJobStatusSchema,
	attempts: zod.z.number().int().nonnegative().prefault(0),
	error: AppErrorSchema.optional()
}).strict();
var WingetJobSchema = zod.z.object({
	id: JobIdSchema,
	action: WingetJobActionSchema,
	status: JobStatusSchema,
	packages: zod.z.array(WingetPackageJobStateSchema).min(1),
	overallPercent: zod.z.number().min(0).max(100),
	startedAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	completedAt: IsoDateTimeSchema.optional()
}).strict();
var WingetActionRequestSchema = zod.z.object({ packageIds: zod.z.array(WingetPackageIdSchema).min(1).max(100) }).strict();
var AppInstallerStatusSchema = zod.z.object({
	wingetAvailable: zod.z.boolean(),
	appInstallerPresent: zod.z.boolean(),
	wingetVersion: zod.z.string().max(80).nullable().prefault(null),
	messageKey: I18nKeySchema
}).strict();
var InstalledProgramSchema = zod.z.object({
	/** Hash estável da entrada de desinstalação; não é um caminho. */
	id: zod.z.string().regex(/^[a-f0-9]{64}$/),
	wingetId: WingetPackageIdSchema.nullable().prefault(null),
	displayName: zod.z.string().min(1).max(240),
	publisher: zod.z.string().max(200).nullable().prefault(null),
	version: zod.z.string().max(80).nullable().prefault(null),
	installDate: zod.z.string().max(40).nullable().prefault(null),
	source: zod.z.enum(["winget", "registry"]),
	estimatedSizeMb: zod.z.number().nonnegative().nullable().prefault(null)
}).strict();
var WingetUpgradeEntrySchema = zod.z.object({
	packageId: WingetPackageIdSchema,
	displayName: zod.z.string().min(1).max(240),
	currentVersion: zod.z.string().max(80),
	availableVersion: zod.z.string().max(80),
	source: zod.z.string().max(80).optional()
}).strict();
var PeripheralCategorySchema = zod.z.enum([
	"mouse",
	"keyboard",
	"headset",
	"controller",
	"gpu",
	"audio",
	"storage",
	"other"
]);
var PeripheralHardwareMatcherSchema = zod.z.object({
	gpuVendors: zod.z.array(zod.z.enum([
		"nvidia",
		"amd",
		"intel",
		"other",
		"unknown"
	])).max(5).prefault([]),
	/** IDs USB de 4 dígitos hex, ex.: 046d (Logitech). */
	usbVendorIds: zod.z.array(zod.z.string().regex(/^[0-9a-f]{4}$/)).max(8).prefault([])
}).strict();
var PeripheralCatalogEntrySchema = zod.z.object({
	id: StableIdSchema,
	name: zod.z.string().min(1).max(160),
	vendor: zod.z.string().min(1).max(120),
	description: LocalizedTextSchema,
	category: PeripheralCategorySchema,
	wingetId: WingetPackageIdSchema.optional(),
	officialUrl: HttpsUrlSchema,
	matcher: PeripheralHardwareMatcherSchema.prefault({})
}).strict();
var CustomPeripheralSchema = zod.z.object({
	id: UuidSchema,
	name: zod.z.string().min(1).max(160),
	officialUrl: HttpsUrlSchema,
	createdAt: IsoDateTimeSchema
}).strict();
var CustomPeripheralInputSchema = zod.z.object({
	name: zod.z.string().min(1).max(160).refine((value) => !/[\u0000-\u001F\u007F]/.test(value), "Nome inválido"),
	officialUrl: HttpsUrlSchema
}).strict();
var PeripheralSuggestionSchema = zod.z.object({
	entry: PeripheralCatalogEntrySchema,
	reasonKey: I18nKeySchema,
	matchesHardware: zod.z.boolean()
}).strict();
var PeripheralActionResultSchema = zod.z.object({
	mode: zod.z.enum([
		"winget-install",
		"external-page",
		"unavailable"
	]),
	jobId: JobIdSchema.optional(),
	officialUrl: HttpsUrlSchema.optional(),
	messageKey: I18nKeySchema
}).strict();
