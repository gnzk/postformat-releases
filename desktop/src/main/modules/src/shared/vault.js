// src/shared/vault.ts
/**
* COFRE PESSOAL CRIPTOGRAFADO
* -----------------------------------------------------------------------------
* Armazenamento exclusivamente local. Nenhum item do cofre entra em logs,
* relatórios, telemetria, perfil exportado ou sincronização em nuvem.
* Sem a senha/PIN não há recuperação.
*/
var VaultEntryTypeSchema = zod.z.enum([
	"note",
	"license",
	"account",
	"recovery-code"
]);
var VaultNoteContentSchema = zod.z.object({
	type: zod.z.literal("note"),
	title: createUserTextSchema(120).refine((value) => value.trim().length > 0, "Título obrigatório"),
	body: createUserTextSchema(2e4)
}).strict();
var VaultLicenseContentSchema = zod.z.object({
	type: zod.z.literal("license"),
	productName: createUserTextSchema(160).refine((value) => value.trim().length > 0, "Produto obrigatório"),
	licenseKey: zod.z.string().min(1).max(500).refine((value) => !/[\u0000-\u001F\u007F]/.test(value), "Chave inválida"),
	note: createUserTextSchema(2e3).optional()
}).strict();
var VaultAccountContentSchema = zod.z.object({
	type: zod.z.literal("account"),
	service: createUserTextSchema(120).refine((value) => value.trim().length > 0, "Serviço obrigatório"),
	username: createUserTextSchema(200),
	email: zod.z.string().email().max(254).optional(),
	recoveryUrl: HttpsUrlSchema.optional(),
	note: createUserTextSchema(4e3).optional()
}).strict();
var VaultRecoveryCodeContentSchema = zod.z.object({
	type: zod.z.literal("recovery-code"),
	service: createUserTextSchema(120).refine((value) => value.trim().length > 0, "Serviço obrigatório"),
	codes: zod.z.array(zod.z.string().min(1).max(500)).min(1).max(50),
	note: createUserTextSchema(2e3).optional()
}).strict();
var VaultEntryContentSchema = zod.z.discriminatedUnion("type", [
	VaultNoteContentSchema,
	VaultLicenseContentSchema,
	VaultAccountContentSchema,
	VaultRecoveryCodeContentSchema
]);
var VaultEntrySchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	content: VaultEntryContentSchema,
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema
}).strict();
zod.z.object({
	id: UuidSchema,
	type: VaultEntryTypeSchema,
	title: zod.z.string().max(160),
	updatedAt: IsoDateTimeSchema
}).strict();
var VaultSettingsSchema = zod.z.object({ autoLockMinutes: zod.z.number().int().min(1).max(120).prefault(10) }).strict();
var VaultStateSchema = zod.z.object({
	initialized: zod.z.boolean(),
	locked: zod.z.boolean(),
	entryCount: zod.z.number().int().nonnegative(),
	settings: VaultSettingsSchema
}).strict();
/** Arquivo local do cofre. O payload contém todos os itens em JSON cifrado. */
var VaultFileSchema = zod.z.object({
	format: zod.z.literal("postformat-vault"),
	version: zod.z.literal(1),
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	keyProtection: KeyProtectionSchema,
	payload: AesGcmPayloadSchema
}).strict();
var CreateVaultRequestSchema = zod.z.object({ secret: AppSecretSchema }).strict();
var UnlockVaultRequestSchema = zod.z.object({ secret: AppSecretSchema }).strict();
var SaveVaultEntryRequestSchema = zod.z.object({
	/** Ausente = criar. O main sempre gera o ID, nunca aceita um ID arbitrário. */
	id: UuidSchema.optional(),
	content: VaultEntryContentSchema
}).strict();
var DeleteVaultEntryRequestSchema = zod.z.object({
	id: UuidSchema,
	confirmed: zod.z.literal(true)
}).strict();
var ChangeVaultSecretRequestSchema = zod.z.object({
	currentSecret: AppSecretSchema,
	nextSecret: AppSecretSchema
}).strict();
