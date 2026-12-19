// src/shared/auth.ts
/**
* CONTA, SINCRONIZAÇÃO E COMPARTILHAMENTO
* -----------------------------------------------------------------------------
* - O renderer recebe APENAS dados seguros do usuário. Tokens de acesso,
*   refresh tokens e a service_role key nunca atravessam o IPC.
* - O conteúdo enviado à nuvem é cifrado no app (E2EE opcional/recomendado).
* - Compartilhar é uma ação explícita de uma cópia sanitizada e expira.
*/
var AccountModeSchema = zod.z.enum([
	"discord",
	"local",
	"guest"
]);
var AuthProviderSchema = zod.z.enum(["discord", "local"]);
var AuthUserSchema = zod.z.object({
	id: zod.z.string().min(1).max(128),
	provider: AuthProviderSchema,
	displayName: zod.z.string().min(1).max(120),
	avatarUrl: HttpsUrlSchema.optional()
}).strict();
/** Sem access token / refresh token: estes ficam no main via safeStorage. */
var AuthSessionSchema = zod.z.object({
	mode: AccountModeSchema,
	user: AuthUserSchema.nullable().prefault(null),
	issuedAt: IsoDateTimeSchema,
	expiresAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
zod.z.object({
	flowId: UuidSchema,
	startedAt: IsoDateTimeSchema,
	expiresAt: IsoDateTimeSchema
}).strict();
var LocalLoginRequestSchema = zod.z.object({ displayName: createUserTextSchema(60).refine((value) => value.trim().length > 0, "Nome obrigatório") }).strict();
zod.z.object({
	discordAvailable: zod.z.boolean(),
	cloudAvailable: zod.z.boolean(),
	messageKey: I18nKeySchema.optional()
}).strict();
zod.z.object({
	enabled: zod.z.boolean().prefault(false),
	/** Recomendado: cifra no app antes de enviar. */
	e2eeEnabled: zod.z.boolean().prefault(true),
	lastSyncedAt: IsoDateTimeSchema.nullable().prefault(null),
	lastKnownRemoteVersion: zod.z.string().max(80).nullable().prefault(null)
}).strict();
var CloudConfigurationSchema = zod.z.object({
	enabled: zod.z.boolean(),
	e2eeEnabled: zod.z.boolean()
}).strict();
var CloudConflictResolutionSchema = zod.z.enum([
	"use-local",
	"use-remote",
	"keep-both"
]);
var CloudConflictSchema = zod.z.object({
	id: UuidSchema,
	profileId: UuidSchema,
	localUpdatedAt: IsoDateTimeSchema,
	remoteUpdatedAt: IsoDateTimeSchema,
	externalDeviceLabel: zod.z.string().max(60).nullable().prefault(null)
}).strict();
var CloudSyncStatusSchema = zod.z.object({
	configured: zod.z.boolean(),
	enabled: zod.z.boolean(),
	e2eeEnabled: zod.z.boolean(),
	lastSyncedAt: IsoDateTimeSchema.nullable(),
	pendingChanges: zod.z.boolean(),
	conflict: CloudConflictSchema.nullable().prefault(null)
}).strict();
var CloudSyncResultSchema = zod.z.object({
	syncedAt: IsoDateTimeSchema.nullable(),
	status: zod.z.enum([
		"succeeded",
		"conflict",
		"not-configured",
		"failed"
	]),
	conflict: CloudConflictSchema.nullable().prefault(null),
	messageKey: I18nKeySchema
}).strict();
var CloudSyncRequestSchema = zod.z.object({
	profileId: UuidSchema,
	/** Transitória; nunca persistida. Usada apenas para derivar a chave E2EE. */
	e2eePassphrase: PassphraseSchema.optional()
}).strict();
var ResolveCloudConflictRequestSchema = zod.z.object({
	conflictId: UuidSchema,
	resolution: CloudConflictResolutionSchema
}).strict();
/** Somente JSON cifrado sobe; o servidor não consegue ler o perfil. */
var CloudProfileEnvelopeSchema = zod.z.object({
	format: zod.z.literal("postformat-cloud-profile"),
	version: zod.z.literal(1),
	profileId: UuidSchema,
	appVersion: SemverSchema,
	updatedAt: IsoDateTimeSchema,
	kdf: ScryptKdfSchema,
	payload: AesGcmPayloadSchema
}).strict();
var ShareOptionsSchema = zod.z.object({
	expiresInDays: zod.z.number().int().min(1).max(30).prefault(7),
	alias: createUserTextSchema(40).optional(),
	includeAppearance: zod.z.boolean().prefault(true),
	includeAchievements: zod.z.boolean().prefault(true)
}).strict();
var SanitizedSharedAppearanceSchema = zod.z.object({
	themePresetId: ThemePresetIdSchema,
	themeMode: ThemeModeSchema,
	customTokens: ThemeTokensSchema.nullable().prefault(null),
	fontFamily: FontFamilyIdSchema,
	headingFontFamily: FontFamilyIdSchema,
	cornerRadius: zod.z.number().int().min(0).max(32),
	neonIntensity: zod.z.number().min(0).max(1),
	backgroundKind: zod.z.enum([
		"solid",
		"gradient",
		"image",
		"windows-wallpaper",
		"animated"
	]),
	animatedEffect: zod.z.enum([
		"particles",
		"aurora",
		"neon-grid",
		"waves",
		"stars",
		"digital-rain",
		"none"
	]),
	animationIntensity: zod.z.enum([
		"off",
		"reduced",
		"normal",
		"exaggerated"
	])
}).strict();
zod.z.object({
	format: zod.z.literal("postformat-share-copy"),
	version: zod.z.literal(1),
	createdAt: IsoDateTimeSchema,
	expiresAt: IsoDateTimeSchema,
	alias: createUserTextSchema(40).nullable().prefault(null),
	appearance: SanitizedSharedAppearanceSchema.optional(),
	achievementIds: zod.z.array(StableIdSchema).max(200).prefault([]),
	mascotColor: zod.z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
	mascotAccessories: zod.z.array(MascotAccessoryIdSchema).max(3).prefault([]),
	optimizationProfileId: OptimizationProfileIdSchema.optional()
}).strict();
zod.z.object({
	id: UuidSchema,
	code: zod.z.string().min(8).max(200),
	url: HttpsUrlSchema,
	createdAt: IsoDateTimeSchema,
	expiresAt: IsoDateTimeSchema,
	revokedAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
var CreateShareRequestSchema = zod.z.object({
	profileId: UuidSchema,
	options: ShareOptionsSchema.prefault({})
}).strict();
var DataExportRequestSchema = zod.z.object({
	encrypt: zod.z.boolean().prefault(true),
	passphrase: PassphraseSchema.optional()
}).strict().superRefine((value, context) => {
	if (value.encrypt && !value.passphrase) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Frase-senha é obrigatória para exportação criptografada"
	});
});
var DataExportResultSchema = zod.z.object({
	filePath: WindowsAbsolutePathSchema,
	exportedAt: IsoDateTimeSchema,
	format: zod.z.literal("json"),
	encrypted: zod.z.boolean()
}).strict();
var DeleteAccountRequestSchema = zod.z.object({
	deleteLocalData: zod.z.boolean().prefault(true),
	deleteCloudData: zod.z.boolean().prefault(true),
	confirmed: zod.z.literal(true)
}).strict().superRefine((value, context) => {
	if (!value.deleteLocalData && !value.deleteCloudData) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Selecione ao menos um escopo para apagar"
	});
});
var DeleteAccountResultSchema = zod.z.object({
	localDeleted: zod.z.boolean(),
	cloudDeleted: zod.z.boolean(),
	completedAt: IsoDateTimeSchema
}).strict();
