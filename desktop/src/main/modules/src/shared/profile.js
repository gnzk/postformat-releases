// src/shared/profile.ts
/**
* PERFIL PESSOAL
* -----------------------------------------------------------------------------
* O perfil completo vive cifrado em repouso. Os schemas são tolerantes a
* campos desconhecidos na importação (o zod os descarta), mas TODOS os campos
* conhecidos passam por validação estrita. Nunca há comandos no perfil.
*/
var ProfileOwnerSchema = zod.z.object({
	provider: zod.z.enum(["discord", "local"]),
	/** ID da conta Supabase/Discord, quando houver. */
	subjectId: zod.z.string().min(1).max(128).optional()
}).strict();
var AppliedTweakRecordSchema = zod.z.object({
	tweakId: StableIdSchema,
	appliedAt: IsoDateTimeSchema
}).strict();
var ProfileTweakStateSchema = zod.z.object({ applied: zod.z.array(AppliedTweakRecordSchema).max(500).prefault([]) });
var CustomProgramSchema = zod.z.object({
	id: UuidSchema,
	name: createUserTextSchema(160).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	/** Um dos dois é obrigatório; nenhum argumento de instalação é aceito. */
	wingetId: WingetPackageIdSchema.optional(),
	officialUrl: HttpsUrlSchema.optional(),
	createdAt: IsoDateTimeSchema
}).strict().refine((program) => Boolean(program.wingetId) !== Boolean(program.officialUrl), { message: "Informe exatamente um: ID winget ou link oficial" });
var ProfileProgramsSchema = zod.z.object({
	selectedPackageIds: zod.z.array(WingetPackageIdSchema).max(500).prefault([]),
	customPrograms: zod.z.array(CustomProgramSchema).max(100).prefault([])
});
var ProfilePeripheralsSchema = zod.z.object({
	selectedIds: zod.z.array(StableIdSchema).max(100).prefault([]),
	customPeripherals: zod.z.array(CustomPeripheralSchema).max(50).prefault([])
});
var ProfileGamesSchema = zod.z.object({
	favoriteGameIds: zod.z.array(GameIdSchema).max(200).prefault([]),
	gameProfiles: zod.z.array(GameProfileSchema).max(200).prefault([])
});
var ProfileBackupPreferencesSchema = zod.z.object({
	presetId: BackupProfileIdSchema.prefault("quick"),
	selection: BackupSourceSelectionSchema.prefault({}),
	destination: BackupDestinationSchema.nullable().prefault(null),
	options: BackupOptionsSchema.prefault({}),
	/** Somente a preferência; a frase-senha JAMAIS é persistida. */
	encryptionEnabled: zod.z.boolean().prefault(false)
});
var ProfileHistoryEntryTypeSchema = zod.z.enum([
	"tweak-applied",
	"tweak-reverted",
	"backup-completed",
	"restore-completed",
	"theme-changed",
	"game-boost",
	"achievement-unlocked",
	"profile-imported",
	"other"
]);
var ProfileHistoryEntrySchema = zod.z.object({
	id: UuidSchema,
	occurredAt: IsoDateTimeSchema,
	type: ProfileHistoryEntryTypeSchema,
	titleKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(300),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({}),
	undoable: zod.z.boolean().prefault(false),
	batchId: UuidSchema.optional()
}).strict();
var ProfileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	owner: ProfileOwnerSchema,
	name: createUserTextSchema(60).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	description: createUserTextSchema(200).optional(),
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	lastUsedAt: IsoDateTimeSchema.optional(),
	onboardingCompleted: zod.z.boolean().prefault(false),
	optimizationProfileId: OptimizationProfileIdSchema.prefault("balanced"),
	appearance: AppearanceSettingsSchema.prefault({}),
	tweaks: ProfileTweakStateSchema.prefault({}),
	programs: ProfileProgramsSchema.prefault({}),
	peripherals: ProfilePeripheralsSchema.prefault({}),
	games: ProfileGamesSchema.prefault({}),
	automationRules: zod.z.array(AutomationRuleSchema).max(50).prefault([]),
	backup: ProfileBackupPreferencesSchema.prefault({}),
	mascot: MascotProfileStateSchema.prefault({}),
	achievements: AchievementProgressSchema.prefault({}),
	history: zod.z.array(ProfileHistoryEntrySchema).max(300).prefault([]),
	formattingChecklist: FormattingChecklistSchema.prefault({})
});
var ProfileSummarySchema = zod.z.object({
	id: UuidSchema,
	name: createUserTextSchema(60),
	ownerProvider: zod.z.enum(["discord", "local"]),
	optimizationProfileId: OptimizationProfileIdSchema,
	themePresetId: ThemePresetIdSchema.optional(),
	updatedAt: IsoDateTimeSchema,
	lastUsedAt: IsoDateTimeSchema.nullable().prefault(null),
	active: zod.z.boolean().prefault(false),
	locked: zod.z.boolean().prefault(false)
}).strict();
var EncryptedProfileSchema = zod.z.object({
	format: zod.z.literal("postformat-profile"),
	version: zod.z.literal(1),
	profileId: UuidSchema,
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	keyProtection: KeyProtectionSchema,
	payload: AesGcmPayloadSchema
}).strict();
var ProfileExportEnvelopeSchema = zod.z.object({
	format: zod.z.literal("postformat-profile-export"),
	version: zod.z.literal(1),
	exportedAt: IsoDateTimeSchema,
	appVersion: SemverSchema,
	encryptedProfile: EncryptedProfileSchema
}).strict().superRefine((value, context) => {
	if (value.encryptedProfile.keyProtection.mode !== "passphrase") context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Exportação de perfil exige proteção por frase-senha",
		path: [
			"encryptedProfile",
			"keyProtection",
			"mode"
		]
	});
});
zod.z.object({
	filePath: WindowsAbsolutePathSchema,
	exportedAt: IsoDateTimeSchema,
	sizeBytes: zod.z.number().nonnegative(),
	encrypted: zod.z.literal(true).prefault(true)
}).strict();
var ProfileImportPreviewSchema = zod.z.object({
	previewId: UuidSchema,
	sourceFileName: zod.z.string().min(1).max(260),
	profileId: UuidSchema,
	name: createUserTextSchema(60),
	ownerProvider: zod.z.enum(["discord", "local"]),
	updatedAt: IsoDateTimeSchema,
	themePresetId: ThemePresetIdSchema,
	optimizationProfileId: OptimizationProfileIdSchema,
	appliedTweaksCount: zod.z.number().int().nonnegative(),
	programsCount: zod.z.number().int().nonnegative(),
	gameProfilesCount: zod.z.number().int().nonnegative(),
	automationRulesCount: zod.z.number().int().nonnegative(),
	warnings: zod.z.array(I18nKeySchema).max(30).prefault([])
}).strict();
var ProfileImportInspectRequestSchema = zod.z.object({ passphrase: PassphraseSchema }).strict();
var ProfileImportApplyRequestSchema = zod.z.object({
	previewId: UuidSchema,
	importAsNew: zod.z.boolean().prefault(true),
	confirmed: zod.z.literal(true)
}).strict();
var ProfileCreateRequestSchema = zod.z.object({
	name: createUserTextSchema(60).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	description: createUserTextSchema(200).optional(),
	appearance: AppearanceSettingsSchema.optional()
}).strict();
var ProfileSecurityStateSchema = zod.z.object({
	locked: zod.z.boolean(),
	pinEnabled: zod.z.boolean(),
	autoLockMinutes: zod.z.number().int().min(1).max(120),
	lastUnlockedAt: IsoDateTimeSchema.nullable()
}).strict();
var AppLockSettingsSchema = zod.z.object({
	pinEnabled: zod.z.boolean().prefault(false),
	autoLockMinutes: zod.z.number().int().min(1).max(120).prefault(10)
}).strict();
var ProfileUnlockRequestSchema = zod.z.object({ secret: AppSecretSchema }).strict();
var ProfileLockSetupRequestSchema = zod.z.object({
	secret: AppSecretSchema,
	settings: AppLockSettingsSchema.prefault({})
}).strict();
var ProfileChangeSecretRequestSchema = zod.z.object({
	currentSecret: AppSecretSchema,
	nextSecret: AppSecretSchema
}).strict();
var ProfileDeleteRequestSchema = zod.z.object({
	profileId: UuidSchema,
	confirmationName: zod.z.string().min(1).max(60),
	confirmed: zod.z.literal(true)
}).strict();
var ProfileExportRequestSchema = zod.z.object({
	profileId: UuidSchema,
	passphrase: PassphraseSchema
}).strict();
