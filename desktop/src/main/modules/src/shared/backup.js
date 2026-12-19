// src/shared/backup.ts
/**
* BACKUP, CHECKLIST E RESTAURAÇÃO
* -----------------------------------------------------------------------------
* - Criptografia opcional AES-256-GCM + scrypt.
* - Sem a frase-senha, NÃO há recuperação. A UI avisa isso claramente.
* - Wi-Fi: somente perfis/nomes; senhas NUNCA são coletadas.
* - Chaves de licença só entram no backup se forem digitadas no Cofre.
*/
var BackupProfileIdSchema = zod.z.enum([
	"quick",
	"full",
	"games",
	"custom"
]);
var BackupCategorySchema = zod.z.enum([
	"wallpaper",
	"theme",
	"explorer",
	"startup-apps",
	"taskbar",
	"winget-export",
	"wifi-profiles",
	"gitconfig",
	"vscode",
	"browser-favorites"
]);
var BackupDestinationKindSchema = zod.z.enum([
	"external-drive",
	"usb-drive",
	"cloud-folder",
	"other"
]);
var BackupSourceSelectionSchema = zod.z.object({
	includePaths: zod.z.array(WindowsAbsolutePathSchema).max(200).prefault([]),
	includeSaves: zod.z.boolean().prefault(true),
	gameIds: zod.z.array(GameIdSchema).max(500).prefault([]),
	settingsCategories: zod.z.array(BackupCategorySchema).max(BackupCategorySchema.options.length).refine((items) => new Set(items).size === items.length, "Categoria duplicada").prefault([])
}).strict();
var BackupDestinationSchema = zod.z.object({
	path: WindowsAbsolutePathSchema,
	kind: BackupDestinationKindSchema,
	label: createUserTextSchema(60).optional()
}).strict();
var BackupVerifyModeSchema = zod.z.enum([
	"none",
	"sample",
	"full"
]);
var BackupOptionsSchema = zod.z.object({
	incremental: zod.z.boolean().prefault(true),
	verify: BackupVerifyModeSchema.prefault("sample"),
	preserveTimestamps: zod.z.boolean().prefault(true),
	maxConcurrency: zod.z.number().int().min(1).max(4).prefault(2),
	followSymlinks: zod.z.literal(false).prefault(false)
}).strict();
var BackupEncryptionRequestSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(false),
	/** Transitório. Nunca é persistido, logado ou enviado à nuvem. */
	passphrase: PassphraseSchema.optional()
}).strict().superRefine((value, context) => {
	if (value.enabled && !value.passphrase) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Frase-senha é obrigatória quando a criptografia está ativa"
	});
});
var BackupPreviewRequestSchema = zod.z.object({
	selection: BackupSourceSelectionSchema,
	destination: BackupDestinationSchema,
	options: BackupOptionsSchema.prefault({})
}).strict();
var BackupStartRequestSchema = BackupPreviewRequestSchema.extend({ encryption: BackupEncryptionRequestSchema.prefault({}) }).strict();
var BackupBlockedFileSchema = zod.z.object({
	path: zod.z.string().min(1).max(4096),
	reasonKey: I18nKeySchema
}).strict();
var BackupPreviewSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	filesCount: zod.z.number().int().nonnegative(),
	totalBytes: zod.z.number().nonnegative(),
	destinationFreeBytes: zod.z.number().nonnegative().nullable(),
	spaceSufficient: zod.z.boolean().nullable(),
	longPathCount: zod.z.number().int().nonnegative().prefault(0),
	skippedCount: zod.z.number().int().nonnegative().prefault(0),
	blockedFiles: zod.z.array(BackupBlockedFileSchema).max(200).prefault([]),
	estimatedDurationSec: zod.z.number().nonnegative(),
	warnings: zod.z.array(I18nKeySchema).max(20).prefault([])
}).strict();
zod.z.object({
	jobId: JobIdSchema,
	copiedFiles: zod.z.number().int().nonnegative(),
	totalFiles: zod.z.number().int().nonnegative(),
	copiedBytes: zod.z.number().nonnegative(),
	totalBytes: zod.z.number().nonnegative(),
	skippedFiles: zod.z.number().int().nonnegative(),
	currentItemKey: I18nKeySchema.optional()
}).strict();
var BackupJobStateSchema = zod.z.object({
	jobId: JobIdSchema,
	backupId: UuidSchema,
	status: JobStatusSchema,
	copiedFiles: zod.z.number().int().nonnegative(),
	totalFiles: zod.z.number().int().nonnegative(),
	copiedBytes: zod.z.number().nonnegative(),
	totalBytes: zod.z.number().nonnegative(),
	skippedFiles: zod.z.number().int().nonnegative(),
	currentItemKey: I18nKeySchema.optional(),
	startedAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema.optional(),
	error: AppErrorSchema.optional()
}).strict();
var BackupRestoreRequestSchema = zod.z.object({
	backupId: UuidSchema,
	destinationPath: WindowsAbsolutePathSchema,
	passphrase: PassphraseSchema.optional(),
	overwrite: zod.z.boolean().prefault(false)
}).strict();
var BackupRestoreResultSchema = zod.z.object({
	backupId: UuidSchema,
	destinationPath: WindowsAbsolutePathSchema,
	filesRestored: zod.z.number().int().nonnegative(),
	filesSkipped: zod.z.number().int().nonnegative(),
	bytesRestored: zod.z.number().nonnegative(),
	verified: zod.z.boolean()
}).strict();
var BackupManifestEntryStatusSchema = zod.z.enum([
	"copied",
	"skipped",
	"blocked"
]);
var BackupManifestEntrySchema = zod.z.object({
	sourcePath: WindowsAbsolutePathSchema,
	relativePath: zod.z.string().min(1).max(4096),
	sizeBytes: zod.z.number().nonnegative(),
	modifiedAt: IsoDateTimeSchema.nullable(),
	sha256: Sha256HexSchema.nullable().prefault(null),
	status: BackupManifestEntryStatusSchema
}).strict();
var BackupManifestSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	backupId: UuidSchema,
	appVersion: SemverSchema,
	createdAt: IsoDateTimeSchema,
	entries: zod.z.array(BackupManifestEntrySchema).max(1e6),
	totalBytes: zod.z.number().nonnegative(),
	copiedFiles: zod.z.number().int().nonnegative(),
	skippedFiles: zod.z.number().int().nonnegative(),
	encrypted: zod.z.boolean()
}).strict();
var BackupVerificationStatusSchema = zod.z.enum([
	"not-run",
	"sample",
	"full",
	"failed",
	"missing"
]);
var BackupRecordSchema = zod.z.object({
	id: UuidSchema,
	createdAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema,
	profileId: BackupProfileIdSchema,
	destinationPath: WindowsAbsolutePathSchema,
	sourcePathCount: zod.z.number().int().nonnegative(),
	filesCount: zod.z.number().int().nonnegative(),
	totalBytes: zod.z.number().nonnegative(),
	encrypted: zod.z.boolean(),
	verification: BackupVerificationStatusSchema,
	status: JobStatusSchema,
	errorKey: I18nKeySchema.optional()
}).strict();
var BackupVerificationResultSchema = zod.z.object({
	backupId: UuidSchema,
	checkedAt: IsoDateTimeSchema,
	algorithm: zod.z.literal("sha-256"),
	filesChecked: zod.z.number().int().nonnegative(),
	missingFiles: zod.z.number().int().nonnegative(),
	mismatchedFiles: zod.z.number().int().nonnegative(),
	status: BackupVerificationStatusSchema
}).strict();
var BackupPresetSchema = zod.z.object({
	id: BackupProfileIdSchema,
	nameKey: I18nKeySchema,
	descriptionKey: I18nKeySchema
}).strict();
var SavePathTemplateSchema = zod.z.string().min(1).max(4096).refine((value) => !/[\u0000-\u001F]/.test(value), "Template de save inválido").refine((value) => !value.replace(/\\/g, "/").split("/").some((part) => part === ".."), "Template não pode conter travessia de diretório");
var SaveLocationSchema = zod.z.object({
	pathTemplate: SavePathTemplateSchema,
	kind: zod.z.enum(["save", "config"])
}).strict();
var SaveManifestGameSchema = zod.z.object({
	gameId: StableIdSchema,
	name: zod.z.string().min(1).max(200),
	steamAppId: zod.z.string().regex(/^\d{1,12}$/).optional(),
	locations: zod.z.array(SaveLocationSchema).min(1).max(50)
}).strict();
var SaveManifestSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	source: zod.z.literal("ludusavi").prefault("ludusavi"),
	sourceVersion: zod.z.string().max(80).optional(),
	fetchedAt: IsoDateTimeSchema,
	games: zod.z.array(SaveManifestGameSchema).max(1e5)
}).strict();
var DiscoveredSaveSchema = zod.z.object({
	gameId: StableIdSchema,
	gameName: zod.z.string().max(200),
	locations: zod.z.array(zod.z.object({
		path: WindowsAbsolutePathSchema,
		kind: zod.z.enum(["save", "config"]),
		exists: zod.z.boolean(),
		totalBytes: zod.z.number().nonnegative().nullable().prefault(null)
	}).strict()).max(50),
	selectedByDefault: zod.z.boolean().prefault(true)
}).strict();
var FormattingChecklistSchema = zod.z.object({
	licensesNoted: zod.z.boolean().prefault(false),
	passwordsExported: zod.z.boolean().prefault(false),
	windowsOfficeKeysNoted: zod.z.boolean().prefault(false),
	backupVerified: zod.z.boolean().prefault(false),
	usbReady: zod.z.boolean().prefault(false),
	bitlockerRecoveryKeyNoted: zod.z.boolean().prefault(false),
	networkChipsetDriversDownloaded: zod.z.boolean().prefault(false),
	confirmationAccepted: zod.z.boolean().prefault(false),
	updatedAt: IsoDateTimeSchema.optional()
}).strict();
var FormattingReadinessSchema = zod.z.object({
	ready: zod.z.boolean(),
	missingItemKeys: zod.z.array(I18nKeySchema),
	checklist: FormattingChecklistSchema
}).strict();
var WindowsKeyboardLayoutSchema = zod.z.enum([
	"br-abnt2",
	"us",
	"us-international",
	"es"
]);
var WindowsInstallLocaleSchema = zod.z.enum([
	"pt-BR",
	"en-US",
	"en-GB",
	"es-ES"
]);
var WindowsTimeZoneIdSchema = zod.z.enum([
	"E. South America Standard Time",
	"SA Eastern Standard Time",
	"Atlantic Standard Time",
	"Eastern Standard Time",
	"Central Standard Time",
	"Mountain Standard Time",
	"Pacific Standard Time",
	"GMT Standard Time",
	"W. Europe Standard Time",
	"UTC"
]);
var RESERVED_LOCAL_ACCOUNTS = /* @__PURE__ */ new Set([
	"administrator",
	"administrador",
	"guest",
	"convidado",
	"defaultaccount",
	"wdagutilityaccount",
	"system",
	"local service",
	"network service"
]);
/**
* Arquivo de resposta SIMPLES: idioma, teclado, fuso, nome do PC e conta local.
* NUNCA inclui chave de produto, bypass de requisitos ou scripts.
* A senha digitada aqui é transitória e será gravada no XML; o arquivo é um
* segredo e a UI precisa avisar isso.
*/
var UnattendOptionsSchema = zod.z.object({
	language: WindowsInstallLocaleSchema,
	keyboardLayout: WindowsKeyboardLayoutSchema,
	timeZone: WindowsTimeZoneIdSchema,
	computerName: zod.z.string().min(1).max(15).regex(/^[A-Za-z0-9-]+$/, "Nome do PC inválido").refine((value) => !/^\d+$/.test(value), "Nome do PC não pode conter apenas números"),
	localAccountName: zod.z.string().min(1).max(20).regex(/^[A-Za-z][A-Za-z0-9._-]*$/, "Nome de conta inválido").refine((value) => !RESERVED_LOCAL_ACCOUNTS.has(value.toLowerCase()), "Nome de conta reservado pelo Windows"),
	localAccountPassword: zod.z.string().min(8).max(128),
	acceptDiskEraseWarning: zod.z.literal(true)
}).strict();
var GeneratedFileSchema = zod.z.object({
	filePath: WindowsAbsolutePathSchema,
	fileName: zod.z.string().min(1).max(260),
	format: zod.z.enum(["xml", "txt"]),
	createdAt: IsoDateTimeSchema
}).strict();
var InstallMediaGuideSchema = zod.z.object({
	officialUrl: HttpsUrlSchema,
	stepKeys: zod.z.array(I18nKeySchema).min(1),
	warningKey: I18nKeySchema
}).strict();
var RestoreStepIdSchema = zod.z.enum([
	"welcome",
	"windows-update",
	"programs",
	"drivers",
	"files",
	"appearance",
	"summary"
]);
var RestoreStepStatusSchema = zod.z.enum([
	"pending",
	"running",
	"done",
	"skipped",
	"failed"
]);
var RestoreStepStateSchema = zod.z.object({
	step: RestoreStepIdSchema,
	status: RestoreStepStatusSchema,
	messageKey: I18nKeySchema.optional(),
	updatedAt: IsoDateTimeSchema.optional()
}).strict();
var RestoreWizardStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	profileId: UuidSchema,
	currentStep: RestoreStepIdSchema,
	automaticMode: zod.z.boolean().prefault(false),
	steps: zod.z.array(RestoreStepStateSchema).min(1),
	startedAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	completedAt: IsoDateTimeSchema.optional()
}).strict();
var RestoreStepRequestSchema = zod.z.discriminatedUnion("step", [
	zod.z.object({
		step: zod.z.literal("welcome"),
		skipped: zod.z.boolean().prefault(false)
	}).strict(),
	zod.z.object({
		step: zod.z.literal("windows-update"),
		checkWindowsUpdate: zod.z.boolean().prefault(true),
		ensureWinget: zod.z.literal(true).prefault(true)
	}).strict(),
	zod.z.object({
		step: zod.z.literal("programs"),
		packageIds: zod.z.array(WingetPackageIdSchema).max(100)
	}).strict(),
	zod.z.object({
		step: zod.z.literal("drivers"),
		peripheralIds: zod.z.array(StableIdSchema).max(50),
		openOfficialPages: zod.z.boolean().prefault(false)
	}).strict(),
	zod.z.object({
		step: zod.z.literal("files"),
		backupIds: zod.z.array(UuidSchema).max(20).prefault([]),
		saveGameIds: zod.z.array(GameIdSchema).max(500).prefault([]),
		/** Necessária apenas para backups criptografados. Transitória. */
		backupPassphrase: PassphraseSchema.optional()
	}).strict(),
	zod.z.object({
		step: zod.z.literal("appearance"),
		applyAppearance: zod.z.boolean().prefault(true),
		applyTweakIds: zod.z.array(StableIdSchema).max(200).prefault([])
	}).strict(),
	zod.z.object({
		step: zod.z.literal("summary"),
		generateReport: zod.z.boolean().prefault(true)
	}).strict()
]);
var RestoreStepResultSchema = zod.z.object({
	step: RestoreStepIdSchema,
	status: RestoreStepStatusSchema,
	messageKey: I18nKeySchema,
	jobId: JobIdSchema.optional(),
	summaryItems: zod.z.array(zod.z.object({
		labelKey: I18nKeySchema,
		count: zod.z.number().int().nonnegative().optional()
	}).strict()).max(20).prefault([])
}).strict();
var RestoreReportSchema = zod.z.object({
	generatedAt: IsoDateTimeSchema,
	filePath: WindowsAbsolutePathSchema.nullable().prefault(null),
	completedSteps: zod.z.number().int().nonnegative(),
	skippedSteps: zod.z.number().int().nonnegative(),
	failedSteps: zod.z.number().int().nonnegative(),
	notes: zod.z.array(I18nKeySchema).max(50).prefault([])
}).strict();
