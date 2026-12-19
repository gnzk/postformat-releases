// src/shared/crypto.ts
/**
* CONTRATO CRIPTOGRÁFICO
* -----------------------------------------------------------------------------
* Estes schemas descrevem envelopes persistidos. A implementação usa apenas
* `node:crypto` no main:
* - AES-256-GCM para conteúdo;
* - scrypt para derivação de chave por frase/pin;
* - safeStorage para proteger a chave aleatória do perfil no Windows.
*
* A chave em claro, a frase e o PIN NUNCA entram em schemas de perfil, logs,
* telemetria ou nuvem.
*/
var BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;
function isBase64(value) {
	return value.length % 4 === 0 && BASE64_PATTERN.test(value);
}
var Base64Schema = zod.z.string().min(4).max(96e6).refine(isBase64, "Base64 inválido");
/** IV de 12 bytes. */
var IvBase64Schema = zod.z.string().length(16).regex(/^[A-Za-z0-9+/]{16}$/, "IV deve ter 12 bytes em Base64");
/** Tag GCM de 16 bytes. */
var AuthTagBase64Schema = zod.z.string().length(24).regex(/^[A-Za-z0-9+/]{22}==$/, "Auth tag deve ter 16 bytes em Base64");
var SaltBase64Schema = zod.z.string().min(16).max(128).refine(isBase64, "Salt Base64 inválido");
var AesGcmPayloadSchema = zod.z.object({
	algorithm: zod.z.literal("aes-256-gcm"),
	iv: IvBase64Schema,
	authTag: AuthTagBase64Schema,
	ciphertext: Base64Schema,
	/** Dados autenticados adicionais (não secretos), ex.: postformat:profile:v1:id. */
	aad: zod.z.string().max(512).optional()
}).strict();
/**
* scrypt com limites de memória. 128 * N * r bytes precisa caber em 256 MiB,
* evitando que um envelope adulterado force consumo excessivo de memória.
*/
var ScryptKdfSchema = zod.z.object({
	algorithm: zod.z.literal("scrypt"),
	salt: SaltBase64Schema,
	costN: zod.z.number().int().min(16384).max(262144).refine((value) => (value & value - 1) === 0, "N deve ser potência de 2"),
	blockSizeR: zod.z.number().int().min(8).max(16),
	parallelizationP: zod.z.number().int().min(1).max(4),
	keyLength: zod.z.literal(32)
}).strict().superRefine((value, context) => {
	if (128 * value.costN * value.blockSizeR > 268435456) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Parâmetros scrypt excedem o limite de memória"
	});
});
var KeyProtectionSchema = zod.z.discriminatedUnion("mode", [zod.z.object({
	mode: zod.z.literal("os-key"),
	/** Referência à entrada de chave protegida por safeStorage. */
	keyId: StableIdSchema
}).strict(), zod.z.object({
	mode: zod.z.literal("passphrase"),
	kdf: ScryptKdfSchema,
	/** Chave de dados aleatória envolvida pela chave derivada. */
	wrappedKey: AesGcmPayloadSchema
}).strict()]);
/** Envelope genérico de conteúdo cifrado com chave derivada de frase. */
var PassphraseEncryptedEnvelopeSchema = zod.z.object({
	format: zod.z.literal("postformat-passphrase-envelope"),
	version: zod.z.literal(1),
	kdf: ScryptKdfSchema,
	payload: AesGcmPayloadSchema,
	createdAt: IsoDateTimeSchema
}).strict();
var Sha256HexSchema = zod.z.string().regex(/^[a-f0-9]{64}$/);
zod.z.object({
	format: zod.z.literal("postformat-protected-blob"),
	version: zod.z.literal(1),
	appVersion: SemverSchema,
	createdAt: IsoDateTimeSchema,
	keyProtection: KeyProtectionSchema,
	payload: AesGcmPayloadSchema
}).strict();
var ThemeColorRoleSchema = zod.z.enum([
	"primary",
	"secondary",
	"accent",
	"background",
	"surface",
	"surfaceElevated",
	"text",
	"textMuted",
	"border",
	"success",
	"warning",
	"danger",
	"info",
	"focusRing"
]);
/** Todos os tokens são obrigatórios; componentes nunca usam cor fixa. */
var ThemeTokensSchema = zod.z.object({
	primary: HexColorSchema,
	secondary: HexColorSchema,
	accent: HexColorSchema,
	background: HexColorSchema,
	surface: HexColorSchema,
	surfaceElevated: HexColorSchema,
	text: HexColorSchema,
	textMuted: HexColorSchema,
	border: HexColorSchema,
	success: HexColorSchema,
	warning: HexColorSchema,
	danger: HexColorSchema,
	info: HexColorSchema,
	focusRing: HexColorSchema
}).strict();
var ThemeModeSchema = zod.z.enum(["dark", "light"]);
var FontFamilyIdSchema = zod.z.enum([
	"inter",
	"outfit",
	"poppins",
	"jetbrains-mono",
	"space-grotesk",
	"segoe-ui-variable",
	"system"
]);
var ThemePresetIdSchema = zod.z.enum([
	"neon-purple",
	"cyan-cyber",
	"gamer-red",
	"matrix-green",
	"synthwave-pink",
	"ocean-blue",
	"premium-gold",
	"graphite-minimal",
	"clean-white",
	"dracula",
	"nord",
	"amoled-black",
	"halloween",
	"christmas",
	"custom"
]);
var DEFAULT_THEME_PRESET_ID = "neon-purple";
var ThemeDefinitionSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: StableIdSchema,
	name: LocalizedTextSchema,
	description: LocalizedTextSchema.optional(),
	mode: ThemeModeSchema,
	tokens: ThemeTokensSchema,
	builtIn: zod.z.boolean().prefault(false),
	author: zod.z.string().trim().max(60).optional(),
	createdAt: IsoDateTimeSchema.optional()
}).strict();
/**
* Um .pftheme jamais pode conter CSS, HTML, JavaScript, URLs ou caminhos.
* `.strict()` em todos os níveis rejeita qualquer campo desconhecido.
*/
var PortableThemeSchema = zod.z.object({
	format: zod.z.literal("postformat-theme"),
	schemaVersion: zod.z.literal(1),
	name: zod.z.string().trim().min(1).max(60),
	mode: ThemeModeSchema,
	tokens: ThemeTokensSchema,
	typography: zod.z.object({
		fontFamily: FontFamilyIdSchema.optional(),
		headingFontFamily: FontFamilyIdSchema.optional()
	}).strict().prefault({}),
	shape: zod.z.object({
		cornerRadius: zod.z.number().int().min(0).max(32).optional(),
		borderWidth: zod.z.number().int().min(0).max(4).optional(),
		neonIntensity: zod.z.number().min(0).max(1).optional()
	}).strict().prefault({}),
	flags: zod.z.object({
		glass: zod.z.boolean().optional(),
		grain: zod.z.boolean().optional(),
		reducedMotion: zod.z.boolean().optional()
	}).strict().prefault({})
}).strict();
var ThemeContrastIssueSchema = zod.z.object({
	foreground: ThemeColorRoleSchema,
	background: ThemeColorRoleSchema,
	ratio: zod.z.number().nonnegative(),
	required: zod.z.number().positive()
}).strict();
zod.z.object({
	theme: PortableThemeSchema,
	sourceFileName: zod.z.string().max(260),
	contrastIssues: zod.z.array(ThemeContrastIssueSchema)
}).strict();
