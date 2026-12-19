// src/shared/health.ts
/**
* SAÚDE E FERRAMENTAS DO SISTEMA
* -----------------------------------------------------------------------------
* Nenhum dado pessoal vai para logs/relatórios. Caminhos completos não são
* expostos em relatórios; previews locais usam tokens de scan, e remoções só
* aceitam IDs de uma varredura do próprio main.
*/
var HHmmSchema = zod.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
var SmartDiskStatusSchema = zod.z.enum([
	"healthy",
	"warning",
	"critical",
	"unknown"
]);
var SmartDiskHealthSchema = zod.z.object({
	diskName: zod.z.string().min(1).max(200),
	kind: zod.z.enum([
		"ssd",
		"nvme",
		"hdd",
		"unknown"
	]),
	healthPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	poweredOnHours: zod.z.number().int().nonnegative().nullable().prefault(null),
	reallocatedSectors: zod.z.number().int().nonnegative().nullable().prefault(null),
	temperatureC: zod.z.number().min(-20).max(150).nullable().prefault(null),
	status: SmartDiskStatusSchema,
	messageKey: I18nKeySchema.optional()
}).strict();
var TemperatureSourceSchema = zod.z.enum([
	"lhm",
	"wmi",
	"acpi",
	"unknown"
]);
var TemperatureReadingSchema = zod.z.object({
	label: zod.z.string().min(1).max(120),
	kind: zod.z.enum([
		"cpu",
		"gpu",
		"disk",
		"motherboard",
		"other"
	]),
	celsius: zod.z.number().min(-20).max(150),
	source: TemperatureSourceSchema
}).strict();
var BatteryHealthSchema = zod.z.object({
	present: zod.z.boolean(),
	designCapacityMwh: zod.z.number().int().nonnegative().nullable().prefault(null),
	fullChargeCapacityMwh: zod.z.number().int().nonnegative().nullable().prefault(null),
	cycleCount: zod.z.number().int().nonnegative().nullable().prefault(null),
	healthPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	status: zod.z.enum([
		"good",
		"fair",
		"poor",
		"unknown"
	]).prefault("unknown")
}).strict();
var SystemUsageSchema = zod.z.object({
	cpuPercent: zod.z.number().min(0).max(100),
	ramUsedMb: zod.z.number().nonnegative(),
	ramTotalMb: zod.z.number().positive(),
	systemDiskFreeGb: zod.z.number().nonnegative().nullable().prefault(null)
}).strict();
var HealthAlertSchema = zod.z.object({
	id: StableIdSchema,
	severity: zod.z.enum([
		"info",
		"warning",
		"critical"
	]),
	code: zod.z.string().min(2).max(80).regex(/^[a-z0-9][a-z0-9._-]*$/),
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({}),
	action: zod.z.enum([
		"none",
		"open-health",
		"open-smart",
		"open-cleanup",
		"open-battery"
	]).prefault("none")
}).strict();
zod.z.object({
	recordedAt: IsoDateTimeSchema,
	bootTimeSeconds: zod.z.number().nonnegative(),
	source: zod.z.enum([
		"event-log",
		"performance-counter",
		"estimated"
	])
}).strict();
var HealthOverviewSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	capturedAt: IsoDateTimeSchema,
	usage: SystemUsageSchema,
	disks: zod.z.array(SmartDiskHealthSchema).max(16),
	temperatures: zod.z.array(TemperatureReadingSchema).max(32).prefault([]),
	battery: BatteryHealthSchema.nullable().prefault(null),
	bootTimeSeconds: zod.z.number().nonnegative().nullable().prefault(null),
	uptimeSeconds: zod.z.number().nonnegative(),
	alerts: zod.z.array(HealthAlertSchema).max(30).prefault([])
}).strict();
zod.z.object({
	timestamp: IsoDateTimeSchema,
	bugCheckCode: zod.z.string().regex(/^0x[0-9A-Fa-f]{1,16}$/).nullable().prefault(null),
	bugCheckName: zod.z.string().max(80).nullable().prefault(null),
	likelyCauseKeys: zod.z.array(I18nKeySchema).max(8).prefault([]),
	dumpFileName: zod.z.string().max(260).nullable().prefault(null),
	source: zod.z.enum(["event-log", "minidump"]).prefault("event-log")
}).strict();
var ProcessImpactSchema = zod.z.enum([
	"low",
	"medium",
	"high",
	"unknown"
]);
zod.z.object({
	pid: zod.z.number().int().positive(),
	name: ProcessNameSchema,
	displayName: zod.z.string().max(160).nullable().prefault(null),
	publisher: zod.z.string().max(160).nullable().prefault(null),
	descriptionKey: I18nKeySchema.nullable().prefault(null),
	ramMb: zod.z.number().nonnegative(),
	cpuPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	impact: ProcessImpactSchema.prefault("unknown"),
	protected: zod.z.boolean(),
	knowledgeId: StableIdSchema.nullable().prefault(null)
}).strict();
var ProcessKnowledgeEntrySchema = zod.z.object({
	id: StableIdSchema,
	executableName: ProcessNameSchema,
	displayName: zod.z.string().min(1).max(160),
	description: LocalizedTextSchema,
	category: zod.z.enum([
		"system",
		"security",
		"gaming",
		"launcher",
		"utility",
		"unknown"
	]),
	recommendation: zod.z.enum([
		"keep",
		"optional",
		"close-when-gaming",
		"system"
	]),
	developer: zod.z.string().max(160).optional()
}).strict();
var TerminateProcessRequestSchema = zod.z.object({ pid: zod.z.number().int().positive() }).strict();
zod.z.object({
	id: zod.z.string().regex(/^[a-f0-9]{64}$/),
	displayName: zod.z.string().min(1).max(240),
	publisher: zod.z.string().max(200).nullable().prefault(null),
	version: zod.z.string().max(80).nullable().prefault(null),
	installDate: zod.z.string().max(40).nullable().prefault(null),
	estimatedSizeMb: zod.z.number().nonnegative().nullable().prefault(null),
	protected: zod.z.boolean().prefault(false)
}).strict();
var LeftoverItemKindSchema = zod.z.enum(["folder", "registry-key"]);
var LeftoverItemSchema = zod.z.object({
	id: UuidSchema,
	kind: LeftoverItemKindSchema,
	displayPath: zod.z.string().min(1).max(500),
	estimatedBytes: zod.z.number().nonnegative().nullable().prefault(null),
	requiresElevation: zod.z.boolean(),
	selectedByDefault: zod.z.literal(false).prefault(false)
}).strict();
zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	scanId: UuidSchema,
	appId: zod.z.string().regex(/^[a-f0-9]{64}$/),
	appName: zod.z.string().max(240),
	folders: zod.z.array(LeftoverItemSchema).max(200),
	registryKeys: zod.z.array(LeftoverItemSchema).max(200),
	createdAt: IsoDateTimeSchema,
	warnings: zod.z.array(I18nKeySchema).max(20).prefault([])
}).strict();
var RemoveLeftoversRequestSchema = zod.z.object({
	scanId: UuidSchema,
	itemIds: zod.z.array(UuidSchema).min(1).max(200),
	/** Backup é obrigatório antes de remover restos. */
	createBackup: zod.z.literal(true).prefault(true),
	confirmed: zod.z.literal(true)
}).strict();
var UninstallRequestSchema = zod.z.object({
	appId: zod.z.string().regex(/^[a-f0-9]{64}$/),
	confirmed: zod.z.literal(true)
}).strict();
var CleanupCategoryIdSchema = zod.z.enum([
	"user-temp",
	"windows-temp",
	"windows-update-cache",
	"thumbnail-cache",
	"delivery-optimization",
	"error-dumps",
	"recycle-bin",
	"windows-old",
	"browser-chrome-cache",
	"browser-edge-cache",
	"browser-firefox-cache",
	"browser-brave-cache",
	"browser-opera-cache"
]);
var CleanupCategorySchema = zod.z.object({
	id: CleanupCategoryIdSchema,
	labelKey: I18nKeySchema,
	descriptionKey: I18nKeySchema,
	estimatedBytes: zod.z.number().nonnegative(),
	fileCount: zod.z.number().int().nonnegative(),
	recommended: zod.z.boolean(),
	selectable: zod.z.boolean().prefault(true)
}).strict();
var CleanupPreviewSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	previewId: UuidSchema,
	categories: zod.z.array(CleanupCategorySchema).max(32),
	totalBytes: zod.z.number().nonnegative(),
	totalFiles: zod.z.number().int().nonnegative(),
	createdAt: IsoDateTimeSchema,
	warnings: zod.z.array(I18nKeySchema).max(20).prefault([])
}).strict();
var CleanupRunRequestSchema = zod.z.object({
	previewId: UuidSchema,
	categoryIds: zod.z.array(CleanupCategoryIdSchema).min(1).max(CleanupCategoryIdSchema.options.length).refine((ids) => new Set(ids).size === ids.length, "Categoria duplicada"),
	confirmed: zod.z.literal(true)
}).strict();
var StorageNodeIdSchema = zod.z.string().min(2).max(100).regex(/^[a-zA-Z0-9:_-]+$/);
var StorageTreeNodeSchema = zod.z.lazy(() => zod.z.object({
	id: StorageNodeIdSchema,
	displayName: zod.z.string().min(1).max(260),
	kind: zod.z.enum(["folder", "file"]),
	sizeBytes: zod.z.number().nonnegative(),
	children: zod.z.array(StorageTreeNodeSchema).max(5e3).optional()
}).strict());
var StorageAnalysisSchema = zod.z.object({
	scanId: UuidSchema,
	rootLabel: zod.z.string().max(20),
	totalBytes: zod.z.number().nonnegative(),
	freeBytes: zod.z.number().nonnegative(),
	tree: StorageTreeNodeSchema,
	generatedAt: IsoDateTimeSchema,
	inaccessibleCount: zod.z.number().int().nonnegative().prefault(0)
}).strict();
var DuplicateFileSchema = zod.z.object({
	id: UuidSchema,
	displayPath: zod.z.string().max(4096),
	modifiedAt: IsoDateTimeSchema,
	keepByDefault: zod.z.boolean()
}).strict();
var DuplicateGroupSchema = zod.z.object({
	hash: Sha256HexSchema,
	sizeBytes: zod.z.number().nonnegative(),
	files: zod.z.array(DuplicateFileSchema).min(2).max(100)
}).strict();
var DuplicateScanSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	scanId: UuidSchema,
	groups: zod.z.array(DuplicateGroupSchema).max(2e3),
	totalWastedBytes: zod.z.number().nonnegative(),
	filesScanned: zod.z.number().int().nonnegative(),
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema,
	algorithm: zod.z.literal("sha-256").prefault("sha-256")
}).strict();
var RecycleDuplicatesRequestSchema = zod.z.object({
	scanId: UuidSchema,
	fileIds: zod.z.array(UuidSchema).min(1).max(2e3),
	confirmed: zod.z.literal(true)
}).strict();
var StartupEntrySourceSchema = zod.z.enum([
	"registry-run",
	"startup-folder",
	"scheduled-task",
	"delayed-service"
]);
var StartupImpactSchema = zod.z.enum([
	"low",
	"medium",
	"high",
	"unknown"
]);
zod.z.object({
	/** Token opaco; nunca um caminho/valor de registro bruto. */
	id: UuidSchema,
	name: zod.z.string().min(1).max(200),
	publisher: zod.z.string().max(160).nullable().prefault(null),
	source: StartupEntrySourceSchema,
	scope: zod.z.enum(["user", "machine"]),
	enabled: zod.z.boolean(),
	impact: StartupImpactSchema,
	requiresElevation: zod.z.boolean()
}).strict();
zod.z.object({
	id: UuidSchema,
	enabled: zod.z.boolean()
}).strict();
var WindowsServiceStartTypeSchema = zod.z.enum([
	"auto",
	"delayed-auto",
	"demand",
	"disabled"
]);
zod.z.object({
	serviceName: zod.z.string().min(1).max(256),
	displayName: zod.z.string().min(1).max(200),
	status: zod.z.enum([
		"running",
		"stopped",
		"unknown"
	]),
	startType: WindowsServiceStartTypeSchema,
	recommendation: zod.z.enum([
		"safe-disable",
		"keep",
		"do-not-touch"
	]),
	whitelisted: zod.z.boolean()
}).strict();
zod.z.object({
	serviceName: zod.z.string().min(1).max(256),
	startType: WindowsServiceStartTypeSchema
}).strict();
var MaintenanceTaskIdSchema = zod.z.enum([
	"light-cleanup",
	"drift-check",
	"program-updates",
	"health-report"
]);
var MaintenanceScheduleSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	enabled: zod.z.boolean().prefault(false),
	frequency: zod.z.enum(["daily", "weekly"]).prefault("weekly"),
	/** 0 = domingo ... 6 = sábado; obrigatório quando weekly. */
	dayOfWeek: zod.z.number().int().min(0).max(6).nullable().prefault(null),
	time: HHmmSchema.prefault("12:00"),
	tasks: zod.z.array(MaintenanceTaskIdSchema).min(1).max(4).refine((ids) => new Set(ids).size === ids.length, "Tarefa duplicada").prefault(["light-cleanup", "drift-check"]),
	notifyOnFinish: zod.z.boolean().prefault(true),
	/** O agendador só executa ações seguras previamente aprovadas. */
	onlyApprovedSafeActions: zod.z.literal(true).prefault(true),
	updatedAt: IsoDateTimeSchema
}).strict().superRefine((schedule, context) => {
	if (schedule.frequency === "weekly" && schedule.dayOfWeek === null) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Dia da semana é obrigatório para frequência semanal"
	});
});
var MaintenanceTaskResultSchema = zod.z.object({
	taskId: MaintenanceTaskIdSchema,
	status: JobStatusSchema,
	messageKey: I18nKeySchema,
	error: AppErrorSchema.optional()
}).strict();
var MaintenanceRunResultSchema = zod.z.object({
	runId: UuidSchema,
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema,
	tasks: zod.z.array(MaintenanceTaskResultSchema),
	notificationShown: zod.z.boolean()
}).strict();
var IntegrityScanKindSchema = zod.z.enum(["sfc", "dism"]);
zod.z.object({
	jobId: JobIdSchema,
	kind: IntegrityScanKindSchema,
	status: JobStatusSchema,
	percent: zod.z.number().min(0).max(100),
	messageKey: I18nKeySchema,
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema.optional(),
	exitCode: zod.z.number().int().nullable().prefault(null),
	requiresElevation: zod.z.literal(true).prefault(true)
}).strict();
var HealthReportFormatSchema = zod.z.enum(["html", "pdf"]);
var HealthReportOptionsSchema = zod.z.object({
	format: HealthReportFormatSchema.prefault("html"),
	includeBluescreens: zod.z.boolean().prefault(true),
	includeStartup: zod.z.boolean().prefault(true),
	includeProcessSummary: zod.z.boolean().prefault(false)
}).strict();
zod.z.object({
	filePath: WindowsAbsolutePathSchema,
	format: HealthReportFormatSchema,
	generatedAt: IsoDateTimeSchema,
	sizeBytes: zod.z.number().nonnegative(),
	/** Relatórios são gerados sem nome de usuário, IP, e-mail ou caminhos pessoais. */
	redacted: zod.z.literal(true).prefault(true)
}).strict();
