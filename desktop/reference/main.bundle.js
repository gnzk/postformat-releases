// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let node_fs_promises = require("node:fs/promises");
let node_path = require("node:path");
node_path = __toESM(node_path);
let electron = require("electron");
let node_crypto = require("node:crypto");
let zod = require("zod");
let node_os = require("node:os");
node_os = __toESM(node_os);
let node_fs = require("node:fs");
let node_child_process = require("node:child_process");
let node_net = require("node:net");
node_net = __toESM(node_net);
let node_url = require("node:url");
let electron_store = require("electron-store");
electron_store = __toESM(electron_store);
var brand = {
	name: "PostFormat",
	shortName: "PostFormat",
	legalName: "PostFormat",
	appId: "com.postformat.desktop",
	protocol: "postformat",
	defaultLocale: "pt-BR",
	supportedLocales: ["pt-BR", "en"],
	slogan: {
		"pt-BR": "Seu PC, do seu jeito.",
		en: "Your PC, your way."
	},
	description: {
		"pt-BR": "Prepare, restaure e otimize seu Windows com segurança. Cada ajuste é explicado, reversível e feito para durar.",
		en: "Prepare, restore and optimize Windows safely. Every tweak is explained, reversible and built to last."
	},
	logo: {
		markSvgPath: "assets/branding/logo.svg",
		wordmark: "PostFormat"
	},
	/**
	* Paleta de bootstrap usada antes do ThemeProvider carregar o perfil.
	* A aparência real vem de AppearanceSettings + design tokens.
	*/
	colors: {
		primary: "#8B5CF6",
		secondary: "#22D3EE",
		accent: "#F472B6",
		background: "#0B0A12",
		surface: "#14121F",
		text: "#F5F3FF",
		muted: "#A8A3C0",
		success: "#34D399",
		warning: "#FBBF24",
		danger: "#FB7185"
	},
	links: {
		website: "https://postformat-site.vercel.app",
		github: "https://github.com/gnzk/postformat",
		releases: "https://github.com/gnzk/postformat/releases",
		issues: "https://github.com/gnzk/postformat/issues",
		discord: "",
		terms: "",
		privacy: "",
		windows11Download: "https://www.microsoft.com/software-download/windows11",
		windows10Download: "https://www.microsoft.com/software-download/windows10"
	},
	update: {
		enabled: true,
		provider: "github",
		owner: "SEU_USUARIO_GITHUB",
		repo: "postformat",
		channel: "latest",
		requireSignedUpdates: true
	},
	catalog: {
		url: "https://raw.githubusercontent.com/SEU_USUARIO_GITHUB/postformat-catalogs/main/catalog.json",
		publicKeys: [{
			keyId: "postformat-catalog-2026-10",
			publicKeyBase64: "MCowBQYDK2VwAyEA4Uczcj2n1NRhxxqo/Z6i6W2QgszZf1YEEqPuQ038r/8=",
			validFrom: "2026-10-29T16:36:26.640Z",
			validUntil: null
		}],
		maxAgeHours: 24,
		maxBytes: 8388608,
		/** Versões menores que a última confiável são rejeitadas (anti-rollback). */
		enforceAntiRollback: true
	},
	supabase: {
		enabled: true,
		url: "https://flbbhlmowrcnagsgazcs.supabase.co",
		anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsYmJobG1vd3JjbmFnc2dhemNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyMjg3MDcsImV4cCI6MjEwODgwNDcwN30.VnjIM8NDm_X3-JSvOxSnCtD2l_SkS7-5HpZaH6G13iM"
	},
	features: {
		discordLogin: true,
		cloudSync: true,
		anonymousTelemetry: false,
		mascot: true,
		gameBooster: true,
		miniOverlay: true
	},
	legal: {
		termsVersion: "2026-10-30",
		privacyVersion: "2026-10-30"
	},
	security: {
		/** Expiração do helper elevado sem uso. */
		helperInactivityMs: 12e4,
		/** Limite de cada JSON de perfil/cloud. */
		maxProfileBytes: 8388608,
		maxCloudPayloadBytes: 4194304,
		maxVaultBytes: 8388608,
		/** Links abertos pelo app são somente HTTPS e passam por allowlist. */
		externalLinkPolicy: "https-only-allowlist",
		/** PIN opcional do app. */
		pinMinLength: 4,
		pinMaxLength: 12,
		defaultAutoLockMinutes: 10
	},
	mascot: {
		defaultName: "Faísca",
		defaultColor: "#8B5CF6",
		concept: "Faísca: um pequeno espírito de energia original, feito de luz e circuitos, que acompanha o usuário sem infantilizar a experiência."
	},
	home: {
		dashboardWidgetColumns: 12,
		/** Máximo de alterações de aparência guardadas para "desfazer". */
		appearanceHistoryLimit: 20
	}
};
// src/shared/csp.ts
function buildContentSecurityPolicy(options) {
	const connectOrigins = /* @__PURE__ */ new Set(["'self'"]);
	for (const candidate of options.connectOrigins ?? []) try {
		const url = new URL(candidate);
		if (url.protocol === "https:") connectOrigins.add(url.origin);
	} catch {}
	if (options.dev) {
		connectOrigins.add("http://localhost:*");
		connectOrigins.add("http://127.0.0.1:*");
		connectOrigins.add("ws://localhost:*");
		connectOrigins.add("ws://127.0.0.1:*");
	}
	return [
		"default-src 'self'",
		`script-src ${options.dev ? "'self' 'unsafe-inline'" : "'self'"}`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data: blob:",
		"font-src 'self' data:",
		`connect-src ${[...connectOrigins].join(" ")}`,
		"media-src 'none'",
		"object-src 'none'",
		"frame-src 'none'",
		"worker-src 'self' blob:",
		"manifest-src 'self'",
		"base-uri 'none'",
		"form-action 'none'",
		"frame-ancestors 'none'"
	].join("; ");
}
// src/shared/primitives.ts
var LocaleSchema = zod.z.enum(["pt-BR", "en"]);
/** Textos vindos do catálogo assinado. O pt-BR é obrigatório. */
var LocalizedTextSchema = zod.z.object({
	"pt-BR": zod.z.string().trim().min(1).max(4e3),
	en: zod.z.string().trim().min(1).max(4e3).optional()
});
/** IDs estáveis e legíveis (sem UUIDs opacos para itens de catálogo). */
var StableIdSchema = zod.z.string().min(2).max(120).regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/, "ID estável inválido");
var UuidSchema = zod.z.string().uuid();
var SemverSchema = zod.z.string().max(64).regex(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/, "Versão semver inválida");
var IsoDateTimeSchema = zod.z.string().max(40).datetime({
	offset: true,
	message: "Data/hora ISO-8601 inválida"
});
var I18nKeySchema = zod.z.string().min(3).max(180).regex(/^[a-z0-9][a-z0-9._-]*$/i, "Chave i18n inválida");
var HexColorSchema = zod.z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Cor hexadecimal inválida (#RRGGBB)");
/** GUID canônico (sem chaves). Normalize valores do Windows antes de persistir. */
var GuidSchema = zod.z.string().uuid();
var Ipv4Schema = zod.z.ipv4();
var Ipv6Schema = zod.z.ipv6();
var IpAddressSchema = zod.z.union([Ipv4Schema, Ipv6Schema]);
/**
* Texto digitado pelo usuário (nome, título, frase). Não é HTML e será sempre
* renderizado como texto; rejeitamos apenas caracteres de controle.
*/
function createUserTextSchema(maxLength) {
	return zod.z.string().max(maxLength).refine((value) => !/[\u0000-\u001F\u007F]/.test(value), "Texto contém caracteres inválidos");
}
/** URL externa somente HTTPS. Nunca será carregada diretamente no renderer. */
var HttpsUrlSchema = zod.z.string().max(2048).url().refine((value) => {
	try {
		return new URL(value).protocol === "https:";
	} catch {
		return false;
	}
}, "Somente URLs HTTPS são permitidas");
function isWindowsAbsolutePath(value) {
	if (value.includes("\0")) return false;
	const normalized = value.replace(/\//g, "\\");
	if (!/^(?:[A-Za-z]:\\|\\\\[^\\]+\\[^\\]+)/.test(normalized)) return false;
	if (/[\u0000-\u001F<>:"|?*]/.test(normalized.slice(2))) return false;
	return normalized.split("\\").every((segment) => segment !== ".." && segment !== ".");
}
/** Caminho absoluto do Windows; a validação final de escopo é feita no main. */
var WindowsAbsolutePathSchema = zod.z.string().min(3).max(4096).refine(isWindowsAbsolutePath, "Caminho absoluto do Windows inválido");
zod.z.string().min(1).max(4096).refine((value) => {
	if (/[\u0000-\u001F<>:"|?*]/.test(value)) return false;
	if (/^(?:[A-Za-z]:|\\|\/)/.test(value)) return false;
	return !value.split(/[\\/]/).some((segment) => segment === ".." || segment === ".");
}, "Caminho relativo inválido");
var ProcessNameSchema = zod.z.string().min(1).max(160).regex(/^[A-Za-z0-9 _.-]+$/, "Nome de processo inválido");
/** Selo de risco. A UI traduz: seguro | moderado | avançado. */
var RiskLevelSchema = zod.z.enum([
	"safe",
	"moderate",
	"advanced"
]);
/** Selo de efeito honesto. A UI traduz: alto | pequeno | duvidoso. */
var EffectLevelSchema = zod.z.enum([
	"high",
	"small",
	"questionable"
]);
var WindowsVersionSchema = zod.z.enum(["10", "11"]);
var WindowsEditionSchema = zod.z.enum([
	"home",
	"pro",
	"education",
	"enterprise",
	"iot",
	"unknown"
]);
var DeviceTypeSchema = zod.z.enum(["desktop", "laptop"]);
var DiskKindSchema = zod.z.enum([
	"ssd",
	"nvme",
	"hdd",
	"unknown"
]);
var GpuVendorSchema = zod.z.enum([
	"nvidia",
	"amd",
	"intel",
	"other",
	"unknown"
]);
var PowerSourceSchema = zod.z.enum(["ac", "battery"]);
var PowerSchemeAliasSchema = zod.z.enum([
	"balanced",
	"high-performance",
	"power-saver",
	"ultimate-performance"
]);
var OptimizationProfileIdSchema = zod.z.enum([
	"gamer",
	"work",
	"laptop",
	"balanced",
	"maximum"
]);
zod.z.enum([
	"info",
	"success",
	"warning",
	"danger"
]);
var OperationModeSchema = zod.z.enum(["real", "simulation"]);
var AppErrorCodeSchema = zod.z.enum([
	"VALIDATION",
	"BLOCKED",
	"UNSUPPORTED",
	"PERMISSION_DENIED",
	"UAC_CANCELLED",
	"HELPER_UNAVAILABLE",
	"HELPER_REJECTED",
	"NOT_FOUND",
	"CONFLICT",
	"CANCELLED",
	"TIMEOUT",
	"IO",
	"NETWORK",
	"WINGET",
	"CATALOG_SIGNATURE",
	"CATALOG_ROLLBACK",
	"PROFILE_LOCKED",
	"PROFILE_INVALID",
	"SECRET_INVALID",
	"RATE_LIMITED",
	"RESTORE_POINT_FAILED",
	"SNAPSHOT_FAILED",
	"ROLLBACK_FAILED",
	"INTERNAL"
]);
/**
* Erro atravessa IPC. `messageKey` é traduzido no renderer. `technicalDetails`
* nunca pode conter caminhos pessoais, nomes de usuário, tokens ou senhas.
*/
var AppErrorSchema = zod.z.object({
	code: AppErrorCodeSchema,
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(500),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({}),
	technicalDetails: zod.z.string().max(4e3).optional(),
	retryable: zod.z.boolean().prefault(false)
}).strict();
function createAppError(input) {
	return AppErrorSchema.parse(input);
}
/** Exceção interna do main/helper; nunca atravessa IPC como classe. */
var AppErrorException = class extends Error {
	appError;
	constructor(appError) {
		super(appError.messageKey);
		this.name = "AppErrorException";
		this.appError = appError;
	}
};
function isAppError(value) {
	return AppErrorSchema.safeParse(value).success;
}
/**
* Converte exceções internas em AppError sanitizado. Mensagens/stack de erros
* desconhecidos não saem daqui para evitar vazamento de caminhos e dados.
*/
function toAppError(cause, fallbackKey = "errors.internal") {
	if (cause instanceof AppErrorException) return cause.appError;
	if (isAppError(cause)) return cause;
	return createAppError({
		code: "INTERNAL",
		messageKey: fallbackKey,
		retryable: false
	});
}
var JobKindSchema = zod.z.enum([
	"backup",
	"restore",
	"winget-install",
	"winget-upgrade",
	"latency-test",
	"integrity-scan",
	"storage-cleanup",
	"duplicate-scan",
	"uninstall",
	"app-update",
	"catalog-refresh",
	"profile-sync",
	"maintenance",
	"game-boost"
]);
var JobStatusSchema = zod.z.enum([
	"queued",
	"running",
	"succeeded",
	"failed",
	"cancelled",
	"partial"
]);
var JobIdSchema = zod.z.string().uuid();
zod.z.object({ jobId: JobIdSchema }).strict();
zod.z.object({
	jobId: JobIdSchema,
	kind: JobKindSchema,
	status: JobStatusSchema,
	percent: zod.z.number().min(0).max(100),
	messageKey: I18nKeySchema,
	processed: zod.z.number().int().nonnegative().optional(),
	total: zod.z.number().int().nonnegative().optional(),
	currentItemLabel: zod.z.string().max(300).optional(),
	etaSeconds: zod.z.number().nonnegative().optional(),
	startedAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema,
	error: AppErrorSchema.optional()
}).strict();
var PassphraseSchema = zod.z.string().min(8).max(256);
var AppSecretSchema = zod.z.discriminatedUnion("type", [zod.z.object({
	type: zod.z.literal("pin"),
	value: zod.z.string().regex(/^\d{4,12}$/)
}).strict(), zod.z.object({
	type: zod.z.literal("passphrase"),
	value: PassphraseSchema
}).strict()]);
var JsonValueSchema = zod.z.lazy(() => zod.z.union([
	zod.z.string(),
	zod.z.number().finite(),
	zod.z.boolean(),
	zod.z.null(),
	zod.z.array(JsonValueSchema),
	zod.z.record(zod.z.string(), JsonValueSchema)
]));
zod.z.record(zod.z.string(), JsonValueSchema);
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
// src/main/security/crypto.ts
function scryptAsync(password, salt, keyLength, options) {
	return new Promise((resolve, reject) => {
		(0, node_crypto.scrypt)(password, salt, keyLength, options, (error, derivedKey) => {
			if (error) reject(error);
			else resolve(derivedKey);
		});
	});
}
var IV_BYTES = 12;
var AUTH_TAG_BYTES = 16;
var DATA_KEY_BYTES = 32;
var SALT_BYTES = 16;
var DEFAULT_SCRYPT_PARAMS = Object.freeze({
	costN: 16384,
	blockSizeR: 8,
	parallelizationP: 1
});
function cryptoError(messageKey) {
	return new AppErrorException(createAppError({
		code: "PERMISSION_DENIED",
		messageKey,
		retryable: false
	}));
}
function createDataKey() {
	return (0, node_crypto.randomBytes)(DATA_KEY_BYTES);
}
function createKdf(salt = (0, node_crypto.randomBytes)(SALT_BYTES)) {
	return ScryptKdfSchema.parse({
		algorithm: "scrypt",
		salt: salt.toString("base64"),
		costN: DEFAULT_SCRYPT_PARAMS.costN,
		blockSizeR: DEFAULT_SCRYPT_PARAMS.blockSizeR,
		parallelizationP: DEFAULT_SCRYPT_PARAMS.parallelizationP,
		keyLength: 32
	});
}
async function deriveKey(secret, kdf) {
	const parsed = ScryptKdfSchema.parse(kdf);
	const salt = Buffer.from(parsed.salt, "base64");
	const maxmem = Math.max(33554432, 128 * parsed.costN * parsed.blockSizeR * 2);
	try {
		return await scryptAsync(secret, salt, parsed.keyLength, {
			N: parsed.costN,
			r: parsed.blockSizeR,
			p: parsed.parallelizationP,
			maxmem
		});
	} catch {
		throw cryptoError("errors.crypto.kdfFailed");
	}
}
function encryptAesGcm(key, plaintext, aad) {
	if (key.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	const iv = (0, node_crypto.randomBytes)(IV_BYTES);
	const cipher = (0, node_crypto.createCipheriv)("aes-256-gcm", key, iv, { authTagLength: AUTH_TAG_BYTES });
	if (aad) cipher.setAAD(Buffer.from(aad, "utf8"), { plaintextLength: Buffer.byteLength(plaintext) });
	const ciphertext = Buffer.concat([cipher.update(typeof plaintext === "string" ? Buffer.from(plaintext, "utf8") : plaintext), cipher.final()]);
	const authTag = cipher.getAuthTag();
	return AesGcmPayloadSchema.parse({
		algorithm: "aes-256-gcm",
		iv: iv.toString("base64"),
		authTag: authTag.toString("base64"),
		ciphertext: ciphertext.toString("base64"),
		...aad ? { aad } : {}
	});
}
function decryptAesGcm(key, payload) {
	if (key.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	const parsed = AesGcmPayloadSchema.parse(payload);
	try {
		const iv = Buffer.from(parsed.iv, "base64");
		const authTag = Buffer.from(parsed.authTag, "base64");
		if (iv.length !== IV_BYTES || authTag.length !== AUTH_TAG_BYTES) throw new Error("invalid envelope");
		const decipher = (0, node_crypto.createDecipheriv)("aes-256-gcm", key, iv, { authTagLength: AUTH_TAG_BYTES });
		if (parsed.aad) decipher.setAAD(Buffer.from(parsed.aad, "utf8"), { plaintextLength: Buffer.from(parsed.ciphertext, "base64").length });
		decipher.setAuthTag(authTag);
		return Buffer.concat([decipher.update(Buffer.from(parsed.ciphertext, "base64")), decipher.final()]);
	} catch {
		throw cryptoError("errors.crypto.decryptFailed");
	}
}
function wrapDataKey(kek, dataKey, aad) {
	if (dataKey.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	return encryptAesGcm(kek, dataKey, aad);
}
function unwrapDataKey(kek, wrapped) {
	const dataKey = decryptAesGcm(kek, wrapped);
	if (dataKey.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	return dataKey;
}
function sha256Hex(data) {
	return (0, node_crypto.createHash)("sha256").update(data).digest("hex");
}
// src/main/storage/jsonFile.ts
/** Escrita atômica de JSON pequeno; nunca deixa um arquivo meio escrito. */
async function writeJsonAtomic(filePath, value, directory) {
	await (0, node_fs_promises.mkdir)(directory, {
		recursive: true,
		mode: 448
	});
	const tempPath = node_path.default.join(directory, `.${node_path.default.basename(filePath)}.${process.pid}.${(0, node_crypto.randomBytes)(6).toString("hex")}.tmp`);
	try {
		await (0, node_fs_promises.writeFile)(tempPath, JSON.stringify(value, null, 2), {
			encoding: "utf8",
			mode: 384,
			flag: "wx"
		});
		await (0, node_fs_promises.rename)(tempPath, filePath);
	} catch (cause) {
		await (0, node_fs_promises.rm)(tempPath, { force: true }).catch(() => void 0);
		throw cause;
	}
}
async function readJsonFile(filePath, maxBytes) {
	try {
		const info = await (0, node_fs_promises.stat)(filePath);
		if (!info.isFile() || info.size > maxBytes) throw new Error("Arquivo JSON inválido ou acima do limite.");
		return JSON.parse(await (0, node_fs_promises.readFile)(filePath, "utf8"));
	} catch (cause) {
		if (cause instanceof SyntaxError) return null;
		if (cause.code === "ENOENT") return null;
		throw cause;
	}
}
function storageError$1(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: true
	}));
}
// src/main/auth/authService.ts
var DISCORD_SESSION_FILE = "discord-session.json";
var LOCAL_SESSION_FILE = "local-session.json";
var SESSION_MAX_BYTES = 65536;
var ProtectedSessionFileSchema = zod.z.object({
	format: zod.z.literal("postformat-auth-session"),
	version: zod.z.literal(1),
	protectedPayload: zod.z.string().min(16).max(64e3)
}).strict();
var DiscordSessionPayloadSchema = zod.z.object({
	accessToken: zod.z.string().min(1).max(4096),
	refreshToken: zod.z.string().min(1).max(4096),
	expiresAt: zod.z.string().datetime(),
	issuedAt: zod.z.string().datetime(),
	user: AuthUserSchema
}).strict();
var LocalSessionPayloadSchema = zod.z.object({
	userId: zod.z.string().min(3).max(128),
	displayName: zod.z.string().min(1).max(60),
	issuedAt: zod.z.string().datetime()
}).strict();
function authError$1(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "NETWORK"
	}));
}
function localUserId() {
	return `local-${(0, node_crypto.randomUUID)()}`;
}
var DefaultAuthService = class {
	directory;
	discordPath;
	localPath;
	options;
	clock;
	safeStorage;
	pending = null;
	guestSession = null;
	cachedDiscord;
	accountData = null;
	cloudData = null;
	refreshPromise = null;
	sessionEpoch = 0;
	sessionLock = Promise.resolve();
	constructor(options) {
		this.options = options;
		this.directory = node_path.default.join(options.userDataPath, "auth");
		this.discordPath = node_path.default.join(this.directory, DISCORD_SESSION_FILE);
		this.localPath = node_path.default.join(this.directory, LOCAL_SESSION_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.safeStorage = options.safeStorage;
	}
	setAccountDataPort(port) {
		this.accountData = port;
	}
	setCloudDataPort(port) {
		this.cloudData = port;
	}
	clearCloudSecrets() {
		try {
			this.cloudData?.clearSensitiveSession?.();
		} catch {}
	}
	async getConfiguration() {
		const discordAvailable = this.options.discordFeatureEnabled && this.options.portable !== true && this.options.supabaseEnabled && await this.options.gateway.isDiscordConfigured().catch(() => false);
		return {
			discordAvailable,
			cloudAvailable: discordAvailable && this.options.cloudFeatureEnabled && this.options.supabaseEnabled,
			messageKey: discordAvailable ? "auth.config.ready" : this.options.portable ? "auth.config.portableUnavailable" : "auth.config.discordUnavailable"
		};
	}
	async getSession() {
		if (this.guestSession) return this.guestSession;
		const discord = await this.readDiscordSession();
		if (discord) {
			const current = await this.refreshIfNeeded(discord);
			if (current) return this.sanitizeSession(current, "discord");
		}
		const local = await this.readLocalSession();
		if (!local) return null;
		return AuthSessionSchema.parse({
			mode: "local",
			user: {
				id: local.userId,
				provider: "local",
				displayName: local.displayName
			},
			issuedAt: local.issuedAt,
			expiresAt: null
		});
	}
	async startDiscordLogin() {
		if (!(await this.getConfiguration()).discordAvailable) throw authError$1("UNSUPPORTED", "errors.auth.discordUnavailable");
		if (this.pending) throw authError$1("VALIDATION", "errors.auth.flowAlreadyRunning");
		const started = await this.options.gateway.start(this.options.redirectUrl);
		const target = new URL(started.url);
		if (target.protocol !== "https:" || target.hostname !== new URL(this.options.supabaseUrl).hostname) {
			this.options.gateway.cancel();
			throw authError$1("PERMISSION_DENIED", "errors.auth.invalidAuthorizeUrl");
		}
		const flowId = (0, node_crypto.randomUUID)();
		this.pending = {
			flowId,
			expiresAt: this.clock.now().getTime() + 6e5
		};
		try {
			await this.options.openExternal(target.toString());
		} catch {
			this.pending = null;
			this.options.gateway.cancel();
			throw authError$1("PERMISSION_DENIED", "errors.auth.browserOpenFailed");
		}
		return {
			flowId,
			startedAt: this.clock.now().toISOString(),
			expiresAt: new Date(this.pending.expiresAt).toISOString()
		};
	}
	async cancelDiscordLogin(rawFlowId) {
		const flowId = UuidSchema.parse(rawFlowId);
		if (this.pending?.flowId === flowId) {
			this.pending = null;
			this.options.gateway.cancel();
		}
	}
	/** Chamado pelo main quando o protocolo postformat://auth/callback chega. */
	async handleCallback(callbackUrl) {
		if (!this.pending || this.clock.now().getTime() > this.pending.expiresAt) {
			this.pending = null;
			return null;
		}
		let url;
		try {
			url = new URL(callbackUrl);
		} catch {
			return null;
		}
		if (url.protocol !== "postformat:" || url.hostname !== "auth" || url.pathname !== "/callback") return null;
		let tokens;
		try {
			tokens = await this.options.gateway.complete(callbackUrl);
		} catch (cause) {
			this.pending = null;
			throw cause;
		}
		const payload = this.toPayload(tokens);
		this.pending = null;
		await this.withSessionLock(async () => {
			this.sessionEpoch += 1;
			this.clearCloudSecrets();
			this.guestSession = null;
			await this.writeDiscordSession(payload);
			await (0, node_fs_promises.rm)(this.localPath, { force: true }).catch(() => void 0);
			this.cachedDiscord = payload;
		});
		this.options.logger?.info("auth.discord_login_succeeded");
		return this.sanitizeSession(payload, "discord");
	}
	async continueLocal(rawRequest) {
		const request = LocalLoginRequestSchema.parse(rawRequest);
		return this.withSessionLock(async () => {
			const existing = await this.readLocalSession();
			const payload = LocalSessionPayloadSchema.parse({
				userId: existing?.userId ?? localUserId(),
				displayName: request.displayName.trim(),
				issuedAt: this.clock.now().toISOString()
			});
			this.sessionEpoch += 1;
			this.clearCloudSecrets();
			await this.writeProtected(this.localPath, payload);
			await (0, node_fs_promises.rm)(this.discordPath, { force: true }).catch(() => void 0);
			this.cachedDiscord = null;
			this.guestSession = null;
			this.pending = null;
			return AuthSessionSchema.parse({
				mode: "local",
				user: {
					id: payload.userId,
					provider: "local",
					displayName: payload.displayName
				},
				issuedAt: payload.issuedAt,
				expiresAt: null
			});
		});
	}
	async continueAsGuest() {
		this.sessionEpoch += 1;
		this.clearCloudSecrets();
		this.guestSession = AuthSessionSchema.parse({
			mode: "guest",
			user: null,
			issuedAt: this.clock.now().toISOString(),
			expiresAt: null
		});
		return this.guestSession;
	}
	async logout() {
		this.sessionEpoch += 1;
		const token = await this.getAccessToken().catch(() => null);
		if (token) await this.options.gateway.signOut(token);
		await this.withSessionLock(async () => {
			await (0, node_fs_promises.rm)(this.discordPath, { force: true }).catch(() => void 0);
			await (0, node_fs_promises.rm)(this.localPath, { force: true }).catch(() => void 0);
			this.cachedDiscord = null;
			this.clearCloudSecrets();
			this.guestSession = null;
			this.pending = null;
			this.options.gateway.cancel();
		});
		this.options.logger?.info("auth.logout");
	}
	async deleteAccount(rawRequest) {
		const request = DeleteAccountRequestSchema.parse(rawRequest);
		let localDeleted = false;
		let cloudDeleted = false;
		if (request.deleteCloudData) {
			if (!this.cloudData) throw authError$1("UNSUPPORTED", "errors.auth.cloudDataUnavailable");
			await this.cloudData.wipeAccountData();
			cloudDeleted = true;
		}
		if (request.deleteLocalData) {
			if (!this.accountData) throw authError$1("UNSUPPORTED", "errors.auth.accountDataUnavailable");
			await this.accountData.deleteAllLocalData();
			localDeleted = true;
		}
		await this.logout();
		return DeleteAccountResultSchema.parse({
			localDeleted,
			cloudDeleted,
			completedAt: this.clock.now().toISOString()
		});
	}
	async exportData(rawRequest) {
		const request = DataExportRequestSchema.parse(rawRequest);
		if (!this.options.saveFile) throw authError$1("UNSUPPORTED", "errors.auth.saveDialogUnavailable");
		const data = this.accountData ? await this.accountData.exportAccountData() : {
			exportedAt: this.clock.now().toISOString(),
			profiles: []
		};
		const session = await this.getSession();
		const exportedAt = this.clock.now().toISOString();
		const payload = {
			format: "postformat-data-export",
			version: 1,
			exportedAt,
			session,
			data
		};
		const filePath = await this.options.saveFile(`PostFormat-dados-${exportedAt.slice(0, 10)}.json`);
		if (!filePath) throw authError$1("CANCELLED", "errors.auth.exportCancelled");
		let serialized = JSON.stringify(payload, null, 2);
		if (request.encrypt) {
			if (!request.passphrase) throw authError$1("VALIDATION", "errors.auth.passphraseRequired");
			const dataKey = createDataKey();
			const kdf = createKdf();
			const wrappedKey = wrapDataKey(await deriveKey(request.passphrase, kdf), dataKey, "postformat:data-export:key:v1");
			const envelope = PassphraseEncryptedEnvelopeSchema.parse({
				format: "postformat-passphrase-envelope",
				version: 1,
				kdf,
				payload: encryptAesGcm(dataKey, serialized, `postformat:data-export:payload:v1:${sha256Hex(payload.format)}`),
				createdAt: exportedAt
			});
			serialized = JSON.stringify({
				format: "postformat-encrypted-data-export",
				version: 1,
				kdf,
				wrappedKey,
				envelope
			}, null, 2);
		}
		await (0, node_fs_promises.mkdir)(node_path.default.dirname(filePath), {
			recursive: true,
			mode: 448
		});
		await (0, node_fs_promises.writeFile)(filePath, serialized, {
			encoding: "utf8",
			mode: 384
		});
		this.options.logger?.info("auth.data_exported", { encrypted: request.encrypt });
		return DataExportResultSchema.parse({
			filePath,
			exportedAt,
			format: "json",
			encrypted: request.encrypt
		});
	}
	/** Tokens nunca atravessam IPC; a nuvem obtém o token pelo main. */
	async getAccessToken() {
		if (this.guestSession) return null;
		const discord = await this.readDiscordSession();
		if (!discord) return null;
		return (await this.refreshIfNeeded(discord))?.accessToken ?? null;
	}
	async getOwner() {
		const session = await this.getSession();
		if (session?.mode === "discord" && session.user) return {
			provider: "discord",
			subjectId: session.user.id
		};
		if (session?.mode === "local" && session.user) return {
			provider: "local",
			subjectId: session.user.id
		};
		return { provider: "local" };
	}
	async getAuthUser() {
		return (await this.getSession())?.user ?? null;
	}
	sanitizeSession(session, mode) {
		if ("user" in session) return AuthSessionSchema.parse({
			mode,
			user: session.user,
			issuedAt: session.issuedAt,
			expiresAt: session.expiresAt
		});
		return AuthSessionSchema.parse({
			mode: "local",
			user: null,
			issuedAt: session.issuedAt,
			expiresAt: null
		});
	}
	toPayload(tokens) {
		return DiscordSessionPayloadSchema.parse({
			accessToken: tokens.accessToken,
			refreshToken: tokens.refreshToken,
			expiresAt: tokens.expiresAt,
			issuedAt: this.clock.now().toISOString(),
			user: tokens.user
		});
	}
	async refreshIfNeeded(session) {
		if (new Date(session.expiresAt).getTime() > this.clock.now().getTime() + 6e4) return session;
		const epoch = this.sessionEpoch;
		if (!this.refreshPromise) this.refreshPromise = this.performRefresh(session, epoch).finally(() => {
			this.refreshPromise = null;
		});
		const refreshed = await this.refreshPromise;
		return this.sessionEpoch === epoch ? refreshed : null;
	}
	async performRefresh(session, epoch) {
		try {
			const refreshed = await this.options.gateway.refresh(session.refreshToken);
			if (this.sessionEpoch !== epoch) return null;
			const payload = this.toPayload(refreshed);
			return await this.withSessionLock(async () => {
				if (this.sessionEpoch !== epoch) return null;
				await this.writeDiscordSession(payload);
				this.cachedDiscord = payload;
				return payload;
			});
		} catch {
			if (this.sessionEpoch === epoch) {
				await (0, node_fs_promises.rm)(this.discordPath, { force: true }).catch(() => void 0);
				this.cachedDiscord = null;
			}
			return null;
		}
	}
	async readDiscordSession() {
		if (this.cachedDiscord !== void 0) return this.cachedDiscord;
		const payload = await this.readProtected(this.discordPath, DiscordSessionPayloadSchema);
		this.cachedDiscord = payload;
		return payload;
	}
	async readLocalSession() {
		return this.readProtected(this.localPath, LocalSessionPayloadSchema);
	}
	async withSessionLock(action) {
		let release;
		const previous = this.sessionLock;
		this.sessionLock = new Promise((resolve) => {
			release = resolve;
		});
		await previous.catch(() => void 0);
		try {
			return await action();
		} finally {
			release();
		}
	}
	async writeDiscordSession(payload) {
		if (!this.safeStorage.isAvailable()) throw authError$1("PERMISSION_DENIED", "errors.auth.safeStorageUnavailable");
		await this.writeProtected(this.discordPath, payload);
	}
	async writeProtected(filePath, payload) {
		if (!this.safeStorage.isAvailable()) throw authError$1("PERMISSION_DENIED", "errors.auth.safeStorageUnavailable");
		const protectedPayload = this.safeStorage.encryptString(JSON.stringify(payload));
		await writeJsonAtomic(filePath, ProtectedSessionFileSchema.parse({
			format: "postformat-auth-session",
			version: 1,
			protectedPayload
		}), this.directory);
	}
	async readProtected(filePath, schema) {
		if (!this.safeStorage.isAvailable()) return null;
		const raw = await readJsonFile(filePath, SESSION_MAX_BYTES).catch(() => null);
		const parsed = ProtectedSessionFileSchema.safeParse(raw);
		if (!parsed.success) return null;
		try {
			const decoded = this.safeStorage.decryptString(parsed.data.protectedPayload);
			const payload = schema.safeParse(JSON.parse(decoded));
			return payload.success ? payload.data : null;
		} catch {
			return null;
		}
	}
};
// src/main/auth/supabaseAuthGateway.ts
function authError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "NETWORK"
	}));
}
function base64Url(buffer) {
	return buffer.toString("base64url");
}
function mapUser(raw) {
	const user = raw && typeof raw === "object" ? raw : {};
	const metadata = user["user_metadata"] && typeof user["user_metadata"] === "object" ? user["user_metadata"] : {};
	const id = typeof user["id"] === "string" ? user["id"] : "";
	const displayName = [
		metadata["full_name"],
		metadata["global_name"],
		metadata["name"],
		metadata["user_name"],
		metadata["preferred_username"]
	].find((value) => typeof value === "string" && value.trim().length > 0) ?? "Discord";
	const avatar = metadata["avatar_url"];
	const parsed = AuthUserSchema.safeParse({
		id: id.slice(0, 128),
		provider: "discord",
		displayName: displayName.trim().slice(0, 120),
		...typeof avatar === "string" && avatar.startsWith("https://") ? { avatarUrl: avatar } : {}
	});
	if (!parsed.success) throw authError("INTERNAL", "errors.auth.invalidSession");
	return parsed.data;
}
var SupabaseAuthGateway = class {
	pending = null;
	supabaseUrl;
	anonKey;
	clock;
	fetchImpl;
	timeoutMs;
	providerCache = null;
	constructor(options) {
		if (new URL(options.supabaseUrl).protocol !== "https:") throw authError("VALIDATION", "errors.auth.supabaseInvalid");
		this.supabaseUrl = options.supabaseUrl.replace(/\/+$/, "");
		this.anonKey = options.anonKey;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.fetchImpl = options.fetch ?? fetch;
		this.timeoutMs = options.timeoutMs ?? 15e3;
	}
	cancel() {
		this.pending = null;
	}
	async isDiscordConfigured() {
		if (this.providerCache && this.providerCache.expiresAt > this.clock.now().getTime()) return this.providerCache.value;
		try {
			const body = await (await this.request("/auth/v1/settings", {
				method: "GET",
				headers: { apikey: this.anonKey }
			})).json();
			const external = body["external"] && typeof body["external"] === "object" ? body["external"] : {};
			const value = external["discord"] === true || Boolean(external["discord"]);
			this.providerCache = {
				value,
				expiresAt: this.clock.now().getTime() + 3e5
			};
			return value;
		} catch {
			return false;
		}
	}
	async start(redirectUrl) {
		if (new URL(redirectUrl).protocol !== "postformat:") throw authError("VALIDATION", "errors.auth.invalidRedirect");
		const verifier = base64Url((0, node_crypto.randomBytes)(32));
		const state = base64Url((0, node_crypto.randomBytes)(24));
		const challenge = base64Url((0, node_crypto.createHash)("sha256").update(verifier).digest());
		const url = new URL(`${this.supabaseUrl}/auth/v1/authorize`);
		url.searchParams.set("provider", "discord");
		url.searchParams.set("redirect_to", redirectUrl);
		url.searchParams.set("code_challenge", challenge);
		url.searchParams.set("code_challenge_method", "s256");
		url.searchParams.set("state", state);
		this.pending = {
			verifier,
			state,
			createdAt: this.clock.now().getTime()
		};
		return {
			url: url.toString(),
			state
		};
	}
	async complete(callbackUrl) {
		const flow = this.pending;
		if (!flow || this.clock.now().getTime() - flow.createdAt > 6e5) {
			this.pending = null;
			throw authError("VALIDATION", "errors.auth.noPendingFlow");
		}
		const callback = new URL(callbackUrl);
		if (callback.searchParams.get("error") ?? callback.hash.replace(/^#/, "")) {
			this.pending = null;
			throw authError("PERMISSION_DENIED", "errors.auth.loginCancelled");
		}
		const returnedState = callback.searchParams.get("state");
		if (!returnedState || returnedState !== flow.state) {
			this.pending = null;
			throw authError("PERMISSION_DENIED", "errors.auth.invalidState");
		}
		const code = callback.searchParams.get("code");
		if (!code) {
			this.pending = null;
			throw authError("VALIDATION", "errors.auth.missingCode");
		}
		try {
			const body = await (await this.request("/auth/v1/token?grant_type=pkce", {
				method: "POST",
				headers: {
					apikey: this.anonKey,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					auth_code: code,
					code_verifier: flow.verifier
				})
			})).json();
			const tokens = this.parseTokens(body);
			this.pending = null;
			return tokens;
		} catch (cause) {
			this.pending = null;
			if (cause instanceof AppErrorException) throw cause;
			throw authError("NETWORK", "errors.auth.exchangeFailed");
		}
	}
	async refresh(refreshToken) {
		try {
			const response = await this.request("/auth/v1/token?grant_type=refresh_token", {
				method: "POST",
				headers: {
					apikey: this.anonKey,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({ refresh_token: refreshToken })
			});
			return this.parseTokens(await response.json());
		} catch {
			throw authError("PERMISSION_DENIED", "errors.auth.sessionExpired");
		}
	}
	async signOut(accessToken) {
		try {
			await this.request("/auth/v1/logout", {
				method: "POST",
				headers: {
					apikey: this.anonKey,
					Authorization: `Bearer ${accessToken}`
				}
			});
		} catch {}
	}
	parseTokens(body) {
		if (typeof body.access_token !== "string" || typeof body.refresh_token !== "string" || typeof body.expires_in !== "number") throw authError("INTERNAL", "errors.auth.invalidSession");
		return {
			accessToken: body.access_token,
			refreshToken: body.refresh_token,
			expiresAt: new Date(this.clock.now().getTime() + body.expires_in * 1e3).toISOString(),
			user: mapUser(body.user)
		};
	}
	async request(path, init) {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
		timeout.unref?.();
		try {
			const response = await this.fetchImpl(`${this.supabaseUrl}${path}`, {
				...init,
				signal: controller.signal,
				redirect: "error"
			});
			if (!response.ok) throw authError("NETWORK", "errors.auth.requestFailed");
			return response;
		} finally {
			clearTimeout(timeout);
		}
	}
};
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
// src/main/backup/backupStore.ts
var BACKUP_FOLDER_NAME = "PostFormat";
var HISTORY_FILE = "history.json";
var HISTORY_MAX_BYTES$2 = 2097152;
var MANIFEST_MAX_BYTES = 67108864;
var HistoryFileSchema$1 = zod.z.object({
	schemaVersion: zod.z.literal(1),
	records: zod.z.array(BackupRecordSchema).max(100)
}).strict();
var KeyInfoSchema = zod.z.object({
	format: zod.z.literal("postformat-backup-key"),
	version: zod.z.literal(1),
	kdf: ScryptKdfSchema
}).strict();
function backupRootFor(destinationPath) {
	return node_path.default.join(destinationPath, BACKUP_FOLDER_NAME);
}
function manifestPathFor(rootPath, backupId) {
	return node_path.default.join(rootPath, "manifests", `${backupId}.json`);
}
function keyInfoPathFor(rootPath, backupId) {
	return node_path.default.join(rootPath, "manifests", `${backupId}.key.json`);
}
var BackupStore = class {
	directory;
	filePath;
	constructor(userDataPath) {
		this.directory = node_path.default.join(userDataPath, "backup");
		this.filePath = node_path.default.join(this.directory, HISTORY_FILE);
	}
	async getHistory() {
		try {
			const raw = await readJsonFile(this.filePath, HISTORY_MAX_BYTES$2);
			if (raw === null) return [];
			const parsed = HistoryFileSchema$1.safeParse(raw);
			if (!parsed.success) return [];
			return [...parsed.data.records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
		} catch {
			return [];
		}
	}
	async getRecord(backupId) {
		return (await this.getHistory()).find((record) => record.id === backupId) ?? null;
	}
	async addRecord(record) {
		const records = [BackupRecordSchema.parse(record), ...await this.getHistory()].slice(0, 100);
		await writeJsonAtomic(this.filePath, {
			schemaVersion: 1,
			records
		}, this.directory);
	}
	async setVerification(backupId, verification) {
		const next = (await this.getHistory()).map((record) => record.id === backupId ? {
			...record,
			verification
		} : record);
		await writeJsonAtomic(this.filePath, {
			schemaVersion: 1,
			records: next
		}, this.directory);
	}
	async writeManifest(rootPath, manifest) {
		const parsed = BackupManifestSchema.parse(manifest);
		const manifestPath = manifestPathFor(rootPath, parsed.backupId);
		await writeJsonAtomic(manifestPath, parsed, node_path.default.dirname(manifestPath));
	}
	async readManifest(record) {
		const raw = await readJsonFile(manifestPathFor(record.destinationPath, record.id), MANIFEST_MAX_BYTES);
		if (raw === null) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.backup.manifestMissing",
			retryable: false
		}));
		const parsed = BackupManifestSchema.safeParse(raw);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "IO",
			messageKey: "errors.backup.manifestInvalid",
			retryable: false
		}));
		return parsed.data;
	}
	async writeKeyInfo(rootPath, backupId, kdf) {
		const keyPath = keyInfoPathFor(rootPath, backupId);
		await writeJsonAtomic(keyPath, {
			format: "postformat-backup-key",
			version: 1,
			kdf
		}, node_path.default.dirname(keyPath));
	}
	async readKeyInfo(rootPath, backupId) {
		const raw = await readJsonFile(keyInfoPathFor(rootPath, backupId), 65536);
		const parsed = KeyInfoSchema.safeParse(raw);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.backup.keyInfoMissing",
			retryable: false
		}));
		return parsed.data;
	}
};
// src/main/backup/backupCrypto.ts
var MAGIC = Buffer.from("PFB1", "ascii");
var VERSION = Buffer.from([
	0,
	0,
	0,
	1
]);
var HEADER_BYTES = MAGIC.length + VERSION.length + 12;
var TAG_BYTES = 16;
function backupCryptoError(messageKey) {
	return new AppErrorException(createAppError({
		code: "IO",
		messageKey,
		retryable: false
	}));
}
function createBackupKdf() {
	return createKdf();
}
function deriveBackupKey(passphrase, kdf) {
	return deriveKey(passphrase, ScryptKdfSchema.parse(kdf));
}
function tempPathFor(targetPath) {
	return `${targetPath}.${process.pid}.${(0, node_crypto.randomBytes)(5).toString("hex")}.tmp`;
}
async function finalizeTemp(tempPath, targetPath) {
	await (0, node_fs_promises.rm)(targetPath, { force: true });
	await (0, node_fs_promises.rename)(tempPath, targetPath);
}
/** Copia um arquivo calculando SHA-256, sem shell e preservando nada além do conteúdo. */
async function copyFileWithHash(sourcePath, targetPath) {
	const tempPath = tempPathFor(targetPath);
	const hash = (0, node_crypto.createHash)("sha256");
	let bytes = 0;
	await new Promise((resolve, reject) => {
		const read = (0, node_fs.createReadStream)(sourcePath);
		const write = (0, node_fs.createWriteStream)(tempPath, {
			mode: 384,
			flags: "wx"
		});
		read.on("data", (chunk) => {
			hash.update(chunk);
			bytes += chunk.length;
		});
		read.on("error", reject);
		write.on("error", reject);
		write.on("finish", resolve);
		read.pipe(write);
	}).catch(async (cause) => {
		await (0, node_fs_promises.rm)(tempPath, { force: true });
		throw cause;
	});
	await finalizeTemp(tempPath, targetPath);
	return {
		sha256: hash.digest("hex"),
		bytes
	};
}
/** Criptografa conteúdo com AES-256-GCM em streaming e calcula hash do original. */
async function encryptFileTo(sourcePath, targetPath, key) {
	const tempPath = tempPathFor(targetPath);
	const iv = (0, node_crypto.randomBytes)(12);
	const cipher = (0, node_crypto.createCipheriv)("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
	const hash = (0, node_crypto.createHash)("sha256");
	let plainBytes = 0;
	await new Promise((resolve, reject) => {
		const read = (0, node_fs.createReadStream)(sourcePath);
		const write = (0, node_fs.createWriteStream)(tempPath, {
			mode: 384,
			flags: "wx"
		});
		let settled = false;
		const fail = (cause) => {
			if (settled) return;
			settled = true;
			reject(cause);
		};
		read.on("error", fail);
		cipher.on("error", fail);
		write.on("error", fail);
		read.on("data", (chunk) => {
			hash.update(chunk);
			plainBytes += chunk.length;
		});
		write.on("finish", () => {
			if (settled) return;
			settled = true;
			resolve();
		});
		write.write(MAGIC);
		write.write(VERSION);
		write.write(iv);
		read.pipe(cipher).pipe(write, { end: false });
		cipher.on("end", () => {
			write.end(cipher.getAuthTag());
		});
	}).catch(async (cause) => {
		await (0, node_fs_promises.rm)(tempPath, { force: true });
		throw cause;
	});
	const encryptedBytes = (await (0, node_fs_promises.stat)(tempPath)).size;
	await finalizeTemp(tempPath, targetPath);
	return {
		sha256: hash.digest("hex"),
		plainBytes,
		encryptedBytes
	};
}
async function decryptFileTo(sourcePath, targetPath, key) {
	const info = await (0, node_fs_promises.stat)(sourcePath);
	if (info.size < HEADER_BYTES + TAG_BYTES) throw backupCryptoError("errors.backup.encryptedFileInvalid");
	const handle = await (0, node_fs_promises.open)(sourcePath, "r");
	const header = Buffer.alloc(HEADER_BYTES);
	const tag = Buffer.alloc(TAG_BYTES);
	try {
		await handle.read(header, 0, HEADER_BYTES, 0);
		await handle.read(tag, 0, TAG_BYTES, info.size - TAG_BYTES);
	} finally {
		await handle.close();
	}
	if (!header.subarray(0, 4).equals(MAGIC)) throw backupCryptoError("errors.backup.encryptedFileInvalid");
	const iv = header.subarray(8, HEADER_BYTES);
	const tempPath = tempPathFor(targetPath);
	const decipher = (0, node_crypto.createDecipheriv)("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
	decipher.setAuthTag(tag);
	const hash = (0, node_crypto.createHash)("sha256");
	let bytes = 0;
	await new Promise((resolve, reject) => {
		const read = (0, node_fs.createReadStream)(sourcePath, {
			start: HEADER_BYTES,
			end: info.size - TAG_BYTES - 1
		});
		const write = (0, node_fs.createWriteStream)(tempPath, {
			mode: 384,
			flags: "wx"
		});
		let settled = false;
		const fail = (cause) => {
			if (settled) return;
			settled = true;
			reject(cause);
		};
		read.on("error", fail);
		decipher.on("error", fail);
		write.on("error", fail);
		write.on("finish", () => {
			if (settled) return;
			settled = true;
			resolve();
		});
		read.pipe(decipher).pipe(write);
		decipher.on("data", (chunk) => {
			hash.update(chunk);
			bytes += chunk.length;
		});
	}).catch(async (cause) => {
		await (0, node_fs_promises.rm)(tempPath, { force: true });
		throw cause;
	});
	await finalizeTemp(tempPath, targetPath);
	return {
		sha256: hash.digest("hex"),
		bytes
	};
}
async function hashFile$1(filePath) {
	return new Promise((resolve, reject) => {
		const hash = (0, node_crypto.createHash)("sha256");
		const read = (0, node_fs.createReadStream)(filePath);
		read.on("data", (chunk) => hash.update(chunk));
		read.on("error", reject);
		read.on("end", () => resolve(hash.digest("hex")));
	});
}
async function ensureParentDirectory(filePath) {
	await (0, node_fs_promises.mkdir)(node_path.default.dirname(filePath), { recursive: true });
}
// src/main/backup/fileScanner.ts
var MAX_DEPTH = 64;
var DEFAULT_MAX_FILES = 2e5;
var LONG_PATH_THRESHOLD = 240;
var MAX_BLOCKED_ITEMS = 500;
function normalizeForCompare(value) {
	return node_path.default.resolve(value).replace(/[\\/]+$/, "").toLowerCase();
}
function isInside$1(candidate, parent) {
	const relative = node_path.default.relative(parent, candidate);
	return relative === "" || !relative.startsWith("..") && !node_path.default.isAbsolute(relative);
}
function safeRootLabel(rawPath, index) {
	const base = node_path.default.basename(rawPath).replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "");
	if (base) return `${base.slice(0, 60)}-${index + 1}`;
	return `${node_path.default.parse(rawPath).root.replace(/[^A-Za-z0-9]+/g, "") || "root"}-${index + 1}`;
}
/**
* Enumera arquivos de forma somente leitura. Nunca segue links simbólicos nem
* junctions; qualquer erro de acesso vira item bloqueado, não uma falha total.
*/
async function scanRoots(roots, options = {}) {
	const maxFiles = options.maxFiles ?? DEFAULT_MAX_FILES;
	const excludes = (options.excludePaths ?? []).map(normalizeForCompare);
	const files = [];
	const blocked = [];
	const assignedRoots = [];
	const seen = /* @__PURE__ */ new Set();
	const usedLabels = /* @__PURE__ */ new Set();
	let totalBytes = 0;
	let skippedCount = 0;
	let longPathCount = 0;
	let limitReached = false;
	const block = (filePath, reasonKey) => {
		skippedCount += 1;
		if (blocked.length < MAX_BLOCKED_ITEMS) blocked.push({
			path: filePath,
			reasonKey
		});
	};
	const addFile = (sourcePath, rootIndex, rootLabel, relativePath, sizeBytes, modifiedAt) => {
		if (files.length >= maxFiles) {
			limitReached = true;
			block(sourcePath, "backup.blocked.fileLimit");
			return;
		}
		const normalized = normalizeForCompare(sourcePath);
		if (seen.has(normalized)) return;
		if (excludes.some((excluded) => isInside$1(normalized, excluded))) return;
		if (sourcePath.length > LONG_PATH_THRESHOLD) longPathCount += 1;
		seen.add(normalized);
		totalBytes += sizeBytes;
		files.push({
			rootIndex,
			rootLabel,
			sourcePath,
			relativePath,
			sizeBytes,
			modifiedAt
		});
	};
	const walk = async (currentPath, rootIndex, rootLabel, depth) => {
		if (limitReached || depth > MAX_DEPTH) return;
		const normalizedCurrent = normalizeForCompare(currentPath);
		if (excludes.some((excluded) => isInside$1(normalizedCurrent, excluded))) return;
		let info;
		try {
			info = await (0, node_fs_promises.lstat)(currentPath);
		} catch {
			block(currentPath, "backup.blocked.unreadable");
			return;
		}
		if (info.isSymbolicLink()) {
			block(currentPath, "backup.blocked.symlink");
			return;
		}
		if (info.isFile()) {
			addFile(currentPath, rootIndex, rootLabel, node_path.default.basename(currentPath), info.size, info.mtime.toISOString());
			return;
		}
		if (!info.isDirectory()) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(currentPath, { withFileTypes: true });
		} catch {
			block(currentPath, "backup.blocked.unreadable");
			return;
		}
		entries.sort((a, b) => a.name.localeCompare(b.name));
		for (const entry of entries) {
			if (limitReached) return;
			const child = node_path.default.join(currentPath, entry.name);
			if (entry.isSymbolicLink()) {
				block(child, "backup.blocked.symlink");
				continue;
			}
			if (entry.isFile()) try {
				const childInfo = await (0, node_fs_promises.lstat)(child);
				addFile(child, rootIndex, rootLabel, node_path.default.relative(roots[rootIndex]?.path ?? currentPath, child).split(node_path.default.sep).join("/"), childInfo.size, childInfo.mtime.toISOString());
			} catch {
				block(child, "backup.blocked.unreadable");
			}
			else if (entry.isDirectory()) await walk(child, rootIndex, rootLabel, depth + 1);
		}
	};
	for (const [index, root] of roots.entries()) {
		let label = root.label ?? safeRootLabel(root.path, index);
		let suffix = 2;
		while (usedLabels.has(label)) {
			label = `${safeRootLabel(root.path, index)}-${suffix}`;
			suffix += 1;
		}
		usedLabels.add(label);
		assignedRoots.push({
			path: root.path,
			label
		});
		try {
			if (!(await (0, node_fs_promises.lstat)(root.path)).isSymbolicLink()) await walk(root.path, index, label, 0);
			else block(root.path, "backup.blocked.symlink");
		} catch {
			block(root.path, "backup.blocked.unreadable");
		}
	}
	return {
		files,
		roots: assignedRoots,
		totalBytes,
		skippedCount,
		longPathCount,
		blocked,
		limitReached
	};
}
// src/main/backup/backupService.ts
var SUPPORTED_SETTINGS = /* @__PURE__ */ new Set([
	"gitconfig",
	"vscode",
	"browser-favorites"
]);
var UNSUPPORTED_SETTINGS_WARNING = {
	wallpaper: "backup.warning.categoryWallpaper",
	theme: "backup.warning.categoryTheme",
	explorer: "backup.warning.categoryExplorer",
	"startup-apps": "backup.warning.categoryStartup",
	taskbar: "backup.warning.categoryTaskbar",
	"winget-export": "backup.warning.categoryWingetExport",
	"wifi-profiles": "backup.warning.categoryWifi"
};
var PRESETS = [
	{
		id: "quick",
		nameKey: "backup.preset.quick.name",
		descriptionKey: "backup.preset.quick.description"
	},
	{
		id: "full",
		nameKey: "backup.preset.full.name",
		descriptionKey: "backup.preset.full.description"
	},
	{
		id: "games",
		nameKey: "backup.preset.games.name",
		descriptionKey: "backup.preset.games.description"
	},
	{
		id: "custom",
		nameKey: "backup.preset.custom.name",
		descriptionKey: "backup.preset.custom.description"
	}
];
function backupError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function normalized(value) {
	return node_path.default.resolve(value).replace(/[\\/]+$/, "").toLowerCase();
}
function isInside(candidate, parent) {
	const relative = node_path.default.relative(parent, candidate);
	return relative === "" || !relative.startsWith("..") && !node_path.default.isAbsolute(relative);
}
function safeSegments(sourcePath) {
	const parsed = node_path.default.win32.parse(sourcePath);
	return [
		parsed.root.replace(/[^A-Za-z0-9]/g, "") || "drive",
		...parsed.dir.slice(parsed.root.length).split(/[\\/]+/).filter(Boolean).map((segment) => segment.replace(/[^A-Za-z0-9._ -]+/g, "_")).filter((segment) => segment && segment !== "." && segment !== ".."),
		parsed.base.replace(/[^A-Za-z0-9._ -]+/g, "_")
	];
}
function restoreRelativePathFor(sourcePath) {
	return node_path.default.join(...safeSegments(sourcePath));
}
async function freeBytesFor(targetPath) {
	let current = node_path.default.resolve(targetPath);
	for (let attempt = 0; attempt < 30; attempt += 1) {
		try {
			if ((await (0, node_fs_promises.lstat)(current)).isDirectory()) {
				const stats = await (0, node_fs_promises.statfs)(current);
				return Number(stats.bavail) * Number(stats.bsize);
			}
		} catch {}
		const parent = node_path.default.dirname(current);
		if (parent === current) break;
		current = parent;
	}
	return null;
}
var DefaultBackupService = class {
	store;
	appVersion;
	saves;
	clock;
	logger;
	jobs = /* @__PURE__ */ new Map();
	constructor(options) {
		this.store = new BackupStore(options.userDataPath);
		this.appVersion = options.appVersion;
		this.saves = options.saves;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async getPresets() {
		return PRESETS.map((preset) => BackupPresetSchema.parse(preset));
	}
	async preview(rawRequest) {
		const request = BackupPreviewRequestSchema.parse(rawRequest);
		const destinationRoot = backupRootFor(request.destination.path);
		const collected = await this.collectRoots(request.selection);
		const warnings = [...collected.warnings];
		if (collected.roots.length === 0) warnings.push("backup.warning.noSources");
		for (const root of collected.roots) if (isInside(destinationRoot, root.path)) throw backupError("VALIDATION", "errors.backup.destinationInsideSource");
		const scan = await scanRoots(collected.roots, { excludePaths: [destinationRoot] });
		if (scan.longPathCount > 0) warnings.push("backup.warning.longPaths");
		if (scan.limitReached) warnings.push("backup.warning.fileLimit");
		if (scan.skippedCount > 0) warnings.push("backup.warning.blockedFiles");
		const destinationFreeBytes = await freeBytesFor(request.destination.path);
		const requiredBytes = Math.ceil(scan.totalBytes * 1.05);
		const spaceSufficient = destinationFreeBytes === null ? null : destinationFreeBytes >= requiredBytes;
		return BackupPreviewSchema.parse({
			filesCount: scan.files.length,
			totalBytes: scan.totalBytes,
			destinationFreeBytes,
			spaceSufficient,
			longPathCount: scan.longPathCount,
			skippedCount: scan.skippedCount,
			blockedFiles: scan.blocked.slice(0, 200),
			estimatedDurationSec: scan.files.length === 0 ? 0 : Math.max(1, Math.round(scan.totalBytes / 52428800 + scan.files.length * .01)),
			warnings: [...new Set(warnings)].slice(0, 20)
		});
	}
	async start(rawRequest) {
		const request = BackupStartRequestSchema.parse(rawRequest);
		if (request.encryption.enabled && !request.encryption.passphrase) throw backupError("VALIDATION", "errors.backup.passphraseRequired");
		const destinationRoot = backupRootFor(request.destination.path);
		const collected = await this.collectRoots(request.selection);
		for (const root of collected.roots) if (isInside(destinationRoot, root.path)) throw backupError("VALIDATION", "errors.backup.destinationInsideSource");
		const jobId = (0, node_crypto.randomUUID)();
		const backupId = (0, node_crypto.randomUUID)();
		const startedAt = this.nowIso();
		const state = BackupJobStateSchema.parse({
			jobId,
			backupId,
			status: "queued",
			copiedFiles: 0,
			totalFiles: 0,
			copiedBytes: 0,
			totalBytes: 0,
			skippedFiles: 0,
			currentItemKey: "backup.progress.preparing",
			startedAt,
			updatedAt: startedAt
		});
		this.jobs.set(jobId, {
			state,
			cancelRequested: false
		});
		this.runBackup({
			store: this.store,
			jobId,
			backupId,
			request,
			startedAt
		});
		return { jobId };
	}
	async getJob(jobId) {
		const internal = this.jobs.get(jobId);
		return internal ? BackupJobStateSchema.parse(internal.state) : null;
	}
	async cancel(jobId) {
		const internal = this.jobs.get(jobId);
		if (!internal) throw backupError("NOT_FOUND", "errors.backup.jobNotFound");
		if (!["queued", "running"].includes(internal.state.status)) return;
		internal.cancelRequested = true;
		this.updateJob(jobId, {
			currentItemKey: "backup.progress.cancelling",
			updatedAt: this.nowIso()
		});
	}
	async getHistory() {
		return this.store.getHistory();
	}
	async verify(backupId, mode = "sample") {
		const record = await this.store.getRecord(backupId);
		if (!record) throw backupError("NOT_FOUND", "errors.backup.notFound");
		const manifest = await this.store.readManifest(record);
		const candidates = manifest.entries.filter((entry) => entry.status === "copied" || entry.status === "skipped");
		const selected = mode === "full" ? candidates : candidates.filter((_entry, index) => index < 5 || candidates.length <= 25 || index % Math.ceil(candidates.length / 20) === 0);
		let missingFiles = 0;
		let mismatchedFiles = 0;
		let filesChecked = 0;
		for (const entry of selected) {
			const targetPath = node_path.default.join(record.destinationPath, entry.relativePath);
			let exists = false;
			try {
				exists = (await (0, node_fs_promises.lstat)(targetPath)).isFile();
			} catch {
				exists = false;
			}
			if (!exists) {
				missingFiles += 1;
				continue;
			}
			filesChecked += 1;
			if (!manifest.encrypted && entry.sha256) try {
				if (await hashFile$1(targetPath) !== entry.sha256) mismatchedFiles += 1;
			} catch {
				mismatchedFiles += 1;
			}
		}
		const status = missingFiles > 0 || mismatchedFiles > 0 ? "failed" : manifest.encrypted ? "sample" : mode === "full" ? "full" : "sample";
		const result = BackupVerificationResultSchema.parse({
			backupId,
			checkedAt: this.nowIso(),
			algorithm: "sha-256",
			filesChecked,
			missingFiles,
			mismatchedFiles,
			status
		});
		await this.store.setVerification(backupId, status);
		return result;
	}
	async getManifest(backupId) {
		const record = await this.store.getRecord(backupId);
		if (!record) throw backupError("NOT_FOUND", "errors.backup.notFound");
		return this.store.readManifest(record);
	}
	async restore(rawRequest) {
		const request = BackupRestoreRequestSchema.parse(rawRequest);
		const record = await this.store.getRecord(request.backupId);
		if (!record) throw backupError("NOT_FOUND", "errors.backup.notFound");
		const manifest = await this.store.readManifest(record);
		let key = null;
		if (manifest.encrypted) {
			if (!request.passphrase) throw backupError("PERMISSION_DENIED", "errors.backup.passphraseRequired");
			const keyInfo = await this.store.readKeyInfo(record.destinationPath, record.id);
			key = await deriveBackupKey(request.passphrase, keyInfo.kdf);
		}
		const destinationRoot = node_path.default.resolve(request.destinationPath);
		if (isInside(destinationRoot, record.destinationPath)) throw backupError("VALIDATION", "errors.backup.restoreInsideBackup");
		await (0, node_fs_promises.mkdir)(destinationRoot, { recursive: true });
		let filesRestored = 0;
		let filesSkipped = 0;
		let bytesRestored = 0;
		let verified = true;
		for (const entry of manifest.entries) {
			if (entry.status === "blocked") continue;
			const sourcePath = node_path.default.join(record.destinationPath, entry.relativePath);
			const targetPath = node_path.default.join(destinationRoot, restoreRelativePathFor(entry.sourcePath));
			if (entry.relativePath.includes("..") || targetPath.includes("\0")) {
				filesSkipped += 1;
				continue;
			}
			try {
				if (!request.overwrite) try {
					await (0, node_fs_promises.lstat)(targetPath);
					filesSkipped += 1;
					continue;
				} catch {}
				await ensureParentDirectory(targetPath);
				const result = key ? await decryptFileTo(sourcePath, targetPath, key) : await copyFileWithHash(sourcePath, targetPath);
				if (entry.sha256 && result.sha256 !== entry.sha256) verified = false;
				filesRestored += 1;
				bytesRestored += result.bytes;
			} catch {
				filesSkipped += 1;
				verified = false;
			}
		}
		this.logger?.info("backup.restore_finished", {
			filesRestored,
			filesSkipped,
			verified
		});
		return BackupRestoreResultSchema.parse({
			backupId: request.backupId,
			destinationPath: destinationRoot,
			filesRestored,
			filesSkipped,
			bytesRestored,
			verified
		});
	}
	async runBackup(context) {
		const { jobId, backupId, request, startedAt } = context;
		this.updateJob(jobId, {
			status: "running",
			updatedAt: this.nowIso()
		});
		const destinationRoot = backupRootFor(request.destination.path);
		let sourcesCount = 0;
		const manifestEntries = [];
		let copiedFiles = 0;
		let copiedBytes = 0;
		let skippedFiles = 0;
		try {
			const collected = await this.collectRoots(request.selection);
			if (collected.roots.length === 0) throw backupError("VALIDATION", "errors.backup.noSources");
			sourcesCount = collected.roots.length;
			const scan = await scanRoots(collected.roots, { excludePaths: [destinationRoot] });
			this.updateJob(jobId, {
				totalFiles: scan.files.length,
				totalBytes: scan.totalBytes,
				updatedAt: this.nowIso()
			});
			await (0, node_fs_promises.mkdir)(destinationRoot, { recursive: true });
			let key = null;
			let kdf = null;
			if (request.encryption.enabled && request.encryption.passphrase) {
				kdf = createBackupKdf();
				key = await deriveBackupKey(request.encryption.passphrase, kdf);
				await this.store.writeKeyInfo(destinationRoot, backupId, kdf);
			}
			let index = 0;
			const workers = Math.min(request.options.maxConcurrency, Math.max(1, scan.files.length));
			const processNext = async () => {
				for (;;) {
					const internal = this.jobs.get(jobId);
					if (!internal || internal.cancelRequested) return;
					const currentIndex = index;
					index += 1;
					const file = scan.files[currentIndex];
					if (!file) return;
					const relativeBackupPath = key ? `encrypted/${backupId}/${file.rootLabel}/${file.relativePath}.pfenc` : `files/${file.rootLabel}/${file.relativePath}`;
					const targetPath = node_path.default.join(destinationRoot, relativeBackupPath);
					try {
						await ensureParentDirectory(targetPath);
						if (!key && await this.isUnchanged(file.sourcePath, targetPath, file.modifiedAt)) {
							skippedFiles += 1;
							manifestEntries.push({
								sourcePath: file.sourcePath,
								relativePath: relativeBackupPath.split(node_path.default.sep).join("/"),
								sizeBytes: file.sizeBytes,
								modifiedAt: file.modifiedAt,
								sha256: null,
								status: "skipped"
							});
						} else {
							const result = key !== null ? await encryptFileTo(file.sourcePath, targetPath, key) : await copyFileWithHash(file.sourcePath, targetPath);
							if (request.options.preserveTimestamps && file.modifiedAt) {
								const date = new Date(file.modifiedAt);
								await (0, node_fs_promises.utimes)(targetPath, date, date).catch(() => void 0);
							}
							manifestEntries.push({
								sourcePath: file.sourcePath,
								relativePath: relativeBackupPath.split(node_path.default.sep).join("/"),
								sizeBytes: file.sizeBytes,
								modifiedAt: file.modifiedAt,
								sha256: result.sha256,
								status: "copied"
							});
							copiedFiles += 1;
							copiedBytes += "plainBytes" in result ? result.plainBytes : result.bytes;
						}
					} catch {
						skippedFiles += 1;
						manifestEntries.push({
							sourcePath: file.sourcePath,
							relativePath: relativeBackupPath.split(node_path.default.sep).join("/"),
							sizeBytes: file.sizeBytes,
							modifiedAt: file.modifiedAt,
							sha256: null,
							status: "blocked"
						});
					}
					this.updateJob(jobId, {
						copiedFiles,
						copiedBytes,
						skippedFiles,
						currentItemKey: "backup.progress.copying",
						updatedAt: this.nowIso()
					});
				}
			};
			await Promise.all(Array.from({ length: workers }, () => processNext()));
			const cancelled = this.jobs.get(jobId)?.cancelRequested === true;
			const manifest = BackupManifestSchema.parse({
				schemaVersion: 1,
				backupId,
				appVersion: this.appVersion,
				createdAt: this.nowIso(),
				entries: manifestEntries,
				totalBytes: copiedBytes,
				copiedFiles,
				skippedFiles,
				encrypted: Boolean(key)
			});
			await this.store.writeManifest(destinationRoot, manifest);
			const finishedAt = this.nowIso();
			const status = cancelled ? "cancelled" : "succeeded";
			const record = BackupRecordSchema.parse({
				id: backupId,
				createdAt: startedAt,
				finishedAt,
				profileId: "custom",
				destinationPath: destinationRoot,
				sourcePathCount: sourcesCount,
				filesCount: copiedFiles,
				totalBytes: copiedBytes,
				encrypted: Boolean(key),
				verification: "not-run",
				status,
				...cancelled ? { errorKey: "backup.cancelled" } : {}
			});
			await this.store.addRecord(record);
			this.updateJob(jobId, {
				status,
				currentItemKey: cancelled ? "backup.progress.cancelled" : "backup.progress.done",
				finishedAt,
				updatedAt: finishedAt
			});
			this.logger?.info("backup.finished", {
				files: copiedFiles,
				skipped: skippedFiles,
				encrypted: Boolean(key),
				status
			});
		} catch (cause) {
			const finishedAt = this.nowIso();
			const messageKey = cause instanceof AppErrorException ? cause.appError.messageKey : "errors.backup.failed";
			try {
				await this.store.addRecord(BackupRecordSchema.parse({
					id: backupId,
					createdAt: startedAt,
					finishedAt,
					profileId: "custom",
					destinationPath: destinationRoot,
					sourcePathCount: sourcesCount,
					filesCount: copiedFiles,
					totalBytes: copiedBytes,
					encrypted: request.encryption.enabled,
					verification: "not-run",
					status: "failed",
					errorKey: messageKey
				}));
			} catch {}
			this.updateJob(jobId, {
				status: "failed",
				error: {
					code: cause instanceof AppErrorException ? cause.appError.code : "IO",
					messageKey,
					params: {},
					retryable: true
				},
				finishedAt,
				updatedAt: finishedAt
			});
			this.logger?.warn("backup.failed", { errorCode: messageKey });
		}
	}
	async collectRoots(selection) {
		const roots = [];
		const warnings = [];
		const seen = /* @__PURE__ */ new Set();
		const addRoot = (rootPath, label) => {
			const key = normalized(rootPath);
			if (seen.has(key)) return;
			seen.add(key);
			roots.push(label ? {
				path: rootPath,
				label
			} : { path: rootPath });
		};
		for (const includePath of selection.includePaths) addRoot(includePath);
		if (selection.includeSaves && selection.gameIds.length > 0 && this.saves) try {
			const discovered = await this.saves.detectForGames(selection.gameIds);
			for (const save of discovered) for (const location of save.locations) if (location.exists) addRoot(location.path);
		} catch {
			warnings.push("backup.warning.savesUnavailable");
		}
		const home = node_os.default.homedir();
		const appData = process.env["APPDATA"];
		const localAppData = process.env["LOCALAPPDATA"];
		for (const category of selection.settingsCategories) {
			if (!SUPPORTED_SETTINGS.has(category)) {
				const key = UNSUPPORTED_SETTINGS_WARNING[category];
				if (key) warnings.push(key);
				continue;
			}
			if (category === "gitconfig") addRoot(node_path.default.join(home, ".gitconfig"));
			else if (category === "vscode" && appData) addRoot(node_path.default.join(appData, "Code", "User"));
			else if (category === "browser-favorites" && localAppData) {
				addRoot(node_path.default.join(localAppData, "Microsoft", "Edge", "User Data", "Default", "Bookmarks"));
				addRoot(node_path.default.join(localAppData, "Google", "Chrome", "User Data", "Default", "Bookmarks"));
			}
		}
		return {
			roots,
			warnings
		};
	}
	async isUnchanged(sourcePath, targetPath, sourceModifiedAt) {
		try {
			const [sourceInfo, targetInfo] = await Promise.all([(0, node_fs_promises.lstat)(sourcePath), (0, node_fs_promises.lstat)(targetPath)]);
			if (!targetInfo.isFile() || sourceInfo.size !== targetInfo.size) return false;
			if (!sourceModifiedAt) return false;
			return Math.abs(new Date(sourceModifiedAt).getTime() - targetInfo.mtime.getTime()) < 2e3;
		} catch {
			return false;
		}
	}
	updateJob(jobId, patch) {
		const internal = this.jobs.get(jobId);
		if (!internal) return;
		internal.state = BackupJobStateSchema.parse({
			...internal.state,
			...patch,
			updatedAt: patch.updatedAt ?? this.nowIso()
		});
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
};
var NavItemIdSchema = zod.z.enum([
	"home",
	"optimize",
	"health",
	"games",
	"network",
	"programs",
	"drivers",
	"backup",
	"restore",
	"tools",
	"vault",
	"profile",
	"customize",
	"news",
	"settings"
]);
NavItemIdSchema.options;
var DEFAULT_NAV_ORDER = [
	"home",
	"optimize",
	"health",
	"games",
	"network",
	"programs",
	"drivers",
	"backup",
	"restore",
	"tools",
	"vault",
	"profile",
	"customize",
	"news",
	"settings"
];
var SidebarPositionSchema = zod.z.enum([
	"left",
	"right",
	"top",
	"icons"
]);
var ThemePreferenceSchema = zod.z.enum([
	"light",
	"dark",
	"system",
	"time-based"
]);
var GradientSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	colors: zod.z.array(HexColorSchema).min(2).max(3).prefault(["#8B5CF6", "#22D3EE"]),
	angle: zod.z.number().int().min(0).max(360).prefault(135),
	animated: zod.z.boolean().prefault(false),
	animationSpeedSec: zod.z.number().min(4).max(120).prefault(24)
});
var TimeOfDaySchema = zod.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido (HH:mm)");
var TimeBasedThemeSettingsSchema = zod.z.object({
	lightFrom: TimeOfDaySchema.prefault("07:00"),
	darkFrom: TimeOfDaySchema.prefault("19:00")
});
var ThemeSettingsSchema = zod.z.object({
	presetId: ThemePresetIdSchema.prefault(DEFAULT_THEME_PRESET_ID),
	mode: ThemePreferenceSchema.prefault("dark"),
	customThemeName: createUserTextSchema(60).prefault(""),
	customTokens: ThemeTokensSchema.nullable().prefault(null),
	syncWithWindowsAccent: zod.z.boolean().prefault(false),
	derivePaletteFromWallpaper: zod.z.boolean().prefault(false),
	gradient: GradientSettingsSchema.prefault({}),
	timeWindow: TimeBasedThemeSettingsSchema.prefault({})
});
var BackgroundKindSchema = zod.z.enum([
	"solid",
	"gradient",
	"image",
	"windows-wallpaper",
	"animated"
]);
var AnimatedBackgroundEffectSchema = zod.z.enum([
	"particles",
	"aurora",
	"neon-grid",
	"waves",
	"stars",
	"digital-rain",
	"none"
]);
var BackgroundFpsLimitSchema = zod.z.union([
	zod.z.literal(30),
	zod.z.literal(60),
	zod.z.literal(120)
]);
var BackgroundSettingsSchema = zod.z.object({
	kind: BackgroundKindSchema.prefault("gradient"),
	/** Caminho local escolhido pelo usuário; nunca uma URL remota. */
	imagePath: WindowsAbsolutePathSchema.nullable().prefault(null),
	animatedEffect: AnimatedBackgroundEffectSchema.prefault("aurora"),
	effectIntensity: zod.z.number().min(0).max(1).prefault(.45),
	effectSpeed: zod.z.number().min(.2).max(3).prefault(1),
	blur: zod.z.number().min(0).max(60).prefault(12),
	brightness: zod.z.number().min(.2).max(2).prefault(1),
	opacity: zod.z.number().min(0).max(1).prefault(.85),
	glass: zod.z.number().min(0).max(1).prefault(.35),
	grain: zod.z.number().min(0).max(1).prefault(.04),
	vignette: zod.z.number().min(0).max(1).prefault(.25),
	parallax: zod.z.boolean().prefault(true),
	cursorGlow: zod.z.boolean().prefault(false),
	particlesReactToMouse: zod.z.boolean().prefault(true),
	fpsLimit: BackgroundFpsLimitSchema.prefault(60),
	economyOnBattery: zod.z.boolean().prefault(true)
});
zod.z.object({
	source: zod.z.enum(["image", "windows-wallpaper"]),
	primary: HexColorSchema,
	secondary: HexColorSchema,
	accent: HexColorSchema,
	background: HexColorSchema,
	surface: HexColorSchema,
	text: HexColorSchema
}).strict();
zod.z.object({
	sourcePath: WindowsAbsolutePathSchema,
	assetUrl: zod.z.string().max(2048).url().refine((value) => value.startsWith("postformat-asset://"), "Protocolo de asset inválido"),
	fileName: zod.z.string().min(1).max(260),
	mimeType: zod.z.enum([
		"image/png",
		"image/jpeg",
		"image/webp"
	]),
	widthPx: zod.z.number().int().positive(),
	heightPx: zod.z.number().int().positive()
}).strict();
var DensitySchema = zod.z.enum([
	"compact",
	"comfortable",
	"spacious"
]);
var IconStyleSchema = zod.z.enum([
	"outline",
	"filled",
	"duotone"
]);
var TypographySettingsSchema = zod.z.object({
	fontFamily: FontFamilyIdSchema.prefault("inter"),
	headingFontFamily: FontFamilyIdSchema.prefault("space-grotesk"),
	fontScale: zod.z.number().int().min(80).max(130).prefault(100),
	cornerRadius: zod.z.number().int().min(0).max(32).prefault(16),
	pillButtons: zod.z.boolean().prefault(false),
	borderWidth: zod.z.number().int().min(0).max(4).prefault(1),
	shadowIntensity: zod.z.number().min(0).max(1).prefault(.4),
	neonIntensity: zod.z.number().min(0).max(1).prefault(.55),
	letterSpacing: zod.z.number().min(-.05).max(.15).prefault(0),
	lineHeight: zod.z.number().min(1.2).max(2).prefault(1.5),
	density: DensitySchema.prefault("comfortable"),
	iconStyle: IconStyleSchema.prefault("outline")
});
var DashboardPresetIdSchema = zod.z.enum([
	"gamer",
	"minimalist",
	"technical",
	"simple",
	"custom"
]);
var DashboardWidgetTypeSchema = zod.z.enum([
	"score",
	"hardware",
	"ping",
	"last-backup",
	"applied-tweaks",
	"health",
	"shortcuts",
	"clock",
	"notes",
	"game-status",
	"mascot",
	"catalog"
]);
var DashboardWidgetSchema = zod.z.object({
	instanceId: zod.z.string().min(2).max(40).regex(/^[a-z0-9][a-z0-9-]*$/, "ID de instância inválido"),
	type: DashboardWidgetTypeSchema,
	x: zod.z.number().int().min(0).max(11).prefault(0),
	y: zod.z.number().int().min(0).max(100).prefault(0),
	width: zod.z.number().int().min(2).max(12).prefault(4),
	height: zod.z.number().int().min(2).max(10).prefault(3),
	visible: zod.z.boolean().prefault(true)
});
var DashboardSettingsSchema = zod.z.object({
	presetId: DashboardPresetIdSchema.prefault("gamer"),
	editable: zod.z.boolean().prefault(true),
	layout: zod.z.array(DashboardWidgetSchema).max(30).prefault([
		{
			instanceId: "score-main",
			type: "score",
			x: 0,
			y: 0,
			width: 4,
			height: 3
		},
		{
			instanceId: "health-main",
			type: "health",
			x: 4,
			y: 0,
			width: 4,
			height: 3
		},
		{
			instanceId: "backup-main",
			type: "last-backup",
			x: 8,
			y: 0,
			width: 4,
			height: 3
		},
		{
			instanceId: "mascot-main",
			type: "mascot",
			x: 0,
			y: 3,
			width: 4,
			height: 4
		},
		{
			instanceId: "ping-main",
			type: "ping",
			x: 4,
			y: 3,
			width: 4,
			height: 4
		},
		{
			instanceId: "clock-main",
			type: "clock",
			x: 8,
			y: 3,
			width: 4,
			height: 2
		}
	])
}).superRefine((dashboard, context) => {
	const seen = /* @__PURE__ */ new Set();
	for (const widget of dashboard.layout) {
		if (seen.has(widget.instanceId)) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: "Widget duplicado no dashboard",
			path: ["layout"]
		});
		seen.add(widget.instanceId);
		if (widget.x + widget.width > 12) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: "Widget ultrapassa as 12 colunas",
			path: ["layout"]
		});
		if (widget.y + widget.height > 100) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: "Widget fora dos limites verticais",
			path: ["layout"]
		});
	}
});
var TraySettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	minimizeToTray: zod.z.boolean().prefault(true),
	closeToTray: zod.z.boolean().prefault(false),
	startMinimized: zod.z.boolean().prefault(false)
});
var LayoutSettingsSchema = zod.z.object({
	sidebarPosition: SidebarPositionSchema.prefault("left"),
	sidebarCompact: zod.z.boolean().prefault(false),
	navOrder: zod.z.array(NavItemIdSchema).min(1).max(15).refine((items) => new Set(items).size === items.length, "Itens de navegação duplicados").prefault(DEFAULT_NAV_ORDER),
	hiddenNavItems: zod.z.array(NavItemIdSchema).max(15).prefault([]),
	dashboard: DashboardSettingsSchema.prefault({}),
	focusMode: zod.z.boolean().prefault(false),
	tray: TraySettingsSchema.prefault({})
});
var AnimationIntensitySchema = zod.z.enum([
	"off",
	"reduced",
	"normal",
	"exaggerated"
]);
var TransitionStyleSchema = zod.z.enum([
	"fade",
	"slide",
	"zoom",
	"blur"
]);
var SpringStyleSchema = zod.z.enum([
	"soft",
	"elastic",
	"snappy"
]);
var CompletionAnimationSchema = zod.z.enum([
	"confetti",
	"fireworks",
	"glow",
	"none"
]);
var SplashSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	style: zod.z.enum([
		"logo",
		"mascot",
		"minimal"
	]).prefault("mascot"),
	durationMs: zod.z.number().int().min(400).max(8e3).prefault(1600)
});
var SoundSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(false),
	volume: zod.z.number().min(0).max(1).prefault(.4),
	pack: zod.z.enum([
		"soft",
		"digital",
		"none"
	]).prefault("soft")
});
var AnimationSettingsSchema = zod.z.object({
	intensity: AnimationIntensitySchema.prefault("normal"),
	transition: TransitionStyleSchema.prefault("fade"),
	spring: SpringStyleSchema.prefault("soft"),
	splash: SplashSettingsSchema.prefault({}),
	completionAnimation: CompletionAnimationSchema.prefault("confetti"),
	sounds: SoundSettingsSchema.prefault({}),
	ripple: zod.z.boolean().prefault(true),
	elasticSwitches: zod.z.boolean().prefault(true),
	tiltCards: zod.z.boolean().prefault(true),
	animatedCounters: zod.z.boolean().prefault(true),
	respectReducedMotion: zod.z.boolean().prefault(true)
});
var ProfileFrameIdSchema = zod.z.enum([
	"simple",
	"neon",
	"gold",
	"glitch",
	"flame",
	"holographic"
]);
var AvatarSettingsSchema = zod.z.object({
	source: zod.z.enum([
		"initials",
		"local",
		"discord"
	]).prefault("initials"),
	localPath: WindowsAbsolutePathSchema.nullable().prefault(null),
	initials: zod.z.string().min(1).max(2).regex(/^[\p{L}\p{N}]{1,2}$/u, "Iniciais inválidas").prefault("PF")
});
var BannerSettingsSchema = zod.z.object({
	source: zod.z.enum([
		"none",
		"gradient",
		"local"
	]).prefault("gradient"),
	localPath: WindowsAbsolutePathSchema.nullable().prefault(null),
	colors: zod.z.array(HexColorSchema).length(2).prefault(["#8B5CF6", "#22D3EE"])
});
var ProfileCardSettingsSchema = zod.z.object({
	showLevel: zod.z.boolean().prefault(true),
	showAchievements: zod.z.boolean().prefault(true),
	showHardware: zod.z.boolean().prefault(false)
});
var IdentitySettingsSchema = zod.z.object({
	avatar: AvatarSettingsSchema.prefault({}),
	banner: BannerSettingsSchema.prefault({}),
	frame: ProfileFrameIdSchema.prefault("simple"),
	displayTitle: createUserTextSchema(40).prefault(""),
	welcomePhrase: createUserTextSchema(120).prefault(""),
	pcNickname: createUserTextSchema(40).prefault(""),
	card: ProfileCardSettingsSchema.prefault({})
});
var ColorblindFilterSchema = zod.z.enum([
	"none",
	"protanopia",
	"deuteranopia",
	"tritanopia",
	"grayscale"
]);
var MotionPreferenceSchema = zod.z.enum([
	"system",
	"reduce",
	"full"
]);
var ShortcutActionSchema = zod.z.enum([
	"command-palette",
	"open-settings",
	"start-optimization",
	"start-backup",
	"toggle-sidebar",
	"save-current",
	"emergency-rollback",
	"close-dialog",
	"toggle-mascot"
]);
var ACCELERATOR_KEY_PATTERN = /^(?:[A-Z0-9]|F(?:[1-9]|1[0-2])|Escape|Enter|Tab|Space|Backspace|Delete|Home|End|PageUp|PageDown|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Comma|Period|Slash|Backslash|Minus|Equal|BracketLeft|BracketRight|Semicolon|Quote|Backquote)$/;
var ACCELERATOR_MODIFIERS = /* @__PURE__ */ new Set([
	"Ctrl",
	"Alt",
	"Shift",
	"Meta"
]);
var ACCELERATOR_PUNCTUATION_KEYS = /* @__PURE__ */ new Set([
	",",
	".",
	"/",
	"\\",
	"-",
	"=",
	"[",
	"]",
	";",
	"'",
	"`"
]);
function isValidAccelerator(value) {
	const parts = value.split("+");
	const key = parts.pop();
	if (!key) return false;
	if (!ACCELERATOR_KEY_PATTERN.test(key) && !ACCELERATOR_PUNCTUATION_KEYS.has(key)) return false;
	const modifiers = parts;
	if (new Set(modifiers).size !== modifiers.length) return false;
	if (modifiers.some((modifier) => !ACCELERATOR_MODIFIERS.has(modifier))) return false;
	if (modifiers.length === 0) return key === "Escape" || /^F(?:[1-9]|1[0-2])$/.test(key);
	return true;
}
var AcceleratorSchema = zod.z.string().min(1).max(32).refine(isValidAccelerator, "Atalho inválido");
var AccessibilitySettingsSchema = zod.z.object({
	highContrast: zod.z.boolean().prefault(false),
	colorblindFilter: ColorblindFilterSchema.prefault("none"),
	strongFocus: zod.z.boolean().prefault(true),
	largeText: zod.z.boolean().prefault(false),
	keyboardNavigation: zod.z.boolean().prefault(true),
	motionPreference: MotionPreferenceSchema.prefault("system"),
	shortcuts: zod.z.record(ShortcutActionSchema, AcceleratorSchema).prefault({
		"command-palette": "Ctrl+K",
		"open-settings": "Ctrl+,",
		"start-optimization": "Ctrl+Shift+O",
		"start-backup": "Ctrl+Shift+B",
		"toggle-sidebar": "Ctrl+B",
		"save-current": "Ctrl+S",
		"emergency-rollback": "Ctrl+Alt+Shift+R",
		"close-dialog": "Escape",
		"toggle-mascot": "Ctrl+Shift+M"
	})
});
var AppearanceSettingsSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	theme: ThemeSettingsSchema.prefault({}),
	background: BackgroundSettingsSchema.prefault({}),
	typography: TypographySettingsSchema.prefault({}),
	layout: LayoutSettingsSchema.prefault({}),
	animations: AnimationSettingsSchema.prefault({}),
	identity: IdentitySettingsSchema.prefault({}),
	accessibility: AccessibilitySettingsSchema.prefault({})
});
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
// src/shared/automation.ts
/**
* REGRAS AUTOMÁTICAS "SE... ENTÃO"
* -----------------------------------------------------------------------------
* Nunca há scripts livres. Condições e ações são dados validados. Ações só
* podem alternar aparência/energia/perfil de otimização já conhecidos, e uma
* regra só executa depois de habilitada explicitamente pelo usuário.
*/
var HHmmSchema$1 = zod.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
var SsidSchema = zod.z.string().min(1).max(32).refine((value) => !/[\u0000-\u001F\u007F]/.test(value), "SSID inválido");
var AutomationConditionSchema = zod.z.discriminatedUnion("type", [
	zod.z.object({
		type: zod.z.literal("game-running"),
		gameId: GameIdSchema.optional()
	}).strict(),
	zod.z.object({
		type: zod.z.literal("power-source"),
		value: PowerSourceSchema
	}).strict(),
	zod.z.object({
		type: zod.z.literal("time-window"),
		/** 0 = domingo ... 6 = sábado. */
		days: zod.z.array(zod.z.number().int().min(0).max(6)).min(1).max(7).refine((days) => new Set(days).size === days.length, "Dias duplicados"),
		from: HHmmSchema$1,
		to: HHmmSchema$1
	}).strict(),
	zod.z.object({
		type: zod.z.literal("external-monitor"),
		connected: zod.z.boolean()
	}).strict(),
	zod.z.object({
		type: zod.z.literal("network-ssid"),
		ssid: SsidSchema
	}).strict()
]);
var AutomationConditionTypeSchema = zod.z.enum([
	"game-running",
	"power-source",
	"time-window",
	"external-monitor",
	"network-ssid"
]);
var AutomationActionSchema = zod.z.discriminatedUnion("type", [
	zod.z.object({
		type: zod.z.literal("set-power-scheme"),
		scheme: PowerSchemeAliasSchema
	}).strict(),
	zod.z.object({
		type: zod.z.literal("set-appearance-theme"),
		themePresetId: ThemePresetIdSchema
	}).strict(),
	zod.z.object({
		type: zod.z.literal("set-optimization-profile"),
		profileId: OptimizationProfileIdSchema
	}).strict()
]);
var AutomationActionTypeSchema = zod.z.enum([
	"set-power-scheme",
	"set-appearance-theme",
	"set-optimization-profile"
]);
var AutomationMatchModeSchema = zod.z.enum(["all", "any"]);
var AutomationRuleSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	name: createUserTextSchema(60).refine((value) => value.trim().length > 0, "Nome obrigatório"),
	enabled: zod.z.boolean().prefault(false),
	match: AutomationMatchModeSchema.prefault("all"),
	conditions: zod.z.array(AutomationConditionSchema).min(1).max(8),
	actions: zod.z.array(AutomationActionSchema).min(1).max(5),
	cooldownSeconds: zod.z.number().int().min(0).max(86400).prefault(300),
	createdAt: IsoDateTimeSchema,
	updatedAt: IsoDateTimeSchema
}).strict();
var AutomationRuleDraftSchema = AutomationRuleSchema.omit({
	id: true,
	schemaVersion: true,
	createdAt: true,
	updatedAt: true
});
zod.z.object({
	capturedAt: IsoDateTimeSchema,
	powerSource: PowerSourceSchema,
	gameRunningId: GameIdSchema.nullable().prefault(null),
	localTime: HHmmSchema$1,
	/** 0 = domingo ... 6 = sábado. */
	dayOfWeek: zod.z.number().int().min(0).max(6),
	externalMonitorConnected: zod.z.boolean(),
	wifiSsid: SsidSchema.nullable().prefault(null)
}).strict();
var AutomationConditionResultSchema = zod.z.object({
	conditionIndex: zod.z.number().int().nonnegative(),
	type: AutomationConditionTypeSchema,
	matched: zod.z.boolean()
}).strict();
var AutomationActionPlanSchema = zod.z.object({
	actionIndex: zod.z.number().int().nonnegative(),
	type: AutomationActionTypeSchema,
	labelKey: I18nKeySchema
}).strict();
zod.z.object({
	ruleId: UuidSchema,
	ruleName: zod.z.string().max(60),
	matched: zod.z.boolean(),
	conditions: zod.z.array(AutomationConditionResultSchema),
	actions: zod.z.array(AutomationActionPlanSchema),
	evaluatedAt: IsoDateTimeSchema
}).strict();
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
// src/main/cloud/cloudService.ts
var STATE_FILE$2 = "state.json";
var STATE_MAX_BYTES$2 = 131072;
var CLOUD_PROFILE_MAX_BYTES = 5242880;
var CloudStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	enabled: zod.z.boolean(),
	e2eeEnabled: zod.z.literal(true),
	lastSyncedAt: IsoDateTimeSchema.nullable(),
	lastKnownRemoteVersion: zod.z.string().max(80).nullable(),
	conflict: CloudConflictSchema.nullable(),
	updatedAt: IsoDateTimeSchema
}).strict();
function cloudError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function defaultState(now) {
	return {
		schemaVersion: 1,
		enabled: false,
		e2eeEnabled: true,
		lastSyncedAt: null,
		lastKnownRemoteVersion: null,
		conflict: null,
		updatedAt: now
	};
}
function cloudAad(profileId) {
	return `postformat:cloud:payload:v1:${profileId}`;
}
var DefaultCloudService = class {
	directory;
	filePath;
	options;
	clock;
	rest;
	auth;
	profile;
	stateCache = null;
	lastPassphrase = null;
	constructor(options) {
		this.options = options;
		this.directory = node_path.default.join(options.userDataPath, "cloud");
		this.filePath = node_path.default.join(this.directory, STATE_FILE$2);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.rest = options.rest;
		this.auth = options.auth;
		this.profile = options.profile;
	}
	/** Troca de conta/sessão: a frase E2EE nunca sobrevive em memória. */
	clearSensitiveSession() {
		this.lastPassphrase = null;
	}
	async getStatus() {
		const state = await this.loadState();
		const user = await this.auth.getAuthUser().catch(() => null);
		let pendingChanges = state.conflict !== null || state.enabled && !state.lastSyncedAt;
		if (!pendingChanges && state.lastSyncedAt) try {
			pendingChanges = (await this.profile.getActiveProfile()).updatedAt > state.lastSyncedAt;
		} catch {
			pendingChanges = false;
		}
		return CloudSyncStatusSchema.parse({
			configured: this.options.cloudFeatureEnabled && this.options.supabaseEnabled && user?.provider === "discord",
			enabled: state.enabled,
			e2eeEnabled: state.e2eeEnabled,
			lastSyncedAt: state.lastSyncedAt,
			pendingChanges,
			conflict: state.conflict
		});
	}
	async configure(rawSettings) {
		const settings = CloudConfigurationSchema.parse(rawSettings);
		if (!settings.e2eeEnabled) throw cloudError("VALIDATION", "errors.cloud.e2eeRequired");
		const state = await this.loadState();
		const next = CloudStateSchema.parse({
			...state,
			enabled: settings.enabled,
			conflict: settings.enabled ? state.conflict : null,
			e2eeEnabled: true,
			updatedAt: this.clock.now().toISOString()
		});
		await this.persistState(next);
		if (!settings.enabled) this.lastPassphrase = null;
		return this.getStatus();
	}
	async sync(rawRequest) {
		const request = CloudSyncRequestSchema.parse(rawRequest);
		const state = await this.loadState();
		const [user, token] = await Promise.all([this.auth.getAuthUser().catch(() => null), this.auth.getAccessToken().catch(() => null)]);
		if (!this.options.cloudFeatureEnabled || !this.options.supabaseEnabled || !state.enabled || user?.provider !== "discord" || !token) return this.failed("errors.cloud.notConfigured");
		if (!request.e2eePassphrase) return this.failed("errors.cloud.passphraseRequired");
		let profile;
		try {
			profile = await this.profile.getActiveProfile();
		} catch (cause) {
			return this.failed(cause instanceof AppErrorException ? cause.appError.messageKey : "errors.profile.locked");
		}
		if (profile.id !== request.profileId) return this.failed("errors.cloud.profileMismatch");
		try {
			const remote = await this.rest.getProfile(token, user.id, profile.id);
			if (this.hasConflict(state, remote, profile)) {
				const conflict = CloudConflictSchema.parse({
					id: (0, node_crypto.randomUUID)(),
					profileId: profile.id,
					localUpdatedAt: profile.updatedAt,
					remoteUpdatedAt: remote?.updated_at ?? profile.updatedAt,
					externalDeviceLabel: remote?.device_label ?? null
				});
				const next = CloudStateSchema.parse({
					...state,
					conflict,
					updatedAt: this.clock.now().toISOString()
				});
				this.lastPassphrase = request.e2eePassphrase;
				await this.persistState(next);
				return CloudSyncResultSchema.parse({
					syncedAt: null,
					status: "conflict",
					conflict,
					messageKey: "cloud.sync.conflict"
				});
			}
			const revision = (remote?.revision ?? 0) + 1;
			const now = this.clock.now().toISOString();
			const envelope = await this.encryptProfile(profile, request.e2eePassphrase, now);
			await this.rest.upsertProfile(token, {
				userId: user.id,
				profileId: profile.id,
				revision,
				appVersion: this.options.appVersion,
				deviceLabel: null,
				encryptedPayload: envelope,
				updatedAt: now
			});
			const next = CloudStateSchema.parse({
				...state,
				lastSyncedAt: now,
				lastKnownRemoteVersion: String(revision),
				conflict: null,
				updatedAt: now
			});
			this.lastPassphrase = request.e2eePassphrase;
			await this.persistState(next);
			this.options.logger?.info("cloud.sync_succeeded", { revision });
			return CloudSyncResultSchema.parse({
				syncedAt: now,
				status: "succeeded",
				conflict: null,
				messageKey: "cloud.sync.succeeded"
			});
		} catch (cause) {
			this.options.logger?.warn("cloud.sync_failed");
			return this.failed(cause instanceof AppErrorException ? cause.appError.messageKey : "errors.cloud.syncFailed");
		}
	}
	async resolveConflict(rawRequest) {
		const request = ResolveCloudConflictRequestSchema.parse(rawRequest);
		const resolution = CloudConflictResolutionSchema.parse(request.resolution);
		const state = await this.loadState();
		if (!state.conflict || state.conflict.id !== request.conflictId) throw cloudError("NOT_FOUND", "errors.cloud.conflictNotFound");
		const [user, token] = await Promise.all([this.auth.getAuthUser().catch(() => null), this.auth.getAccessToken().catch(() => null)]);
		if (user?.provider !== "discord" || !token) return this.failed("errors.cloud.notConfigured");
		if (!this.lastPassphrase) return this.failed("errors.cloud.passphraseRequired");
		try {
			const remote = await this.rest.getProfile(token, user.id, state.conflict.profileId);
			if (!remote) {
				const next = CloudStateSchema.parse({
					...state,
					conflict: null,
					updatedAt: this.clock.now().toISOString()
				});
				await this.persistState(next);
				return CloudSyncResultSchema.parse({
					syncedAt: null,
					status: "succeeded",
					conflict: null,
					messageKey: "cloud.conflict.remoteMissing"
				});
			}
			if (resolution === "use-local") {
				const profile = await this.profile.getActiveProfile();
				const revision = remote.revision + 1;
				const now = this.clock.now().toISOString();
				const envelope = await this.encryptProfile(profile, this.lastPassphrase, now);
				await this.rest.upsertProfile(token, {
					userId: user.id,
					profileId: profile.id,
					revision,
					appVersion: this.options.appVersion,
					deviceLabel: null,
					encryptedPayload: envelope,
					updatedAt: now
				});
				const next = CloudStateSchema.parse({
					...state,
					lastSyncedAt: now,
					lastKnownRemoteVersion: String(revision),
					conflict: null,
					updatedAt: now
				});
				await this.persistState(next);
				return CloudSyncResultSchema.parse({
					syncedAt: now,
					status: "succeeded",
					conflict: null,
					messageKey: "cloud.conflict.localKept"
				});
			}
			const remoteProfile = await this.decryptProfile(remote, this.lastPassphrase);
			await this.profile.importRemoteProfile(remoteProfile, resolution === "use-remote" ? "replace" : "keep-both");
			const now = this.clock.now().toISOString();
			const next = CloudStateSchema.parse({
				...state,
				lastSyncedAt: now,
				lastKnownRemoteVersion: String(remote.revision),
				conflict: null,
				updatedAt: now
			});
			await this.persistState(next);
			return CloudSyncResultSchema.parse({
				syncedAt: now,
				status: "succeeded",
				conflict: null,
				messageKey: resolution === "use-remote" ? "cloud.conflict.remoteApplied" : "cloud.conflict.keptBoth"
			});
		} catch (cause) {
			this.options.logger?.warn("cloud.conflict_resolve_failed");
			return this.failed(cause instanceof AppErrorException ? cause.appError.messageKey : "errors.cloud.conflictFailed");
		}
	}
	async wipeCloud() {
		const [user, token] = await Promise.all([this.auth.getAuthUser().catch(() => null), this.auth.getAccessToken().catch(() => null)]);
		if (user?.provider !== "discord" || !token) throw cloudError("PERMISSION_DENIED", "errors.cloud.notConfigured");
		await this.rest.deleteProfiles(token, user.id);
		const state = await this.loadState();
		await this.persistState(CloudStateSchema.parse({
			...state,
			enabled: false,
			lastSyncedAt: null,
			lastKnownRemoteVersion: null,
			conflict: null,
			updatedAt: this.clock.now().toISOString()
		}));
		this.lastPassphrase = null;
		this.options.logger?.info("cloud.cloud_wiped");
	}
	async createShare(_request) {
		throw cloudError("UNSUPPORTED", "errors.cloud.sharesUnsupported");
	}
	async revokeShare(_shareId) {
		throw cloudError("UNSUPPORTED", "errors.cloud.sharesUnsupported");
	}
	async listShares() {
		return [];
	}
	hasConflict(state, remote, profile) {
		if (!remote) return false;
		if (state.lastKnownRemoteVersion === null) return new Date(remote.updated_at).getTime() > new Date(profile.updatedAt).getTime();
		return String(remote.revision) !== state.lastKnownRemoteVersion;
	}
	async encryptProfile(profile, passphrase, updatedAt) {
		const snapshot = this.profile.sanitizeForTransfer(profile);
		const serialized = JSON.stringify(snapshot);
		if (Buffer.byteLength(serialized, "utf8") > CLOUD_PROFILE_MAX_BYTES) throw cloudError("VALIDATION", "errors.cloud.profileTooLarge");
		const kdf = createKdf();
		const payload = encryptAesGcm(await deriveKey(passphrase, kdf), serialized, cloudAad(profile.id));
		return CloudProfileEnvelopeSchema.parse({
			format: "postformat-cloud-profile",
			version: 1,
			profileId: profile.id,
			appVersion: this.options.appVersion,
			updatedAt,
			kdf,
			payload
		});
	}
	async decryptProfile(remote, passphrase) {
		try {
			if (remote.encrypted_payload.profileId !== remote.profile_id) throw new Error("envelope profile id mismatch");
			const key = await deriveKey(passphrase, remote.encrypted_payload.kdf);
			const profile = ProfileSchema.parse(JSON.parse(decryptAesGcm(key, remote.encrypted_payload.payload).toString("utf8")));
			if (profile.id !== remote.profile_id) throw new Error("profile id mismatch");
			return profile;
		} catch {
			throw cloudError("PERMISSION_DENIED", "errors.cloud.decryptFailed");
		}
	}
	failed(messageKey) {
		return CloudSyncResultSchema.parse({
			syncedAt: null,
			status: "failed",
			conflict: null,
			messageKey
		});
	}
	async loadState() {
		if (this.stateCache) return this.stateCache;
		const raw = await readJsonFile(this.filePath, STATE_MAX_BYTES$2).catch(() => null);
		const parsed = CloudStateSchema.safeParse(raw);
		this.stateCache = parsed.success ? parsed.data : defaultState(this.clock.now().toISOString());
		return this.stateCache;
	}
	async persistState(state) {
		const parsed = CloudStateSchema.parse(state);
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		this.stateCache = parsed;
	}
};
// src/main/cloud/supabaseCloudRest.ts
var CloudProfileRowSchema = zod.z.object({
	user_id: UuidSchema,
	profile_id: UuidSchema,
	revision: zod.z.number().int().positive(),
	app_version: zod.z.string().min(1).max(40),
	device_label: zod.z.string().max(60).nullable(),
	encrypted_payload: CloudProfileEnvelopeSchema,
	created_at: zod.z.string().datetime(),
	updated_at: zod.z.string().datetime()
}).strict();
function restError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "NETWORK"
	}));
}
var SupabaseCloudRest = class {
	baseUrl;
	anonKey;
	fetchImpl;
	timeoutMs;
	constructor(options) {
		const url = new URL(options.supabaseUrl);
		if (url.protocol !== "https:") throw restError("VALIDATION", "errors.cloud.invalidSupabaseUrl");
		this.baseUrl = `${url.origin}/rest/v1/cloud_profiles`;
		this.anonKey = options.anonKey;
		this.fetchImpl = options.fetch ?? fetch;
		this.timeoutMs = options.timeoutMs ?? 2e4;
	}
	async getProfile(accessToken, userId, profileId) {
		const query = new URLSearchParams({
			select: "user_id,profile_id,revision,app_version,device_label,encrypted_payload,created_at,updated_at",
			user_id: `eq.${userId}`,
			profile_id: `eq.${profileId}`,
			limit: "1"
		});
		const raw = await (await this.request(`${this.baseUrl}?${query.toString()}`, accessToken, { method: "GET" })).json();
		if (!Array.isArray(raw)) return null;
		if (raw.length === 0) return null;
		const parsed = CloudProfileRowSchema.safeParse(raw[0]);
		if (!parsed.success) throw restError("IO", "errors.cloud.invalidRemoteRow");
		return parsed.data;
	}
	async upsertProfile(accessToken, row) {
		const raw = await (await this.request(`${this.baseUrl}?on_conflict=user_id,profile_id`, accessToken, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Prefer: "resolution=merge-duplicates,return=representation"
			},
			body: JSON.stringify([{
				user_id: row.userId,
				profile_id: row.profileId,
				revision: row.revision,
				app_version: row.appVersion,
				device_label: row.deviceLabel,
				encrypted_payload: row.encryptedPayload,
				updated_at: row.updatedAt
			}])
		})).json();
		const candidate = Array.isArray(raw) ? raw[0] : raw;
		const parsed = CloudProfileRowSchema.safeParse(candidate);
		if (!parsed.success) throw restError("IO", "errors.cloud.invalidRemoteRow");
		return parsed.data;
	}
	async deleteProfiles(accessToken, userId) {
		const query = new URLSearchParams({ user_id: `eq.${userId}` });
		await this.request(`${this.baseUrl}?${query.toString()}`, accessToken, {
			method: "DELETE",
			headers: { Prefer: "return=minimal" }
		});
	}
	async request(url, accessToken, init) {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
		timeout.unref?.();
		try {
			const response = await this.fetchImpl(url, {
				...init,
				signal: controller.signal,
				redirect: "error",
				headers: {
					apikey: this.anonKey,
					Authorization: `Bearer ${accessToken}`,
					...init.headers ?? {}
				}
			});
			if (response.status === 401 || response.status === 403) throw restError("PERMISSION_DENIED", "errors.cloud.permissionDenied");
			if (!response.ok) throw restError("NETWORK", "errors.cloud.requestFailed");
			return response;
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw restError("NETWORK", "errors.cloud.requestFailed");
		} finally {
			clearTimeout(timeout);
		}
	}
};
var TweakOperationKindSchema = zod.z.enum([
	"registrySet",
	"registryDelete",
	"registryDeleteKey",
	"serviceStartType",
	"scheduledTaskState",
	"appxRemove",
	"powercfgSetting",
	"powercfgScheme",
	"powercfgHibernate",
	"netAdapterProperty",
	"tcpInterfaceSetting",
	"netAdapterPowerManagement",
	"dnsServers",
	"fileCleanup",
	"startupItemState"
]);
var RegistryHiveSchema = zod.z.enum([
	"HKLM",
	"HKCU",
	"HKCR",
	"HKU",
	"HKCC"
]);
/** Caminho relativo ao hive. A allowlist de prefixos é aplicada no main/helper. */
var RegistryKeyPathSchema = zod.z.string().min(1).max(512).regex(/^[A-Za-z0-9 _.\-{}(),%]+(?:\\[A-Za-z0-9 _.\-{}(),%]+)*$/, "Caminho de registro inválido");
var RegistryValueNameSchema = zod.z.string().max(255).regex(/^[A-Za-z0-9 _.\-{}(),%@+~#]*$/, "Nome de valor de registro inválido");
var RegistryValueSchema = zod.z.discriminatedUnion("type", [
	zod.z.object({
		type: zod.z.literal("REG_SZ"),
		data: zod.z.string().max(8192)
	}).strict(),
	zod.z.object({
		type: zod.z.literal("REG_EXPAND_SZ"),
		data: zod.z.string().max(8192)
	}).strict(),
	zod.z.object({
		type: zod.z.literal("REG_DWORD"),
		data: zod.z.number().int().min(0).max(4294967295)
	}).strict(),
	zod.z.object({
		type: zod.z.literal("REG_QWORD"),
		/** Decimal como string para não perder precisão. */
		data: zod.z.string().regex(/^\d{1,20}$/).refine((value) => BigInt(value) <= 18446744073709551615n, "Valor QWORD fora do intervalo de 64 bits")
	}).strict(),
	zod.z.object({
		type: zod.z.literal("REG_BINARY"),
		/** Hexadecimal sem separadores, quantidade par de caracteres. */
		data: zod.z.string().max(16384).regex(/^(?:[0-9A-Fa-f]{2})*$/)
	}).strict(),
	zod.z.object({
		type: zod.z.literal("REG_MULTI_SZ"),
		data: zod.z.array(zod.z.string().max(1024)).max(64)
	}).strict()
]);
var RegistrySetOperationSchema = zod.z.object({
	kind: zod.z.literal("registrySet"),
	hive: RegistryHiveSchema,
	key: RegistryKeyPathSchema,
	valueName: RegistryValueNameSchema,
	value: RegistryValueSchema
}).strict();
/** Remove somente um valor. Exclusão recursiva de chave não é permitida. */
var RegistryDeleteOperationSchema = zod.z.object({
	kind: zod.z.literal("registryDelete"),
	hive: RegistryHiveSchema,
	key: RegistryKeyPathSchema,
	valueName: RegistryValueNameSchema
}).strict();
/**
* Remoção de chave folha. O helper verifica que a chave não possui subchaves
* antes de removê-la; a allowlist específica de exclusão de chaves é separada
* da allowlist de escrita de valores.
*/
var RegistryDeleteKeyOperationSchema = zod.z.object({
	kind: zod.z.literal("registryDeleteKey"),
	hive: RegistryHiveSchema,
	key: RegistryKeyPathSchema
}).strict();
var ServiceStartTypeSchema = zod.z.enum([
	"auto",
	"delayed-auto",
	"demand",
	"disabled"
]);
var ServiceNameSchema = zod.z.string().min(1).max(256).regex(/^[A-Za-z0-9_.-]+$/);
var ServiceStartTypeOperationSchema = zod.z.object({
	kind: zod.z.literal("serviceStartType"),
	serviceName: ServiceNameSchema,
	startType: ServiceStartTypeSchema
}).strict();
var ScheduledTaskPathSchema = zod.z.string().min(4).max(512).regex(/^\\(?:[A-Za-z0-9 _.\-{}()]+\\)*[A-Za-z0-9 _.\-{}()]+$/, "Caminho de tarefa agendada inválido");
var ScheduledTaskStateOperationSchema = zod.z.object({
	kind: zod.z.literal("scheduledTaskState"),
	taskPath: ScheduledTaskPathSchema,
	state: zod.z.enum(["enabled", "disabled"])
}).strict();
var AppxPackageNameSchema = zod.z.string().min(2).max(200).regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, "Nome de pacote Appx inválido");
var AppxRemoveOperationSchema = zod.z.object({
	kind: zod.z.literal("appxRemove"),
	packageName: AppxPackageNameSchema,
	removeProvisioned: zod.z.boolean()
}).strict();
var PowercfgValueSchema = zod.z.number().int().min(0).max(4294967295);
var PowercfgSettingOperationSchema = zod.z.object({
	kind: zod.z.literal("powercfgSetting"),
	subgroupGuid: GuidSchema,
	settingGuid: GuidSchema,
	/**
	* Ambos são obrigatórios para manter a operação simples e determinística.
	* Em desktops o valor DC continua existindo no esquema de energia ativo.
	*/
	valueAc: PowercfgValueSchema,
	valueDc: PowercfgValueSchema
}).strict();
var PowerSchemeTargetSchema = zod.z.union([zod.z.enum([
	"balanced",
	"high-performance",
	"power-saver",
	"ultimate-performance"
]), GuidSchema]);
/** GUIDs estáveis dos planos internos do Windows. */
var POWER_SCHEME_ALIAS_GUIDS = Object.freeze({
	balanced: "381b4222-f694-41f0-9685-ff5bb260df2e",
	"high-performance": "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c",
	"power-saver": "a1841308-3541-4fab-bc81-f71556f20b4a",
	"ultimate-performance": "e9a42b02-d5df-448d-aa00-03f14749eb61"
});
/** Resolve um alias conhecido para GUID; GUIDs explícitos são normalizados. */
function resolvePowerSchemeGuid(target) {
	if (target in POWER_SCHEME_ALIAS_GUIDS) return POWER_SCHEME_ALIAS_GUIDS[target];
	return target.toLowerCase();
}
var PowercfgSchemeOperationSchema = zod.z.object({
	kind: zod.z.literal("powercfgScheme"),
	scheme: PowerSchemeTargetSchema
}).strict();
var PowercfgHibernateOperationSchema = zod.z.object({
	kind: zod.z.literal("powercfgHibernate"),
	enabled: zod.z.boolean()
}).strict();
var NetworkInterfaceKindSchema = zod.z.enum([
	"ethernet",
	"wifi",
	"vpn",
	"loopback",
	"other"
]);
var NetworkInterfaceSelectorSchema = zod.z.discriminatedUnion("mode", [zod.z.object({
	mode: zod.z.literal("interface-guid"),
	interfaceGuid: GuidSchema
}).strict(), zod.z.object({
	mode: zod.z.literal("active"),
	kinds: zod.z.array(NetworkInterfaceKindSchema).min(1).max(5).prefault(["ethernet", "wifi"])
}).strict()]);
var AdapterPropertyKeywordSchema = zod.z.string().min(1).max(128).regex(/^\*?[A-Za-z0-9_.-]+$/, "Propriedade de adaptador inválida");
var NetAdapterPropertyOperationSchema = zod.z.object({
	kind: zod.z.literal("netAdapterProperty"),
	selector: NetworkInterfaceSelectorSchema,
	registryKeyword: AdapterPropertyKeywordSchema,
	/** Somente propriedades expostas pelo driver são aceitas pelo serviço. */
	value: zod.z.string().max(128)
}).strict();
var TcpInterfaceSettingOperationSchema = zod.z.object({
	kind: zod.z.literal("tcpInterfaceSetting"),
	selector: NetworkInterfaceSelectorSchema,
	nagleEnabled: zod.z.boolean()
}).strict();
var NetAdapterPowerManagementOperationSchema = zod.z.object({
	kind: zod.z.literal("netAdapterPowerManagement"),
	selector: NetworkInterfaceSelectorSchema,
	powerSavingEnabled: zod.z.boolean()
}).strict();
var DnsServersOperationSchema = zod.z.object({
	kind: zod.z.literal("dnsServers"),
	selector: NetworkInterfaceSelectorSchema,
	/** Array vazio = DNS automático (DHCP). */
	servers: zod.z.array(IpAddressSchema).max(4)
}).strict();
var CleanupTargetSchema = zod.z.enum([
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
/**
* Limpeza só aceita alvos simbólicos conhecidos. Caminhos são resolvidos no
* main, nunca vindos do catálogo. A limpeza de caches é IRREVERSÍVEL por
* natureza, mas sempre exige prévia com tamanho e confirmação.
*/
var FileCleanupOperationSchema = zod.z.object({
	kind: zod.z.literal("fileCleanup"),
	targets: zod.z.array(CleanupTargetSchema).min(1).max(CleanupTargetSchema.options.length).refine((targets) => new Set(targets).size === targets.length, "Alvo duplicado"),
	olderThanDays: zod.z.number().int().min(0).max(3650).prefault(0)
}).strict();
var StartupItemSourceSchema = zod.z.enum(["registry-run", "startup-folder"]);
var StartupItemScopeSchema = zod.z.enum(["user", "machine"]);
var StartupItemIdentifierSchema = zod.z.string().min(1).max(255).regex(/^[^\\/:*?"<>|\u0000-\u001F]+$/, "Identificador de inicialização inválido").refine((value) => value !== "." && value !== "..", "Identificador de inicialização reservado");
var StartupItemStateOperationSchema = zod.z.object({
	kind: zod.z.literal("startupItemState"),
	source: StartupItemSourceSchema,
	scope: StartupItemScopeSchema,
	identifier: StartupItemIdentifierSchema,
	enabled: zod.z.boolean()
}).strict();
var TweakOperationSchema = zod.z.discriminatedUnion("kind", [
	RegistrySetOperationSchema,
	RegistryDeleteOperationSchema,
	RegistryDeleteKeyOperationSchema,
	ServiceStartTypeOperationSchema,
	ScheduledTaskStateOperationSchema,
	AppxRemoveOperationSchema,
	PowercfgSettingOperationSchema,
	PowercfgSchemeOperationSchema,
	PowercfgHibernateOperationSchema,
	NetAdapterPropertyOperationSchema,
	TcpInterfaceSettingOperationSchema,
	NetAdapterPowerManagementOperationSchema,
	DnsServersOperationSchema,
	FileCleanupOperationSchema,
	StartupItemStateOperationSchema
]);
/**
* Operação interna de restauração de Appx. Não é aceita em catálogo; existe
* apenas para o revert de um app removido pelo PostFormat.
*/
var AppxRestoreOperationSchema = zod.z.object({
	kind: zod.z.literal("appxRestore"),
	packageFullName: zod.z.string().min(3).max(300).regex(/^[A-Za-z0-9][A-Za-z0-9._~-]*$/),
	packageFamilyName: zod.z.string().min(3).max(300).regex(/^[A-Za-z0-9._-]+$/).optional(),
	installLocation: zod.z.string().min(3).max(4096)
}).strict();
zod.z.union([TweakOperationSchema, AppxRestoreOperationSchema]);
var TweakCategorySchema = zod.z.enum([
	"privacy",
	"debloat",
	"performance",
	"gaming",
	"input",
	"network",
	"storage",
	"startup",
	"services",
	"interface"
]);
var TweakRequirementSchema = zod.z.enum([
	"hags",
	"battery-present",
	"ac-power",
	"wifi-adapter",
	"ethernet-adapter",
	"dedicated-gpu",
	"integrated-gpu",
	"multiple-gpus"
]);
/** Arrays vazios significam "qualquer". */
var TweakCompatibilitySchema = zod.z.object({
	windowsVersions: zod.z.array(WindowsVersionSchema).max(2).prefault([]),
	minBuild: zod.z.number().int().min(7600).max(99999).optional(),
	maxBuild: zod.z.number().int().min(7600).max(99999).optional(),
	editions: zod.z.array(WindowsEditionSchema).max(6).prefault([]),
	deviceTypes: zod.z.array(DeviceTypeSchema).max(2).prefault([]),
	diskTypes: zod.z.array(DiskKindSchema).max(4).prefault([]),
	gpuVendors: zod.z.array(GpuVendorSchema).max(5).prefault([]),
	requirements: zod.z.array(TweakRequirementSchema).max(8).prefault([])
});
var TweakDescriptionSchema = zod.z.object({
	whatItDoes: LocalizedTextSchema,
	gains: LocalizedTextSchema,
	loses: LocalizedTextSchema
}).strict();
var TweakDefinitionSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: StableIdSchema,
	name: LocalizedTextSchema,
	summary: LocalizedTextSchema,
	description: TweakDescriptionSchema,
	category: TweakCategorySchema,
	risk: RiskLevelSchema,
	effect: EffectLevelSchema,
	requiresRestart: zod.z.boolean(),
	requiresElevation: zod.z.boolean(),
	compatibility: TweakCompatibilitySchema.prefault({}),
	operations: zod.z.array(TweakOperationSchema).min(1).max(20),
	recommendedFor: zod.z.array(OptimizationProfileIdSchema).max(5).prefault([]),
	tags: zod.z.array(StableIdSchema).max(12).prefault([]),
	/**
	* Identifica alternativas mutuamente exclusivas (por exemplo, provedores de
	* DNS). O validador não trata duas alternativas do mesmo grupo como
	* conflito acidental.
	*/
	alternativesGroup: StableIdSchema.optional(),
	irreversible: zod.z.boolean().prefault(false)
}).strict().superRefine((tweak, context) => {
	if (tweak.operations.some((operation) => operation.kind === "fileCleanup") && !tweak.irreversible) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		path: ["irreversible"],
		message: "Tweaks que apagam arquivos precisam ser marcados como irreversíveis"
	});
});
var TweakStatusSchema = zod.z.enum([
	"applied",
	"not-applied",
	"partial",
	"not-supported",
	"unknown"
]);
var TweakCompatibilityIssueCodeSchema = zod.z.enum([
	"windows-version",
	"build",
	"edition",
	"device-type",
	"disk-type",
	"gpu-vendor",
	"requirement",
	"kill-switch",
	"catalog-unknown",
	"state-unknown",
	"unsupported-operation",
	"not-restorable",
	"security-blocked"
]);
var TweakCompatibilityIssueSchema = zod.z.object({
	code: TweakCompatibilityIssueCodeSchema,
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var TweakCompatibilityResultSchema = zod.z.object({
	supported: zod.z.boolean(),
	issues: zod.z.array(TweakCompatibilityIssueSchema)
}).strict();
var TweakKillSwitchSchema = zod.z.object({
	reason: LocalizedTextSchema,
	killedAt: IsoDateTimeSchema,
	replacementTweakId: StableIdSchema.optional()
}).strict();
var TweakViewSchema = zod.z.object({
	definition: TweakDefinitionSchema,
	status: TweakStatusSchema,
	compatibility: TweakCompatibilityResultSchema,
	appliedAt: IsoDateTimeSchema.optional(),
	lastCheckedAt: IsoDateTimeSchema.optional(),
	drift: zod.z.boolean().prefault(false),
	killSwitch: TweakKillSwitchSchema.optional()
}).strict();
var TweakOperationCheckStatusSchema = zod.z.enum([
	"matches",
	"differs",
	"unknown",
	"not-applicable"
]);
var TweakDisplayValueSchema = zod.z.object({
	exists: zod.z.boolean(),
	display: zod.z.string().max(500)
}).strict();
var TweakCheckDetailSchema = zod.z.object({
	operationIndex: zod.z.number().int().nonnegative(),
	operationKind: TweakOperationKindSchema,
	status: TweakOperationCheckStatusSchema,
	current: TweakDisplayValueSchema.optional(),
	expected: TweakDisplayValueSchema.optional(),
	messageKey: I18nKeySchema.optional()
}).strict();
var TweakCheckResultSchema = zod.z.object({
	tweakId: StableIdSchema,
	status: TweakStatusSchema,
	compatibility: TweakCompatibilityResultSchema,
	details: zod.z.array(TweakCheckDetailSchema),
	checkedAt: IsoDateTimeSchema
}).strict();
/**
* Forma canônica do estado de um alvo. É fechada e serializável para que:
* - o snapshot possa ser persistido e auditado;
* - o rollback seja derivado sem guardar comandos;
* - o renderer nunca receba uma operação executável.
*/
var NetworkAdapterPropertyStateEntrySchema = zod.z.object({
	interfaceGuid: GuidSchema,
	exists: zod.z.boolean(),
	value: zod.z.string().max(512).optional()
}).strict();
var TcpInterfaceStateEntrySchema = zod.z.object({
	interfaceGuid: GuidSchema,
	exists: zod.z.boolean(),
	/** false = Nagle desabilitado; ausente = estado não confiável. */
	nagleEnabled: zod.z.boolean().optional(),
	tcpAckFrequency: zod.z.number().int().min(0).max(4294967295).optional(),
	tcpNoDelay: zod.z.number().int().min(0).max(4294967295).optional(),
	tcpDelAckTicks: zod.z.number().int().min(0).max(4294967295).optional()
}).strict();
var NetworkAdapterPowerStateEntrySchema = zod.z.object({
	interfaceGuid: GuidSchema,
	exists: zod.z.boolean(),
	/** true = o Windows pode desligar o adaptador para economizar energia. */
	powerSavingEnabled: zod.z.boolean().optional()
}).strict();
var DnsAdapterStateEntrySchema = zod.z.object({
	interfaceGuid: GuidSchema,
	exists: zod.z.boolean(),
	automatic: zod.z.boolean(),
	ipv4Servers: zod.z.array(IpAddressSchema).max(8).prefault([]),
	ipv6Servers: zod.z.array(IpAddressSchema).max(8).prefault([])
}).strict();
var TweakOperationStateSchema = zod.z.discriminatedUnion("kind", [
	zod.z.object({
		kind: zod.z.literal("registry-value"),
		keyExists: zod.z.boolean(),
		valueExists: zod.z.boolean(),
		value: RegistryValueSchema.optional(),
		/** Tipo desconhecido encontrado no sistema; impede rollback fiel. */
		unknownValueType: zod.z.string().max(40).optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("registry-key"),
		exists: zod.z.boolean(),
		hasSubKeys: zod.z.boolean(),
		valueCount: zod.z.number().int().nonnegative(),
		defaultValue: RegistryValueSchema.optional(),
		unknownValueType: zod.z.string().max(40).optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("service"),
		exists: zod.z.boolean(),
		startType: ServiceStartTypeSchema.optional(),
		rawStart: zod.z.number().int().min(0).max(10).optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("scheduled-task"),
		exists: zod.z.boolean(),
		state: zod.z.enum([
			"enabled",
			"disabled",
			"unknown"
		]).optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("powercfg-setting"),
		exists: zod.z.boolean(),
		valueAc: zod.z.number().int().min(0).max(4294967295).optional(),
		valueDc: zod.z.number().int().min(0).max(4294967295).optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("powercfg-scheme"),
		schemeGuid: GuidSchema.optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("hibernate"),
		/** null/ausente significa que não foi possível determinar. */
		enabled: zod.z.boolean().optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("network-adapter-property"),
		adapters: zod.z.array(NetworkAdapterPropertyStateEntrySchema).max(32)
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("tcp-interface"),
		adapters: zod.z.array(TcpInterfaceStateEntrySchema).max(32)
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("network-adapter-power"),
		adapters: zod.z.array(NetworkAdapterPowerStateEntrySchema).max(32)
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("dns-servers"),
		adapters: zod.z.array(DnsAdapterStateEntrySchema).max(32)
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("startup-item"),
		exists: zod.z.boolean(),
		enabled: zod.z.boolean().optional(),
		/** Valor bruto de StartupApproved, em hexadecimal, quando existir. */
		approvalValue: zod.z.string().max(256).regex(/^(?:[0-9A-Fa-f]{2})*$/).optional()
	}).strict(),
	zod.z.object({
		kind: zod.z.literal("unsupported"),
		reason: zod.z.enum([
			"operation-unsupported",
			"inspection-failed",
			"value-type-unsupported",
			"invalid-output"
		])
	}).strict()
]);
var PlannedChangeSchema = zod.z.object({
	tweakId: StableIdSchema,
	operationIndex: zod.z.number().int().nonnegative(),
	operationKind: TweakOperationKindSchema,
	targetLabel: zod.z.string().max(300),
	before: TweakDisplayValueSchema,
	after: TweakDisplayValueSchema,
	requiresElevation: zod.z.boolean(),
	reversible: zod.z.boolean()
}).strict();
var UnsupportedTweakSchema = zod.z.object({
	tweakId: StableIdSchema,
	issues: zod.z.array(TweakCompatibilityIssueSchema)
}).strict();
var RestorePointPlanSchema = zod.z.enum([
	"will-attempt",
	"recently-created",
	"disabled-by-user"
]);
var TweakPreviewSchema = zod.z.object({
	createdAt: IsoDateTimeSchema,
	changes: zod.z.array(PlannedChangeSchema),
	unsupported: zod.z.array(UnsupportedTweakSchema),
	requiresRestart: zod.z.boolean(),
	requiresElevation: zod.z.boolean(),
	irreversibleTweakIds: zod.z.array(StableIdSchema),
	restorePointPlan: RestorePointPlanSchema
}).strict();
var TweakApplySourceSchema = zod.z.enum([
	"manual",
	"smart-mode",
	"automation",
	"import"
]);
var TweakApplyOptionsSchema = zod.z.object({
	dryRun: zod.z.boolean().prefault(false),
	createRestorePoint: zod.z.boolean().prefault(true),
	/** Risco "avançado" exige aceite explícito adicional. */
	allowAdvanced: zod.z.boolean().prefault(false),
	source: TweakApplySourceSchema.prefault("manual"),
	profileId: UuidSchema.optional()
}).strict();
var TweakBatchActionSchema = zod.z.enum([
	"apply",
	"revert",
	"undo-batch",
	"undo-all"
]);
var TweakBatchStepStatusSchema = zod.z.enum([
	"planned",
	"applied",
	"reverted",
	"skipped",
	"failed"
]);
var TweakBatchStepSchema = zod.z.object({
	tweakId: StableIdSchema,
	status: TweakBatchStepStatusSchema,
	messageKey: I18nKeySchema.optional(),
	error: AppErrorSchema.optional(),
	durationMs: zod.z.number().nonnegative().optional()
}).strict();
var RestorePointOutcomeSchema = zod.z.object({
	attempted: zod.z.boolean(),
	created: zod.z.boolean(),
	skippedBecauseRecent: zod.z.boolean().prefault(false),
	error: AppErrorSchema.optional()
}).strict();
var TweakBatchResultSchema = zod.z.object({
	batchId: UuidSchema,
	action: TweakBatchActionSchema,
	dryRun: zod.z.boolean(),
	steps: zod.z.array(TweakBatchStepSchema),
	success: zod.z.boolean(),
	rolledBack: zod.z.boolean(),
	restorePoint: RestorePointOutcomeSchema.optional(),
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema
}).strict();
var TweakHistoryEntrySchema = zod.z.object({
	id: UuidSchema,
	batchId: UuidSchema,
	action: TweakBatchActionSchema,
	tweakIds: zod.z.array(StableIdSchema),
	status: zod.z.enum([
		"succeeded",
		"failed",
		"rolled-back",
		"partial"
	]),
	createdAt: IsoDateTimeSchema,
	error: AppErrorSchema.optional()
}).strict();
var TweakSnapshotEntrySchema = zod.z.object({
	operationIndex: zod.z.number().int().nonnegative(),
	operation: TweakOperationSchema,
	capturedAt: IsoDateTimeSchema,
	/**
	* Estado imediatamente anterior à aplicação. O rollback é calculado a
	* partir dele, nunca de um comando guardado.
	*/
	previous: TweakOperationStateSchema,
	restorable: zod.z.boolean()
}).strict();
var TweakSnapshotSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	batchId: UuidSchema,
	tweakId: StableIdSchema,
	appVersion: SemverSchema,
	createdAt: IsoDateTimeSchema,
	entries: zod.z.array(TweakSnapshotEntrySchema).min(1),
	/** Preenchido quando o snapshot foi consumido por revert/undo. */
	revertedAt: IsoDateTimeSchema.optional(),
	revertedByBatchId: UuidSchema.optional()
}).strict().superRefine((snapshot, context) => {
	if (snapshot.revertedAt && !snapshot.revertedByBatchId) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		path: ["revertedByBatchId"],
		message: "Snapshot revertido precisa registrar o lote que o reverteu"
	});
	if (!snapshot.revertedAt && snapshot.revertedByBatchId) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		path: ["revertedAt"],
		message: "Lote de reversão sem data de reversão"
	});
});
zod.z.object({
	tweakId: StableIdSchema,
	expectedStatus: zod.z.enum(["applied", "partial"]),
	actualStatus: TweakStatusSchema,
	changedOperationIndexes: zod.z.array(zod.z.number().int().nonnegative()),
	detectedAt: IsoDateTimeSchema
}).strict();
var RecoveryExportSchema = zod.z.object({
	directory: zod.z.string().min(3).max(4096),
	regFilePath: zod.z.string().min(3).max(4096),
	ps1FilePath: zod.z.string().min(3).max(4096),
	manifestFilePath: zod.z.string().min(3).max(4096),
	createdAt: IsoDateTimeSchema
}).strict();
// src/main/catalog/tweaks/define.ts
/**
* Toda definição de catálogo é validada pelo schema fechado antes de entrar no
* payload. O validador semântico roda depois, sobre o catálogo completo.
*/
function defineTweak(input) {
	return TweakDefinitionSchema.parse(input);
}
function defineTweaks(inputs) {
	return inputs.map(defineTweak);
}
// src/main/catalog/tweaks/debloat.ts
/**
* Debloat reversível. Nesta fase não removemos pacotes Appx: a reinstalação
* offline não é garantida. Em vez disso, desativamos inicialização automática
* e painéis opcionais, sempre por operações que podem ser revertidas.
*/
var debloatTweaks = defineTweaks([
	{
		id: "disable-onedrive-startup",
		name: {
			"pt-BR": "Impedir o OneDrive de iniciar com o Windows",
			en: "Stop OneDrive from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do OneDrive do usuário atual.",
			en: "Disables the OneDrive startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada OneDrive em StartupApproved como desativada. O OneDrive e os arquivos continuam instalados.",
				en: "Marks the OneDrive StartupApproved entry as disabled. OneDrive and your files remain installed."
			},
			gains: {
				"pt-BR": "Reduz a atividade de sincronização e o consumo de recursos logo após o login.",
				en: "Reduces sync activity and resource use right after sign-in."
			},
			loses: {
				"pt-BR": "Arquivos não serão sincronizados automaticamente até você abrir o OneDrive.",
				en: "Files will not sync automatically until you open OneDrive."
			}
		},
		category: "debloat",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "OneDrive",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"onedrive",
			"inicializacao",
			"debloat"
		]
	},
	{
		id: "disable-teams-startup",
		name: {
			"pt-BR": "Impedir o Teams de iniciar com o Windows",
			en: "Stop Teams from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Microsoft Teams do usuário atual.",
			en: "Disables the Microsoft Teams startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada clássica do Teams em StartupApproved como desativada, quando ela existe.",
				en: "Marks the classic Teams StartupApproved entry as disabled when it exists."
			},
			gains: {
				"pt-BR": "O Teams deixa de abrir sozinho no login e reduz a atividade inicial.",
				en: "Teams stops opening by itself at sign-in and reduces startup activity."
			},
			loses: {
				"pt-BR": "Você pode perder notificações e reuniões até abrir o Teams manualmente.",
				en: "You may miss notifications and meetings until you open Teams manually."
			}
		},
		category: "debloat",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "com.squirrel.Teams.Teams",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"teams",
			"inicializacao",
			"debloat"
		]
	},
	{
		id: "reduce-xbox-game-bar-overlay",
		name: {
			"pt-BR": "Reduzir a sobreposição do Xbox Game Bar",
			en: "Reduce the Xbox Game Bar overlay"
		},
		summary: {
			"pt-BR": "Impede o painel inicial do Game Bar e seu atalho de sobreposição.",
			en: "Stops the Game Bar startup panel and its overlay shortcut."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define UseNexusForGameBarEnabled e ShowStartupPanel como 0 no Game Bar do usuário atual. O aplicativo não é desinstalado.",
				en: "Sets UseNexusForGameBarEnabled and ShowStartupPanel to 0 for the current user. The app is not uninstalled."
			},
			gains: {
				"pt-BR": "Menos painéis automáticos e menos interferência visual em jogos.",
				en: "Fewer automatic panels and less visual interference in games."
			},
			loses: {
				"pt-BR": "Atalhos do Game Bar podem deixar de abrir; recursos do Xbox podem continuar disponíveis por outros caminhos.",
				en: "Game Bar shortcuts may stop opening; Xbox features may remain available through other paths."
			}
		},
		category: "debloat",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "UseNexusForGameBarEnabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "ShowStartupPanel",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"xbox",
			"game-bar",
			"debloat"
		]
	}
]);
// src/main/catalog/tweaks/gaming.ts
/** Tweaks de jogos. Nenhum promete FPS mágico; os efeitos são honestos. */
var gamingTweaks = defineTweaks([
	{
		id: "disable-game-dvr",
		name: {
			"pt-BR": "Desativar gravação em segundo plano do Game DVR",
			en: "Disable Game DVR background recording"
		},
		summary: {
			"pt-BR": "Desliga a captura contínua do Xbox Game Bar para o usuário atual.",
			en: "Turns off Xbox Game Bar background capture for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AppCaptureEnabled, HistoricalCaptureEnabled e GameDVR_Enabled como 0 no perfil do usuário.",
				en: "Sets AppCaptureEnabled, HistoricalCaptureEnabled and GameDVR_Enabled to 0 for the current user."
			},
			gains: {
				"pt-BR": "Reduz trabalho de captura em segundo plano e evita gravações inesperadas. O ganho de FPS, quando existe, costuma ser pequeno.",
				en: "Reduces background capture work and prevents unexpected recordings. Any FPS gain is usually small."
			},
			loses: {
				"pt-BR": "Atalhos de gravação do Game Bar deixam de capturar até você reativar.",
				en: "Game Bar recording shortcuts stop capturing until you turn them back on."
			}
		},
		category: "gaming",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "System\\GameConfigStore",
				valueName: "GameDVR_Enabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR",
				valueName: "AppCaptureEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR",
				valueName: "HistoricalCaptureEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			}
		],
		recommendedFor: ["gamer"],
		tags: [
			"game-dvr",
			"captura",
			"xbox"
		]
	},
	{
		id: "enable-game-mode",
		name: {
			"pt-BR": "Ativar o Modo de Jogo do Windows",
			en: "Enable Windows Game Mode"
		},
		summary: {
			"pt-BR": "Pede ao Windows que priorize o jogo em primeiro plano.",
			en: "Asks Windows to prioritize the game in the foreground."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AutoGameModeEnabled e AllowAutoGameMode como 1 no Game Bar do usuário atual.",
				en: "Sets AutoGameModeEnabled and AllowAutoGameMode to 1 in the current user Game Bar settings."
			},
			gains: {
				"pt-BR": "Pode reduzir interrupções de tarefas em segundo plano enquanto um jogo está em primeiro plano. O ganho varia.",
				en: "May reduce background task interruptions while a game is in the foreground. Results vary."
			},
			loses: {
				"pt-BR": "Aplicativos em segundo plano podem receber menos recursos; alguns jogos e capturas podem se comportar de forma diferente.",
				en: "Background apps may receive fewer resources; some games and captures may behave differently."
			}
		},
		category: "gaming",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "AutoGameModeEnabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "AllowAutoGameMode",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}],
		recommendedFor: ["gamer"],
		tags: [
			"game-mode",
			"jogos",
			"prioridade"
		]
	},
	{
		id: "enable-hardware-gpu-scheduling",
		name: {
			"pt-BR": "Ativar agendamento de GPU por hardware",
			en: "Enable hardware-accelerated GPU scheduling"
		},
		summary: {
			"pt-BR": "Ativa o HAGS quando a GPU e o driver oferecem suporte.",
			en: "Enables HAGS when the GPU and driver support it."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define HwSchMode como 2 em GraphicsDrivers. Exige reinício e suporte de GPU/driver.",
				en: "Sets HwSchMode to 2 in GraphicsDrivers. Requires a restart and GPU/driver support."
			},
			gains: {
				"pt-BR": "Pode reduzir a latência de agendamento em alguns jogos e GPUs. O efeito é incerto.",
				en: "May reduce scheduling latency in some games and GPUs. The effect is uncertain."
			},
			loses: {
				"pt-BR": "Pode causar instabilidade ou pior desempenho em drivers específicos; alguns recursos de captura podem mudar.",
				en: "May cause instability or worse performance on specific drivers; some capture features may change."
			}
		},
		category: "gaming",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		compatibility: {
			minBuild: 19041,
			requirements: ["hags"]
		},
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers",
			valueName: "HwSchMode",
			value: {
				type: "REG_DWORD",
				data: 2
			}
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"hags",
			"gpu",
			"agendamento"
		]
	}
]);
// src/main/catalog/tweaks/input.ts
/**
* Periféricos e Input. São preferências subjetivas: nenhuma entra em perfis
* automáticos. O usuário escolhe manualmente e pode reverter.
*/
var inputTweaks = defineTweaks([
	{
		id: "disable-mouse-acceleration",
		name: {
			"pt-BR": "Desativar aceleração do mouse",
			en: "Disable mouse acceleration"
		},
		summary: {
			"pt-BR": "Remove a aceleração de ponteiro do Windows e usa movimento linear.",
			en: "Removes Windows pointer acceleration and uses linear movement."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define MouseSpeed, MouseThreshold1 e MouseThreshold2 como 0 nas preferências do mouse do usuário.",
				en: "Sets MouseSpeed, MouseThreshold1 and MouseThreshold2 to 0 in the user mouse preferences."
			},
			gains: {
				"pt-BR": "O movimento do mouse fica mais previsível e consistente, o que muitos jogadores preferem.",
				en: "Mouse movement becomes more predictable and consistent, which many players prefer."
			},
			loses: {
				"pt-BR": "Movimentos rápidos podem exigir mais deslocamento físico; a sensação muda em aplicativos e jogos.",
				en: "Fast movements may require more physical travel; the feel changes in apps and games."
			}
		},
		category: "input",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Control Panel\\Mouse",
				valueName: "MouseSpeed",
				value: {
					type: "REG_SZ",
					data: "0"
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Control Panel\\Mouse",
				valueName: "MouseThreshold1",
				value: {
					type: "REG_SZ",
					data: "0"
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Control Panel\\Mouse",
				valueName: "MouseThreshold2",
				value: {
					type: "REG_SZ",
					data: "0"
				}
			}
		],
		recommendedFor: [],
		tags: [
			"mouse",
			"aceleracao",
			"input"
		]
	},
	{
		id: "fast-keyboard-repeat",
		name: {
			"pt-BR": "Acelerar repetição do teclado",
			en: "Speed up keyboard repeat"
		},
		summary: {
			"pt-BR": "Reduz o atraso inicial e aumenta a taxa de repetição do teclado.",
			en: "Reduces the initial delay and increases the keyboard repeat rate."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define KeyboardDelay como 0 e KeyboardSpeed como 31 nas preferências do teclado do usuário.",
				en: "Sets KeyboardDelay to 0 and KeyboardSpeed to 31 in the user keyboard preferences."
			},
			gains: {
				"pt-BR": "A repetição de teclas começa mais rápido e fica mais ágil.",
				en: "Key repeat starts sooner and feels faster."
			},
			loses: {
				"pt-BR": "Pode ser fácil repetir caracteres sem querer em jogos, editores e formulários.",
				en: "It may be easy to repeat characters accidentally in games, editors and forms."
			}
		},
		category: "input",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Control Panel\\Keyboard",
			valueName: "KeyboardDelay",
			value: {
				type: "REG_SZ",
				data: "0"
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Control Panel\\Keyboard",
			valueName: "KeyboardSpeed",
			value: {
				type: "REG_SZ",
				data: "31"
			}
		}],
		recommendedFor: [],
		tags: [
			"teclado",
			"repeticao",
			"input"
		]
	},
	{
		id: "increase-mouse-data-queue",
		name: {
			"pt-BR": "Aumentar a fila de dados do mouse",
			en: "Increase the mouse data queue"
		},
		summary: {
			"pt-BR": "Aumenta a fila do driver de mouse para absorver picos de eventos.",
			en: "Increases the mouse driver queue to absorb event bursts."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define MouseDataQueueSize como 20 na chave dos drivers de mouse.",
				en: "Sets MouseDataQueueSize to 20 in the mouse driver key."
			},
			gains: {
				"pt-BR": "Pode evitar perda de eventos em picos de polling. O efeito é incerto e depende do driver.",
				en: "May prevent lost events during polling bursts. The effect is uncertain and driver-dependent."
			},
			loses: {
				"pt-BR": "Precisa reiniciar; em alguns sistemas pode adicionar atraso ou não ter efeito.",
				en: "Requires a restart; on some systems it may add latency or have no effect."
			}
		},
		category: "input",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "SYSTEM\\CurrentControlSet\\Services\\mouclass\\Parameters",
			valueName: "MouseDataQueueSize",
			value: {
				type: "REG_DWORD",
				data: 20
			}
		}],
		recommendedFor: [],
		tags: [
			"mouse",
			"driver",
			"fila",
			"input"
		]
	}
]);
// src/main/catalog/tweaks/interface.ts
/**
* Ajustes de interface são subjetivos: nenhum deles entra em perfis de
* otimização automática. O usuário escolhe manualmente.
*/
var interfaceTweaks = defineTweaks([
	{
		id: "classic-context-menu",
		name: {
			"pt-BR": "Usar o menu de contexto clássico",
			en: "Use the classic context menu"
		},
		summary: {
			"pt-BR": "Exibe o menu de botão direito clássico do Windows 10 no Windows 11.",
			en: "Shows the classic Windows 10 right-click menu on Windows 11."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Cria a chave InprocServer32 vazia que instrui o Explorer a usar o menu de contexto clássico.",
				en: "Creates the empty InprocServer32 key that tells Explorer to use the classic context menu."
			},
			gains: {
				"pt-BR": "O menu de contexto volta a mostrar todas as ações sem o segundo clique.",
				en: "The context menu shows all actions again without the extra click."
			},
			loses: {
				"pt-BR": "O visual do menu deixa de seguir o novo design do Windows 11.",
				en: "The menu no longer follows the Windows 11 redesign."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: { windowsVersions: ["11"] },
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Classes\\CLSID\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\InprocServer32",
			valueName: "",
			value: {
				type: "REG_SZ",
				data: ""
			}
		}],
		recommendedFor: [],
		tags: [
			"explorer",
			"menu",
			"interface"
		]
	},
	{
		id: "enable-dark-mode",
		name: {
			"pt-BR": "Ativar modo escuro",
			en: "Enable dark mode"
		},
		summary: {
			"pt-BR": "Define o modo escuro para aplicativos e para o Windows.",
			en: "Sets dark mode for apps and Windows."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AppsUseLightTheme e SystemUsesLightTheme como 0 no usuário atual.",
				en: "Sets AppsUseLightTheme and SystemUsesLightTheme to 0 for the current user."
			},
			gains: {
				"pt-BR": "Interface mais escura em aplicativos e elementos do sistema que respeitam o tema.",
				en: "A darker interface in apps and system elements that follow the theme."
			},
			loses: {
				"pt-BR": "Alguns aplicativos podem exigir reinício para atualizar o tema.",
				en: "Some apps may require a restart to update the theme."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
			valueName: "AppsUseLightTheme",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
			valueName: "SystemUsesLightTheme",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"tema",
			"escuro",
			"interface"
		]
	},
	{
		id: "disable-transparency",
		name: {
			"pt-BR": "Desativar efeitos de transparência",
			en: "Disable transparency effects"
		},
		summary: {
			"pt-BR": "Remove transparência de janelas, menu Iniciar e barra de tarefas.",
			en: "Removes transparency from windows, Start and the taskbar."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define EnableTransparency como 0 no usuário atual.",
				en: "Sets EnableTransparency to 0 for the current user."
			},
			gains: {
				"pt-BR": "Pode deixar a interface mais legível e reduzir composição visual.",
				en: "May make the interface easier to read and reduce visual composition."
			},
			loses: {
				"pt-BR": "A aparência translúcida do Windows é perdida.",
				en: "The translucent Windows look is lost."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
			valueName: "EnableTransparency",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"transparencia",
			"visual",
			"interface"
		]
	},
	{
		id: "show-file-extensions",
		name: {
			"pt-BR": "Mostrar extensões de arquivo",
			en: "Show file extensions"
		},
		summary: {
			"pt-BR": "Exibe a extensão completa de arquivos conhecidos no Explorer.",
			en: "Shows full extensions for known file types in Explorer."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define HideFileExt como 0 nas preferências do Explorer.",
				en: "Sets HideFileExt to 0 in Explorer preferences."
			},
			gains: {
				"pt-BR": "Fica mais fácil identificar o tipo real de um arquivo e evitar extensões duplas.",
				en: "Makes it easier to identify a file type and spot double extensions."
			},
			loses: {
				"pt-BR": "Os nomes exibidos podem ficar mais longos.",
				en: "Displayed names may become longer."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "HideFileExt",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"explorer",
			"arquivos",
			"interface"
		]
	},
	{
		id: "taskbar-left-align",
		name: {
			"pt-BR": "Alinhar barra de tarefas à esquerda",
			en: "Align the taskbar to the left"
		},
		summary: {
			"pt-BR": "Move os ícones da barra de tarefas do Windows 11 para a esquerda.",
			en: "Moves Windows 11 taskbar icons to the left."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TaskbarAl como 0 no Explorer do usuário atual.",
				en: "Sets TaskbarAl to 0 in the current user Explorer settings."
			},
			gains: {
				"pt-BR": "Layout semelhante ao Windows 10, com ícones a partir da esquerda.",
				en: "A Windows 10-like layout with icons starting from the left."
			},
			loses: {
				"pt-BR": "A barra centralizada do Windows 11 é perdida.",
				en: "The centred Windows 11 taskbar is lost."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22e3
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "TaskbarAl",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"barra-de-tarefas",
			"alinhamento",
			"interface"
		]
	},
	{
		id: "show-seconds-in-clock",
		name: {
			"pt-BR": "Mostrar segundos no relógio",
			en: "Show seconds in the clock"
		},
		summary: {
			"pt-BR": "Exibe segundos no relógio da barra de tarefas do Windows 11.",
			en: "Shows seconds in the Windows 11 taskbar clock."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define ShowSecondsInSystemClock como 1 no Explorer.",
				en: "Sets ShowSecondsInSystemClock to 1 in Explorer settings."
			},
			gains: {
				"pt-BR": "Mais precisão visual para acompanhar horários.",
				en: "Better visual precision when following schedules."
			},
			loses: {
				"pt-BR": "O relógio ocupa um pouco mais de espaço.",
				en: "The clock takes slightly more space."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22621
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "ShowSecondsInSystemClock",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}],
		recommendedFor: [],
		tags: [
			"relogio",
			"segundos",
			"interface"
		]
	},
	{
		id: "reduce-menu-delay",
		name: {
			"pt-BR": "Reduzir atraso dos menus",
			en: "Reduce menu delay"
		},
		summary: {
			"pt-BR": "Diminui o tempo que o Windows espera para abrir menus.",
			en: "Shortens how long Windows waits before opening menus."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define MenuShowDelay como 0 no usuário atual.",
				en: "Sets MenuShowDelay to 0 for the current user."
			},
			gains: {
				"pt-BR": "Menus podem parecer mais imediatos.",
				en: "Menus may feel more immediate."
			},
			loses: {
				"pt-BR": "Menus podem abrir ao passar o mouse mais rapidamente do que o desejado.",
				en: "Menus may open on hover faster than desired."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Control Panel\\Desktop",
			valueName: "MenuShowDelay",
			value: {
				type: "REG_SZ",
				data: "0"
			}
		}],
		recommendedFor: [],
		tags: [
			"menus",
			"latencia",
			"interface"
		]
	},
	{
		id: "disable-window-animations",
		name: {
			"pt-BR": "Reduzir animações do Windows",
			en: "Reduce Windows animations"
		},
		summary: {
			"pt-BR": "Aplica o perfil visual de melhor desempenho do Windows.",
			en: "Applies the Windows best performance visual profile."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define VisualFXSetting como 2 para ajustar efeitos visuais ao desempenho.",
				en: "Sets VisualFXSetting to 2 to adjust visual effects for performance."
			},
			gains: {
				"pt-BR": "Animações e alguns efeitos visuais deixam de ser reproduzidos.",
				en: "Animations and some visual effects are no longer played."
			},
			loses: {
				"pt-BR": "A interface perde animações e parte do acabamento visual.",
				en: "The interface loses animations and some visual polish."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects",
			valueName: "VisualFXSetting",
			value: {
				type: "REG_DWORD",
				data: 2
			}
		}],
		recommendedFor: [],
		tags: [
			"animacoes",
			"visual",
			"interface"
		]
	},
	{
		id: "hide-taskbar-widgets-and-chat",
		name: {
			"pt-BR": "Ocultar widgets e Chat da barra de tarefas",
			en: "Hide taskbar widgets and Chat"
		},
		summary: {
			"pt-BR": "Remove os botões de widgets e Chat da barra de tarefas do Windows 11.",
			en: "Removes the widgets and Chat buttons from the Windows 11 taskbar."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TaskbarDa e TaskbarMn como 0 no Explorer do usuário atual.",
				en: "Sets TaskbarDa and TaskbarMn to 0 in the current user Explorer settings."
			},
			gains: {
				"pt-BR": "Barra de tarefas mais limpa e menos conteúdo iniciado por engano.",
				en: "A cleaner taskbar with less content opened by accident."
			},
			loses: {
				"pt-BR": "Os atalhos de widgets e Chat deixam de aparecer.",
				en: "Widgets and Chat shortcuts stop appearing."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22e3
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "TaskbarDa",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "TaskbarMn",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"barra-de-tarefas",
			"widgets",
			"interface"
		]
	},
	{
		id: "hide-copilot-button",
		name: {
			"pt-BR": "Ocultar botão do Copilot",
			en: "Hide the Copilot button"
		},
		summary: {
			"pt-BR": "Remove o botão do Copilot da barra de tarefas do Windows 11.",
			en: "Removes the Copilot button from the Windows 11 taskbar."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define ShowCopilotButton como 0 no Explorer do usuário atual.",
				en: "Sets ShowCopilotButton to 0 in the current user Explorer settings."
			},
			gains: {
				"pt-BR": "Barra de tarefas mais limpa.",
				en: "A cleaner taskbar."
			},
			loses: {
				"pt-BR": "O atalho do Copilot deixa de aparecer.",
				en: "The Copilot shortcut stops appearing."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22621
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "ShowCopilotButton",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"copilot",
			"barra-de-tarefas",
			"interface"
		]
	}
]);
// src/main/catalog/tweaks/network.ts
var ACTIVE_ADAPTERS = {
	mode: "active",
	kinds: ["ethernet", "wifi"]
};
/**
* Rede e Ping. Nenhum ajuste promete reduzir ping por si só: DNS muda a
* resolução de nomes, Nagle e economia de energia podem alterar latência em
* cenários específicos, e o usuário sempre pode reverter.
*/
var networkTweaks = defineTweaks([
	{
		id: "use-cloudflare-dns",
		name: {
			"pt-BR": "Usar DNS Cloudflare (1.1.1.1)",
			en: "Use Cloudflare DNS (1.1.1.1)"
		},
		summary: {
			"pt-BR": "Configura DNS estático Cloudflare nos adaptadores ativos.",
			en: "Configures Cloudflare static DNS on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define 1.1.1.1 e 1.0.0.1 como servidores DNS nos adaptadores Ethernet e Wi-Fi ativos.",
				en: "Sets 1.1.1.1 and 1.0.0.1 as DNS servers on active Ethernet and Wi-Fi adapters."
			},
			gains: {
				"pt-BR": "Pode acelerar a resolução de nomes e melhorar a privacidade em relação ao DNS do provedor. O ganho varia e não há garantia de ping menor.",
				en: "May speed up name resolution and improve privacy compared with the ISP DNS. Results vary and lower ping is not guaranteed."
			},
			loses: {
				"pt-BR": "Redes corporativas, cativos e filtros do provedor podem deixar de funcionar; o provedor de DNS passa a ver suas consultas.",
				en: "Corporate, captive or ISP-filtered networks may stop working; the DNS provider can see your queries."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "dnsServers",
			selector: ACTIVE_ADAPTERS,
			servers: ["1.1.1.1", "1.0.0.1"]
		}],
		recommendedFor: [],
		tags: [
			"dns",
			"rede",
			"cloudflare"
		],
		alternativesGroup: "dns-provider"
	},
	{
		id: "use-google-dns",
		name: {
			"pt-BR": "Usar DNS Google (8.8.8.8)",
			en: "Use Google DNS (8.8.8.8)"
		},
		summary: {
			"pt-BR": "Configura DNS estático Google nos adaptadores ativos.",
			en: "Configures Google static DNS on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define 8.8.8.8 e 8.8.4.4 como servidores DNS nos adaptadores Ethernet e Wi-Fi ativos.",
				en: "Sets 8.8.8.8 and 8.8.4.4 as DNS servers on active Ethernet and Wi-Fi adapters."
			},
			gains: {
				"pt-BR": "Pode acelerar a resolução de nomes em algumas redes. O ganho varia e não há garantia de ping menor.",
				en: "May speed up name resolution on some networks. Results vary and lower ping is not guaranteed."
			},
			loses: {
				"pt-BR": "Redes corporativas, cativos e filtros do provedor podem deixar de funcionar; o Google passa a ver suas consultas.",
				en: "Corporate, captive or ISP-filtered networks may stop working; Google can see your queries."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "dnsServers",
			selector: ACTIVE_ADAPTERS,
			servers: ["8.8.8.8", "8.8.4.4"]
		}],
		recommendedFor: [],
		tags: [
			"dns",
			"rede",
			"google"
		],
		alternativesGroup: "dns-provider"
	},
	{
		id: "use-quad9-dns",
		name: {
			"pt-BR": "Usar DNS Quad9 (9.9.9.9)",
			en: "Use Quad9 DNS (9.9.9.9)"
		},
		summary: {
			"pt-BR": "Configura DNS estático Quad9 nos adaptadores ativos.",
			en: "Configures Quad9 static DNS on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define 9.9.9.9 e 149.112.112.112 como servidores DNS nos adaptadores Ethernet e Wi-Fi ativos.",
				en: "Sets 9.9.9.9 and 149.112.112.112 as DNS servers on active Ethernet and Wi-Fi adapters."
			},
			gains: {
				"pt-BR": "Pode bloquear domínios maliciosos conhecidos e acelerar a resolução em algumas redes. O ganho varia.",
				en: "May block known malicious domains and speed up resolution on some networks. Results vary."
			},
			loses: {
				"pt-BR": "O bloqueio de domínios pode afetar serviços legítimos; redes corporativas e cativas podem deixar de funcionar.",
				en: "Domain blocking may affect legitimate services; corporate and captive networks may stop working."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "dnsServers",
			selector: ACTIVE_ADAPTERS,
			servers: ["9.9.9.9", "149.112.112.112"]
		}],
		recommendedFor: [],
		tags: [
			"dns",
			"rede",
			"quad9"
		],
		alternativesGroup: "dns-provider"
	},
	{
		id: "disable-nagle-algorithm",
		name: {
			"pt-BR": "Desativar o algoritmo de Nagle",
			en: "Disable the Nagle algorithm"
		},
		summary: {
			"pt-BR": "Reduz o agrupamento de pequenos pacotes TCP nos adaptadores ativos.",
			en: "Reduces small TCP packet coalescing on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TCPNoDelay, TcpAckFrequency e TcpDelAckTicks para reduzir o atraso de pacotes pequenos nas interfaces Ethernet e Wi-Fi ativas.",
				en: "Sets TCPNoDelay, TcpAckFrequency and TcpDelAckTicks to reduce small-packet delay on active Ethernet and Wi-Fi interfaces."
			},
			gains: {
				"pt-BR": "Pode reduzir latência em jogos e aplicações interativas em cenários específicos. Não há garantia de FPS ou ping menor.",
				en: "May reduce latency in games and interactive apps in specific scenarios. No FPS or ping improvement is guaranteed."
			},
			loses: {
				"pt-BR": "Pode aumentar o tráfego de pacotes pequenos e o uso de CPU; conexões de rede lentas podem piorar.",
				en: "May increase small-packet traffic and CPU use; slow network connections may get worse."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "tcpInterfaceSetting",
			selector: ACTIVE_ADAPTERS,
			nagleEnabled: false
		}],
		recommendedFor: [],
		tags: [
			"tcp",
			"nagle",
			"latencia"
		]
	},
	{
		id: "disable-adapter-power-saving",
		name: {
			"pt-BR": "Desativar economia de energia do adaptador",
			en: "Disable network adapter power saving"
		},
		summary: {
			"pt-BR": "Impede que o Windows desligue o adaptador para economizar energia.",
			en: "Stops Windows from turning the adapter off to save power."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desativa a suspensão seletiva (SelectiveSuspend) nos adaptadores Ethernet e Wi-Fi ativos que expõem essa opção.",
				en: "Disables selective suspend on active Ethernet and Wi-Fi adapters that expose the option."
			},
			gains: {
				"pt-BR": "Pode evitar quedas e atrasos causados pela economia de energia do adaptador.",
				en: "May prevent drops and delays caused by adapter power saving."
			},
			loses: {
				"pt-BR": "O consumo de energia pode aumentar, especialmente em notebooks.",
				en: "Power consumption may increase, especially on laptops."
			}
		},
		category: "network",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "netAdapterPowerManagement",
			selector: ACTIVE_ADAPTERS,
			powerSavingEnabled: false
		}],
		recommendedFor: ["gamer"],
		tags: [
			"adaptador",
			"energia",
			"rede",
			"latencia"
		]
	},
	{
		id: "disable-energy-efficient-ethernet",
		name: {
			"pt-BR": "Desativar Ethernet com eficiência energética",
			en: "Disable Energy Efficient Ethernet"
		},
		summary: {
			"pt-BR": "Desativa o recurso EEE do adaptador Ethernet ativo.",
			en: "Disables the EEE feature on the active Ethernet adapter."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define a propriedade *EEE como 0 nos adaptadores Ethernet ativos que oferecem essa opção.",
				en: "Sets the *EEE property to 0 on active Ethernet adapters that offer it."
			},
			gains: {
				"pt-BR": "Pode reduzir microatrasos em redes com switches que negociam economia de energia de forma agressiva.",
				en: "May reduce micro-delays on networks with switches that aggressively negotiate power saving."
			},
			loses: {
				"pt-BR": "O consumo do adaptador pode aumentar; alguns drivers não expõem essa propriedade.",
				en: "Adapter power use may increase; some drivers do not expose this property."
			}
		},
		category: "network",
		risk: "safe",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "netAdapterProperty",
			selector: {
				mode: "active",
				kinds: ["ethernet"]
			},
			registryKeyword: "*EEE",
			value: "0"
		}],
		recommendedFor: [],
		tags: [
			"ethernet",
			"eee",
			"energia",
			"latencia"
		]
	},
	{
		id: "disable-interrupt-moderation",
		name: {
			"pt-BR": "Desativar moderação de interrupções",
			en: "Disable interrupt moderation"
		},
		summary: {
			"pt-BR": "Reduz o agrupamento de interrupções do adaptador Ethernet ativo.",
			en: "Reduces interrupt coalescing on the active Ethernet adapter."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define a propriedade *InterruptModeration como 0 nos adaptadores Ethernet ativos que oferecem essa opção.",
				en: "Sets the *InterruptModeration property to 0 on active Ethernet adapters that offer it."
			},
			gains: {
				"pt-BR": "Pode reduzir latência de rede em cenários específicos, à custa de mais interrupções.",
				en: "May reduce network latency in specific scenarios at the cost of more interrupts."
			},
			loses: {
				"pt-BR": "O uso de CPU pode aumentar; drivers que não suportam a propriedade não serão alterados.",
				en: "CPU use may increase; drivers that do not support the property will not be changed."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "netAdapterProperty",
			selector: {
				mode: "active",
				kinds: ["ethernet"]
			},
			registryKeyword: "*InterruptModeration",
			value: "0"
		}],
		recommendedFor: [],
		tags: [
			"ethernet",
			"interrupcoes",
			"latencia"
		]
	}
]);
// src/main/catalog/tweaks/performance.ts
var performanceTweaks = defineTweaks([
	{
		id: "disable-usb-selective-suspend",
		name: {
			"pt-BR": "Desativar suspensão seletiva USB",
			en: "Disable USB selective suspend"
		},
		summary: {
			"pt-BR": "Evita que dispositivos USB entrem em economia de energia.",
			en: "Keeps USB devices from entering power saving."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define como desabilitada a suspensão seletiva USB no plano de energia ativo, tanto na tomada quanto na bateria.",
				en: "Disables USB selective suspend in the active power plan for both AC and battery."
			},
			gains: {
				"pt-BR": "Pode evitar desconexões ou travadas curtas de mouse, teclado e controles USB. O efeito percebido varia por dispositivo.",
				en: "May prevent brief disconnects or stalls of USB mice, keyboards and controllers. Results vary by device."
			},
			loses: {
				"pt-BR": "O consumo de energia pode aumentar, especialmente em notebooks.",
				en: "Power consumption may increase, especially on laptops."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "powercfgSetting",
			subgroupGuid: "2a737441-1930-4402-8d77-b2bebba308a3",
			settingGuid: "48e6b7a6-50f5-4782-a5d4-53bb8f07e226",
			valueAc: 0,
			valueDc: 0
		}],
		recommendedFor: ["gamer", "work"],
		tags: [
			"usb",
			"energia",
			"input"
		]
	},
	{
		id: "high-performance-power-plan",
		name: {
			"pt-BR": "Ativar o plano de energia de alto desempenho",
			en: "Enable the high performance power plan"
		},
		summary: {
			"pt-BR": "Muda o plano de energia ativo para Alto desempenho.",
			en: "Switches the active power plan to High performance."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Seleciona o plano Alto desempenho interno do Windows.",
				en: "Selects the built-in Windows High performance plan."
			},
			gains: {
				"pt-BR": "Evita reduções agressivas de frequência em cenários específicos. O ganho varia e pode ser pequeno.",
				en: "Avoids aggressive frequency reductions in specific scenarios. Gains vary and may be small."
			},
			loses: {
				"pt-BR": "O consumo de energia e o calor podem aumentar, sobretudo em notebooks.",
				en: "Power consumption and heat may increase, especially on laptops."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "powercfgScheme",
			scheme: "high-performance"
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: ["energia", "desempenho"]
	},
	{
		id: "multimedia-low-latency",
		name: {
			"pt-BR": "Reduzir limitação multimídia e de rede",
			en: "Reduce multimedia and network throttling"
		},
		summary: {
			"pt-BR": "Ajusta a reserva de CPU multimídia e remove o limite de rede do Windows.",
			en: "Adjusts multimedia CPU reservation and removes the Windows network throttle."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define SystemResponsiveness como 10 e NetworkThrottlingIndex como 0xFFFFFFFF para tarefas multimídia.",
				en: "Sets SystemResponsiveness to 10 and NetworkThrottlingIndex to 0xFFFFFFFF for multimedia tasks."
			},
			gains: {
				"pt-BR": "Pode reduzir latência percebida em jogos e áudio em cenários específicos. Não há garantia de FPS ou ping menor.",
				en: "May reduce perceived latency in games and audio in specific scenarios. No FPS or ping improvement is guaranteed."
			},
			loses: {
				"pt-BR": "Processos comuns podem competir mais com tarefas multimídia; o efeito varia por sistema.",
				en: "Regular processes may compete more with multimedia tasks; results vary by system."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile",
			valueName: "SystemResponsiveness",
			value: {
				type: "REG_DWORD",
				data: 10
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile",
			valueName: "NetworkThrottlingIndex",
			value: {
				type: "REG_DWORD",
				data: 4294967295
			}
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"multimidia",
			"rede",
			"latencia"
		]
	},
	{
		id: "game-scheduling-priority",
		name: {
			"pt-BR": "Priorizar tarefas de jogos no MMCSS",
			en: "Prioritize game tasks in MMCSS"
		},
		summary: {
			"pt-BR": "Ajusta prioridade, GPU e agendamento para tarefas registradas como jogos.",
			en: "Adjusts priority, GPU and scheduling for tasks registered as games."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define GPU Priority, Priority, Scheduling Category e SFIO Priority na tarefa Games do perfil multimídia.",
				en: "Sets GPU Priority, Priority, Scheduling Category and SFIO Priority in the Multimedia Games task."
			},
			gains: {
				"pt-BR": "Pode favorecer processos que usam o MMCSS. O efeito é incerto e depende do jogo e do driver.",
				en: "May favour processes using MMCSS. The effect is uncertain and depends on the game and driver."
			},
			loses: {
				"pt-BR": "Tarefas comuns podem ter menos precedência em momentos de carga.",
				en: "Regular tasks may have lower precedence under load."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "GPU Priority",
				value: {
					type: "REG_DWORD",
					data: 8
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "Priority",
				value: {
					type: "REG_DWORD",
					data: 6
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "Scheduling Category",
				value: {
					type: "REG_SZ",
					data: "High"
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "SFIO Priority",
				value: {
					type: "REG_SZ",
					data: "High"
				}
			}
		],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"mmcss",
			"jogos",
			"agendamento"
		]
	},
	{
		id: "disable-network-qos-reservation",
		name: {
			"pt-BR": "Desativar reserva de banda do QoS",
			en: "Disable QoS bandwidth reservation"
		},
		summary: {
			"pt-BR": "Remove a fatia de banda que o Windows reserva para QoS.",
			en: "Removes the bandwidth slice Windows reserves for QoS."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define NonBestEffortLimit como 0 na política do agendador de pacotes.",
				en: "Sets NonBestEffortLimit to 0 in the packet scheduler policy."
			},
			gains: {
				"pt-BR": "Em redes antigas ou limitadas, a banda reservada teórica deixa de existir. O ganho real costuma ser imperceptível ou nulo.",
				en: "On old or constrained networks the theoretical reserved bandwidth disappears. Real gains are usually imperceptible or zero."
			},
			loses: {
				"pt-BR": "QoS deixa de ter uma reserva para tráfego prioritário.",
				en: "QoS loses a reservation for prioritized traffic."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "questionable",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\Psched",
			valueName: "NonBestEffortLimit",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"qos",
			"rede",
			"banda"
		]
	},
	{
		id: "processor-performance-boost-aggressive",
		name: {
			"pt-BR": "Usar boost de CPU agressivo na tomada",
			en: "Use aggressive CPU boost on AC power"
		},
		summary: {
			"pt-BR": "Permite boost de processador mais agressivo quando o PC está na tomada.",
			en: "Allows more aggressive processor boost when the PC is on AC power."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define o modo de boost do processador como agressivo na tomada e habilitado na bateria.",
				en: "Sets the processor boost mode to aggressive on AC and enabled on battery."
			},
			gains: {
				"pt-BR": "Pode manter frequências mais altas por mais tempo em cargas curtas. O ganho depende do processador e do resfriamento.",
				en: "May sustain higher clocks longer in short bursts. Gains depend on the CPU and cooling."
			},
			loses: {
				"pt-BR": "Temperatura, consumo e ruído podem aumentar.",
				en: "Temperature, power draw and noise may increase."
			}
		},
		category: "performance",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		compatibility: { requirements: ["ac-power"] },
		operations: [{
			kind: "powercfgSetting",
			subgroupGuid: "54533251-82be-4824-96c1-47b60b740d00",
			settingGuid: "be337238-0d82-4146-a960-4f3749d470c7",
			valueAc: 2,
			valueDc: 1
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"cpu",
			"boost",
			"energia"
		]
	},
	{
		id: "system-cooling-active",
		name: {
			"pt-BR": "Priorizar resfriamento ativo na tomada",
			en: "Prioritize active cooling on AC power"
		},
		summary: {
			"pt-BR": "Faz o Windows preferir ventoinha antes de reduzir desempenho na tomada.",
			en: "Makes Windows prefer fans before reducing performance on AC power."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define a política de resfriamento como ativa na tomada e passiva na bateria.",
				en: "Sets the cooling policy to active on AC and passive on battery."
			},
			gains: {
				"pt-BR": "Pode manter o desempenho por mais tempo sob carga, ao custo de mais ruído.",
				en: "May sustain performance longer under load at the cost of more noise."
			},
			loses: {
				"pt-BR": "As ventoinhas podem girar mais cedo e mais alto.",
				en: "Fans may spin up earlier and louder."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "powercfgSetting",
			subgroupGuid: "54533251-82be-4824-96c1-47b60b740d00",
			settingGuid: "94d3a615-a899-4ac5-ae2b-e4d8f634367f",
			valueAc: 1,
			valueDc: 0
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"resfriamento",
			"ventoinha",
			"energia"
		]
	}
]);
// src/main/catalog/tweaks/privacy.ts
var privacyTweaks = defineTweaks([
	{
		id: "disable-advertising-id",
		name: {
			"pt-BR": "Desativar o ID de publicidade",
			en: "Disable the advertising ID"
		},
		summary: {
			"pt-BR": "Impede que aplicativos usem um identificador para anúncios personalizados.",
			en: "Prevents apps from using an identifier for personalized ads."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define Enabled como 0 na chave AdvertisingInfo do usuário atual.",
				en: "Sets Enabled to 0 in the current user AdvertisingInfo key."
			},
			gains: {
				"pt-BR": "Reduz a personalização de anúncios em aplicativos que respeitam essa preferência.",
				en: "Reduces ad personalization in apps that honour this preference."
			},
			loses: {
				"pt-BR": "Anúncios podem ficar menos relevantes; cada aplicativo decide se respeita o ajuste.",
				en: "Ads may become less relevant; each app decides whether to honour the setting."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo",
			valueName: "Enabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"anuncios",
			"privacidade",
			"publicidade"
		]
	},
	{
		id: "disable-suggested-content",
		name: {
			"pt-BR": "Reduzir sugestões e conteúdo promocional",
			en: "Reduce suggestions and promotional content"
		},
		summary: {
			"pt-BR": "Desativa sugestões do Windows e conteúdos patrocinados no menu Iniciar.",
			en: "Turns off Windows suggestions and sponsored content in Start."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Ajusta quatro preferências do Content Delivery Manager no usuário atual para não baixar sugestões.",
				en: "Adjusts four Content Delivery Manager preferences for the current user to stop suggestion downloads."
			},
			gains: {
				"pt-BR": "Menos conteúdo promocional e menos atividade de rede em segundo plano.",
				en: "Less promotional content and less background network activity."
			},
			loses: {
				"pt-BR": "Você deixa de receber sugestões de aplicativos e dicas do Windows.",
				en: "You stop receiving app suggestions and Windows tips."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SubscribedContent-338388Enabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SubscribedContent-338389Enabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SoftLandingEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SystemPaneSuggestionsEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"sugestoes",
			"privacidade",
			"iniciar"
		]
	},
	{
		id: "disable-tailored-experiences",
		name: {
			"pt-BR": "Desativar experiências personalizadas",
			en: "Disable tailored experiences"
		},
		summary: {
			"pt-BR": "Deixa de usar dados de diagnóstico para personalizar dicas e conteúdo.",
			en: "Stops using diagnostic data to personalize tips and content."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TailoredExperiencesWithDiagnosticDataEnabled como 0 no usuário atual.",
				en: "Sets TailoredExperiencesWithDiagnosticDataEnabled to 0 for the current user."
			},
			gains: {
				"pt-BR": "Reduz o uso de dados de diagnóstico para personalização.",
				en: "Reduces the use of diagnostic data for personalization."
			},
			loses: {
				"pt-BR": "Algumas dicas e sugestões personalizadas deixam de aparecer.",
				en: "Some personalized tips and suggestions stop appearing."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
			valueName: "TailoredExperiencesWithDiagnosticDataEnabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"personalizacao",
			"diagnostico",
			"privacidade"
		]
	},
	{
		id: "disable-activity-history",
		name: {
			"pt-BR": "Desativar histórico de atividades",
			en: "Disable activity history"
		},
		summary: {
			"pt-BR": "Interrompe a coleta e o envio do histórico de atividades.",
			en: "Stops collecting and uploading activity history."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desativa publicação, upload e feed de atividades nas preferências do usuário e nas políticas do perfil.",
				en: "Disables activity publishing, upload and feed in user preferences and profile policies."
			},
			gains: {
				"pt-BR": "Menos histórico de uso armazenado e sincronizado com a conta Microsoft.",
				en: "Less usage history stored and synchronized with the Microsoft account."
			},
			loses: {
				"pt-BR": "A linha do tempo e a retomada de atividades entre dispositivos podem deixar de funcionar.",
				en: "Timeline and cross-device activity resume may stop working."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
				valueName: "PublishUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
				valueName: "UploadUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
				valueName: "EnableActivityFeed",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
				valueName: "PublishUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
				valueName: "UploadUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"historico",
			"atividades",
			"privacidade"
		]
	},
	{
		id: "disable-background-apps",
		name: {
			"pt-BR": "Reduzir aplicativos em segundo plano",
			en: "Reduce background apps"
		},
		summary: {
			"pt-BR": "Impede que aplicativos da Store continuem ativos em segundo plano.",
			en: "Prevents Store apps from staying active in the background."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define GlobalUserDisabled como 1 e BackgroundAppGlobalToggle como 0 para o usuário atual.",
				en: "Sets GlobalUserDisabled to 1 and BackgroundAppGlobalToggle to 0 for the current user."
			},
			gains: {
				"pt-BR": "Menos atividade em segundo plano e menor consumo de recursos por aplicativos da Store.",
				en: "Less background activity and lower resource use by Store apps."
			},
			loses: {
				"pt-BR": "Notificações, sincronização e tarefas em segundo plano de alguns aplicativos podem parar.",
				en: "Notifications, sync and background tasks from some apps may stop."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications",
			valueName: "GlobalUserDisabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications",
			valueName: "BackgroundAppGlobalToggle",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: ["gamer"],
		tags: [
			"segundo-plano",
			"privacidade",
			"desempenho"
		]
	},
	{
		id: "disable-error-reporting",
		name: {
			"pt-BR": "Desativar relatórios de erro do Windows",
			en: "Disable Windows Error Reporting"
		},
		summary: {
			"pt-BR": "Impede o envio automático de relatórios de falhas à Microsoft.",
			en: "Stops automatic crash reports from being sent to Microsoft."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define Disabled como 1 para o Windows Error Reporting no usuário e na máquina.",
				en: "Sets Disabled to 1 for Windows Error Reporting for the user and the machine."
			},
			gains: {
				"pt-BR": "Menos coleta e envio de dados de falhas em segundo plano.",
				en: "Less background crash data collection and upload."
			},
			loses: {
				"pt-BR": "Relatórios de falhas não serão enviados; o diagnóstico de problemas pode ficar mais difícil.",
				en: "Crash reports will not be sent; troubleshooting may become harder."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\Windows Error Reporting",
			valueName: "Disabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows\\Windows Error Reporting",
			valueName: "Disabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"erros",
			"relatorios",
			"privacidade"
		]
	},
	{
		id: "limit-telemetry-policy",
		name: {
			"pt-BR": "Limitar telemetria opcional por política",
			en: "Limit optional telemetry by policy"
		},
		summary: {
			"pt-BR": "Define a telemetria opcional no nível mínimo permitido pela edição.",
			en: "Sets optional telemetry to the minimum level allowed by the edition."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AllowTelemetry como 0 na política de coleta de dados. Edições que exigem telemetria de segurança continuam funcionando.",
				en: "Sets AllowTelemetry to 0 in the data collection policy. Editions that require security telemetry keep working."
			},
			gains: {
				"pt-BR": "Reduz dados de diagnóstico opcionais enviados à Microsoft.",
				en: "Reduces optional diagnostic data sent to Microsoft."
			},
			loses: {
				"pt-BR": "Alguns recursos de diagnóstico e o programa Insider podem ficar limitados.",
				en: "Some diagnostic features and the Insider program may be limited."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\DataCollection",
			valueName: "AllowTelemetry",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced",
			"maximum"
		],
		tags: ["telemetria", "privacidade"]
	},
	{
		id: "disable-compatibility-appraiser",
		name: {
			"pt-BR": "Desativar o Microsoft Compatibility Appraiser",
			en: "Disable Microsoft Compatibility Appraiser"
		},
		summary: {
			"pt-BR": "Desabilita a tarefa de avaliação de compatibilidade do Windows.",
			en: "Disables the Windows compatibility appraisal scheduled task."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desabilita a tarefa agendada Microsoft Compatibility Appraiser no Windows.",
				en: "Disables the Microsoft Compatibility Appraiser scheduled task in Windows."
			},
			gains: {
				"pt-BR": "Evita uma tarefa periódica de coleta e avaliação em segundo plano.",
				en: "Avoids a periodic collection and appraisal task in the background."
			},
			loses: {
				"pt-BR": "A avaliação de compatibilidade para atualizações do Windows pode ficar desatualizada.",
				en: "Compatibility assessment for Windows updates may become stale."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "scheduledTaskState",
			taskPath: "\\Microsoft\\Windows\\Application Experience\\Microsoft Compatibility Appraiser",
			state: "disabled"
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced",
			"maximum"
		],
		tags: [
			"tarefa",
			"privacidade",
			"compatibilidade"
		]
	},
	{
		id: "disable-diagtrack-service",
		name: {
			"pt-BR": "Desativar o serviço DiagTrack",
			en: "Disable the DiagTrack service"
		},
		summary: {
			"pt-BR": "Desabilita o serviço de telemetria Connected User Experiences and Telemetry.",
			en: "Disables the Connected User Experiences and Telemetry service."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço DiagTrack para desabilitado.",
				en: "Changes the DiagTrack service startup type to disabled."
			},
			gains: {
				"pt-BR": "Reduz a coleta de telemetria em segundo plano.",
				en: "Reduces background telemetry collection."
			},
			loses: {
				"pt-BR": "Ferramentas de diagnóstico, Feedback Hub e alguns recursos de suporte podem deixar de funcionar.",
				en: "Diagnostic tools, Feedback Hub and some support features may stop working."
			}
		},
		category: "privacy",
		risk: "moderate",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "DiagTrack",
			startType: "disabled"
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"telemetria",
			"servico",
			"privacidade"
		]
	},
	{
		id: "disable-delivery-optimization-peer",
		name: {
			"pt-BR": "Desativar compartilhamento do Delivery Optimization",
			en: "Disable Delivery Optimization peering"
		},
		summary: {
			"pt-BR": "Restringe atualizações do Windows a HTTP, sem upload para outros PCs.",
			en: "Restricts Windows updates to HTTP without uploading to other PCs."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define DoDownloadMode como 0 nas configurações e na política do Delivery Optimization.",
				en: "Sets DoDownloadMode to 0 in Delivery Optimization settings and policy."
			},
			gains: {
				"pt-BR": "Evita que o PC envie partes de atualizações para outros computadores.",
				en: "Prevents the PC from uploading update parts to other computers."
			},
			loses: {
				"pt-BR": "Downloads podem usar mais banda da internet e menos da rede local.",
				en: "Downloads may use more internet bandwidth and less local network bandwidth."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\DeliveryOptimization\\Config",
			valueName: "DoDownloadMode",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\DeliveryOptimization",
			valueName: "DoDownloadMode",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"delivery-optimization",
			"rede",
			"privacidade"
		]
	},
	{
		id: "disable-cortana-search-location",
		name: {
			"pt-BR": "Desativar Cortana e localização na pesquisa",
			en: "Disable Cortana and search location"
		},
		summary: {
			"pt-BR": "Impede o uso de localização pela Pesquisa e desabilita a Cortana por política.",
			en: "Stops Search from using location and disables Cortana by policy."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AllowCortana e AllowSearchToUseLocation como 0 nas políticas de pesquisa.",
				en: "Sets AllowCortana and AllowSearchToUseLocation to 0 in search policies."
			},
			gains: {
				"pt-BR": "Menos uso de localização e da assistente em recursos de pesquisa.",
				en: "Less location and assistant use in search features."
			},
			loses: {
				"pt-BR": "Recursos de pesquisa que dependem de localização ou da Cortana deixam de responder.",
				en: "Search features that depend on location or Cortana stop responding."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\Windows Search",
			valueName: "AllowCortana",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\Windows Search",
			valueName: "AllowSearchToUseLocation",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"cortana",
			"pesquisa",
			"localizacao"
		]
	},
	{
		id: "disable-start-web-search",
		name: {
			"pt-BR": "Desativar resultados da web no menu Iniciar",
			en: "Disable Start web results"
		},
		summary: {
			"pt-BR": "Reduz a busca na web e o consentimento da Cortana no menu Iniciar.",
			en: "Reduces web search and Cortana consent in the Start menu."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define BingSearchEnabled e CortanaConsent como 0 no usuário atual.",
				en: "Sets BingSearchEnabled and CortanaConsent to 0 for the current user."
			},
			gains: {
				"pt-BR": "A pesquisa do menu Iniciar fica mais local e envia menos consultas.",
				en: "Start search stays more local and sends fewer queries."
			},
			loses: {
				"pt-BR": "Você deixa de receber resultados da web diretamente no menu Iniciar.",
				en: "You stop receiving web results directly in Start."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Search",
			valueName: "BingSearchEnabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Search",
			valueName: "CortanaConsent",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"pesquisa",
			"web",
			"privacidade"
		]
	},
	{
		id: "disable-cloud-consumer-content",
		name: {
			"pt-BR": "Desativar conteúdo de consumidor por política",
			en: "Disable consumer content by policy"
		},
		summary: {
			"pt-BR": "Bloqueia recursos e conteúdo de consumidor da nuvem no Windows.",
			en: "Blocks Windows cloud consumer features and content."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define três políticas de CloudContent que desativam recursos de consumidor e conteúdo otimizado para a nuvem.",
				en: "Sets three CloudContent policies that disable consumer features and cloud-optimized content."
			},
			gains: {
				"pt-BR": "Menos sugestões automáticas e conteúdo promocional em nível de máquina.",
				en: "Fewer automatic suggestions and promotional content at machine level."
			},
			loses: {
				"pt-BR": "Sugestões da Microsoft e alguns recursos de conta podem desaparecer.",
				en: "Microsoft suggestions and some account features may disappear."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Policies\\Microsoft\\Windows\\CloudContent",
				valueName: "DisableWindowsConsumerFeatures",
				value: {
					type: "REG_DWORD",
					data: 1
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Policies\\Microsoft\\Windows\\CloudContent",
				valueName: "DisableConsumerAccountStateContent",
				value: {
					type: "REG_DWORD",
					data: 1
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Policies\\Microsoft\\Windows\\CloudContent",
				valueName: "DisableCloudOptimizedContent",
				value: {
					type: "REG_DWORD",
					data: 1
				}
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"conteudo",
			"nuvem",
			"privacidade"
		]
	},
	{
		id: "disable-feedback-and-ceip-tasks",
		name: {
			"pt-BR": "Desativar tarefas de feedback e CEIP",
			en: "Disable feedback and CEIP tasks"
		},
		summary: {
			"pt-BR": "Desabilita tarefas de feedback e do Programa de Experiência do Cliente.",
			en: "Disables Feedback and Customer Experience Improvement Program tasks."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desabilita cinco tarefas agendadas de feedback e de telemetria do CEIP.",
				en: "Disables five Feedback and CEIP telemetry scheduled tasks."
			},
			gains: {
				"pt-BR": "Evita execuções periódicas de coleta dessas tarefas.",
				en: "Avoids periodic collection runs from these tasks."
			},
			loses: {
				"pt-BR": "O envio de feedback e alguns diagnósticos agendados ficam desativados.",
				en: "Feedback submission and some scheduled diagnostics are disabled."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Feedback\\Siuf\\DmClient",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Feedback\\Siuf\\DmClientOnScenarioDownload",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Customer Experience Improvement Program\\Consolidator",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Customer Experience Improvement Program\\UsbCeip",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Customer Experience Improvement Program\\KernelCeipTask",
				state: "disabled"
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"tarefas",
			"telemetria",
			"privacidade"
		]
	}
]);
// src/main/catalog/tweaks/services.ts
/**
* Serviços. Só entram serviços cujo alvo é restaurável e que não participam
* de segurança, atualização, rede essencial ou inicialização do sistema.
* Todos são manuais: desativar serviços pode quebrar recursos específicos.
*/
var servicesTweaks = defineTweaks([
	{
		id: "disable-maps-broker-service",
		name: {
			"pt-BR": "Desativar o serviço de mapas baixados",
			en: "Disable the downloaded maps service"
		},
		summary: {
			"pt-BR": "Desativa o MapsBroker, usado por aplicativos de mapas offline.",
			en: "Disables MapsBroker, used by offline map applications."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço MapsBroker para desabilitado.",
				en: "Changes the MapsBroker service startup type to disabled."
			},
			gains: {
				"pt-BR": "Evita um serviço em segundo plano que costuma ficar ocioso.",
				en: "Avoids a mostly idle background service."
			},
			loses: {
				"pt-BR": "Mapas offline do Windows e alguns aplicativos podem não funcionar.",
				en: "Windows offline maps and some apps may stop working."
			}
		},
		category: "services",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "MapsBroker",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"mapas",
			"segundo-plano"
		]
	},
	{
		id: "disable-media-sharing-service",
		name: {
			"pt-BR": "Desativar compartilhamento de mídia",
			en: "Disable media sharing"
		},
		summary: {
			"pt-BR": "Desativa o WMPNetworkSvc, usado para compartilhar mídia pela rede.",
			en: "Disables WMPNetworkSvc, used to share media over the network."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do WMPNetworkSvc para desabilitado.",
				en: "Changes the WMPNetworkSvc startup type to disabled."
			},
			gains: {
				"pt-BR": "Elimina um serviço de compartilhamento que a maioria dos usuários não usa.",
				en: "Removes a sharing service most users do not use."
			},
			loses: {
				"pt-BR": "O compartilhamento de mídia do Windows Media Player deixa de funcionar.",
				en: "Windows Media Player media sharing stops working."
			}
		},
		category: "services",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "WMPNetworkSvc",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"midia",
			"rede"
		]
	},
	{
		id: "disable-retail-demo-service",
		name: {
			"pt-BR": "Desativar o serviço de demonstração de varejo",
			en: "Disable the retail demo service"
		},
		summary: {
			"pt-BR": "Desativa o RetailDemo, usado em modo de demonstração em lojas.",
			en: "Disables RetailDemo, used in retail demonstration mode."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço RetailDemo para desabilitado.",
				en: "Changes the RetailDemo service startup type to disabled."
			},
			gains: {
				"pt-BR": "Remove um serviço de demonstração que não tem uso em um PC pessoal.",
				en: "Removes a demonstration service that has no use on a personal PC."
			},
			loses: {
				"pt-BR": "O modo de demonstração de varejo deixa de funcionar.",
				en: "Retail demonstration mode stops working."
			}
		},
		category: "services",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "RetailDemo",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"varejo",
			"segundo-plano"
		]
	},
	{
		id: "disable-geolocation-service",
		name: {
			"pt-BR": "Desativar o serviço de localização",
			en: "Disable the location service"
		},
		summary: {
			"pt-BR": "Desativa o LFSvc e reduz o uso de localização pelo sistema.",
			en: "Disables LFSvc and reduces system location use."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço LFSvc para desabilitado.",
				en: "Changes the LFSvc service startup type to disabled."
			},
			gains: {
				"pt-BR": "Reduz a coleta de localização em segundo plano.",
				en: "Reduces background location collection."
			},
			loses: {
				"pt-BR": "Recursos que dependem de localização, como clima e mapas, podem deixar de funcionar corretamente.",
				en: "Features that depend on location, such as weather and maps, may stop working correctly."
			}
		},
		category: "services",
		risk: "moderate",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "LFSvc",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"localizacao",
			"privacidade"
		]
	},
	{
		id: "disable-windows-search-service",
		name: {
			"pt-BR": "Desativar o serviço de Pesquisa do Windows",
			en: "Disable the Windows Search service"
		},
		summary: {
			"pt-BR": "Desativa o WSearch e a indexação em segundo plano.",
			en: "Disables WSearch and background indexing."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço WSearch para desabilitado.",
				en: "Changes the WSearch service startup type to disabled."
			},
			gains: {
				"pt-BR": "Pode reduzir o uso de disco e CPU em máquinas com muitos arquivos; o efeito varia.",
				en: "May reduce disk and CPU use on machines with many files; results vary."
			},
			loses: {
				"pt-BR": "A pesquisa do menu Iniciar e do Explorer fica mais lenta e limitada; resultados indexados podem sumir.",
				en: "Start and Explorer search become slower and limited; indexed results may disappear."
			}
		},
		category: "services",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "WSearch",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"pesquisa",
			"indexacao"
		]
	},
	{
		id: "disable-sysmain-service",
		name: {
			"pt-BR": "Desativar o serviço SysMain",
			en: "Disable the SysMain service"
		},
		summary: {
			"pt-BR": "Desativa o SysMain, antigo Superfetch, que pré-carrega aplicativos.",
			en: "Disables SysMain, formerly Superfetch, which preloads applications."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço SysMain para desabilitado.",
				en: "Changes the SysMain service startup type to disabled."
			},
			gains: {
				"pt-BR": "Pode reduzir atividade de disco em alguns sistemas. Em SSDs o ganho costuma ser pequeno ou nulo.",
				en: "May reduce disk activity on some systems. On SSDs the gain is usually small or zero."
			},
			loses: {
				"pt-BR": "A abertura de aplicativos pode ficar mais lenta, sobretudo em HDs e em PCs com pouca RAM.",
				en: "App launches may become slower, especially on HDDs and low-RAM PCs."
			}
		},
		category: "services",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "SysMain",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"sysmain",
			"disco"
		]
	}
]);
// src/main/catalog/tweaks/startup.ts
/**
* Inicialização. O estado é o mesmo usado pelo Gerenciador de Tarefas do
* Windows (StartupApproved); nenhum arquivo ou valor Run é apagado.
*/
var startupTweaks = defineTweaks([
	{
		id: "disable-spotify-startup",
		name: {
			"pt-BR": "Impedir o Spotify de iniciar com o Windows",
			en: "Stop Spotify from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Spotify do usuário atual.",
			en: "Disables the Spotify startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada Spotify em StartupApproved como desativada, sem remover o valor Run.",
				en: "Marks the Spotify StartupApproved entry as disabled without removing the Run value."
			},
			gains: {
				"pt-BR": "O aplicativo deixa de abrir sozinho no login e consome menos recursos no início.",
				en: "The app stops opening by itself at sign-in and uses fewer resources at startup."
			},
			loses: {
				"pt-BR": "Você precisa abrir o Spotify manualmente quando quiser usá-lo.",
				en: "You need to open Spotify manually when you want to use it."
			}
		},
		category: "startup",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "Spotify",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"spotify",
			"inicializacao",
			"segundo-plano"
		]
	},
	{
		id: "disable-steam-startup",
		name: {
			"pt-BR": "Impedir o Steam de iniciar com o Windows",
			en: "Stop Steam from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Steam do usuário atual.",
			en: "Disables the Steam startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada Steam em StartupApproved como desativada, sem remover o valor Run.",
				en: "Marks the Steam StartupApproved entry as disabled without removing the Run value."
			},
			gains: {
				"pt-BR": "O Steam deixa de abrir sozinho no login e reduz a atividade inicial.",
				en: "Steam stops opening by itself at sign-in and reduces startup activity."
			},
			loses: {
				"pt-BR": "Você precisa abrir o Steam manualmente; jogos que dependem dele podem não iniciar por atalho.",
				en: "You need to open Steam manually; games that depend on it may not start from a shortcut."
			}
		},
		category: "startup",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "Steam",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"steam",
			"inicializacao",
			"segundo-plano"
		]
	},
	{
		id: "disable-discord-startup",
		name: {
			"pt-BR": "Impedir o Discord de iniciar com o Windows",
			en: "Stop Discord from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Discord do usuário atual.",
			en: "Disables the Discord startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada Discord em StartupApproved como desativada, sem remover o valor Run.",
				en: "Marks the Discord StartupApproved entry as disabled without removing the Run value."
			},
			gains: {
				"pt-BR": "O Discord deixa de abrir sozinho no login e reduz a atividade inicial.",
				en: "Discord stops opening by itself at sign-in and reduces startup activity."
			},
			loses: {
				"pt-BR": "Você deixa de receber notificações até abrir o Discord manualmente.",
				en: "You stop receiving notifications until you open Discord manually."
			}
		},
		category: "startup",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "Discord",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"discord",
			"inicializacao",
			"segundo-plano"
		]
	}
]);
// src/main/catalog/tweaks/storage.ts
/** Tweaks de armazenamento já existentes; a Fase 5 amplia esta categoria. */
var storageTweaks = defineTweaks([{
	id: "disable-hibernation",
	name: {
		"pt-BR": "Desativar a hibernação",
		en: "Disable hibernation"
	},
	summary: {
		"pt-BR": "Desliga a hibernação e libera o espaço do arquivo hiberfil.sys.",
		en: "Turns off hibernation and frees the hiberfil.sys space."
	},
	description: {
		whatItDoes: {
			"pt-BR": "Executa powercfg /hibernate off e remove o arquivo de hibernação.",
			en: "Runs powercfg /hibernate off and removes the hibernation file."
		},
		gains: {
			"pt-BR": "Libera espaço em disco equivalente à memória RAM configurada.",
			en: "Frees disk space roughly equal to configured RAM."
		},
		loses: {
			"pt-BR": "Você perde a hibernação e a Inicialização Rápida. Notebooks podem desligar mais lentamente.",
			en: "You lose hibernation and Fast Startup. Laptops may shut down more slowly."
		}
	},
	category: "storage",
	risk: "moderate",
	effect: "small",
	requiresRestart: true,
	requiresElevation: true,
	operations: [{
		kind: "powercfgHibernate",
		enabled: false
	}],
	recommendedFor: ["gamer", "maximum"],
	tags: [
		"hibernacao",
		"disco",
		"energia"
	]
}]);
Object.freeze({
	privacy: privacyTweaks,
	performance: performanceTweaks,
	interface: interfaceTweaks,
	gaming: gamingTweaks,
	input: inputTweaks,
	network: networkTweaks,
	startup: startupTweaks,
	services: servicesTweaks,
	debloat: debloatTweaks,
	storage: storageTweaks
});
var ALL_BUILT_IN_TWEAKS = Object.freeze([
	...privacyTweaks,
	...performanceTweaks,
	...interfaceTweaks,
	...gamingTweaks,
	...inputTweaks,
	...networkTweaks,
	...startupTweaks,
	...servicesTweaks,
	...debloatTweaks,
	...storageTweaks
]);
// src/shared/recommendation.ts
/**
* PONTUAÇÃO E MODO INTELIGENTE
* -----------------------------------------------------------------------------
* A pontuação é uma heurística transparente, não uma promessa de FPS.
* Toda recomendação carrega os motivos e o efeito honesto.
*/
var OptimizationScoreBandSchema = zod.z.enum([
	"excellent",
	"good",
	"fair",
	"poor",
	"critical"
]);
var OptimizationScoreComponentSchema = zod.z.object({
	id: StableIdSchema,
	labelKey: I18nKeySchema,
	score: zod.z.number().int().min(0).max(100),
	weight: zod.z.number().min(0).max(1),
	detailKey: I18nKeySchema.optional()
}).strict();
var OptimizationScoreSchema = zod.z.object({
	score: zod.z.number().int().min(0).max(100),
	band: OptimizationScoreBandSchema,
	components: zod.z.array(OptimizationScoreComponentSchema).max(12),
	computedAt: IsoDateTimeSchema
}).strict();
function bandForScore(score) {
	if (score >= 90) return "excellent";
	if (score >= 75) return "good";
	if (score >= 55) return "fair";
	if (score >= 35) return "poor";
	return "critical";
}
var RecommendationReasonSchema = zod.z.object({
	code: zod.z.string().min(2).max(80).regex(/^[a-z0-9][a-z0-9._-]*$/),
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var RecommendedTweakSchema = zod.z.object({
	tweakId: StableIdSchema,
	recommended: zod.z.boolean(),
	preselected: zod.z.boolean(),
	risk: RiskLevelSchema,
	effect: EffectLevelSchema,
	reasons: zod.z.array(RecommendationReasonSchema).max(6).prefault([])
}).strict();
var OptimizationPlanExclusionSchema = zod.z.object({
	tweakId: StableIdSchema,
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var OptimizationProfileDefinitionSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: OptimizationProfileIdSchema,
	name: LocalizedTextSchema,
	description: LocalizedTextSchema,
	riskCeiling: RiskLevelSchema,
	/** Perfis modelo remotos podem indicar explicitamente seus tweaks. */
	tweakIds: zod.z.array(StableIdSchema).max(400).prefault([]),
	builtIn: zod.z.boolean().prefault(false)
}).strict();
var OptimizationPlanWarningSchema = zod.z.object({
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var OptimizationPlanSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	generatedAt: IsoDateTimeSchema,
	profileId: OptimizationProfileIdSchema,
	score: OptimizationScoreSchema,
	estimatedScoreAfter: zod.z.number().int().min(0).max(100),
	tweakIds: zod.z.array(StableIdSchema),
	preselectedTweakIds: zod.z.array(StableIdSchema),
	recommended: zod.z.array(RecommendedTweakSchema),
	exclusions: zod.z.array(OptimizationPlanExclusionSchema).max(200),
	warnings: zod.z.array(OptimizationPlanWarningSchema).max(20).prefault([]),
	requiresRestart: zod.z.boolean(),
	estimatedDurationSec: zod.z.number().int().nonnegative()
}).strict();
var BeforeAfterMetricsSchema = zod.z.object({
	capturedAt: IsoDateTimeSchema,
	backgroundProcesses: zod.z.number().int().nonnegative(),
	idleRamMb: zod.z.number().nonnegative(),
	activeServices: zod.z.number().int().nonnegative(),
	bootTimeSeconds: zod.z.number().nonnegative().nullable().prefault(null)
}).strict();
var SmartOptimizationRequestSchema = zod.z.object({
	profileId: OptimizationProfileIdSchema,
	dryRun: zod.z.boolean().prefault(false),
	createRestorePoint: zod.z.boolean().prefault(true),
	allowAdvanced: zod.z.boolean().prefault(false)
}).strict();
var SmartOptimizationResultSchema = zod.z.object({
	plan: OptimizationPlanSchema,
	before: BeforeAfterMetricsSchema,
	after: BeforeAfterMetricsSchema.nullable(),
	batch: TweakBatchResultSchema,
	scoreAfter: OptimizationScoreSchema.nullable(),
	requiresRestart: zod.z.boolean()
}).strict();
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
// src/shared/catalog.ts
/**
* CATÁLOGO REMOTO ASSINADO
* -----------------------------------------------------------------------------
* O payload é publicado como JSON canônico e assinado com Ed25519. O app só
* aceita catálogo com assinatura válida, versão >= última confiável e conteúdo
* aprovado pelos schemas abaixo + blocklist/allowlists (Fase 6).
*
* A chave privada NUNCA fica no repositório.
*/
var CatalogChangeKindSchema = zod.z.enum([
	"added",
	"changed",
	"removed",
	"fixed",
	"security"
]);
var CatalogChangeSchema = zod.z.object({
	kind: CatalogChangeKindSchema,
	text: LocalizedTextSchema
}).strict();
var CatalogChangelogEntrySchema = zod.z.object({
	catalogVersion: SemverSchema,
	releasedAt: IsoDateTimeSchema,
	changes: zod.z.array(CatalogChangeSchema).min(1).max(100)
}).strict();
var KilledTweakSchema = zod.z.object({
	tweakId: StableIdSchema,
	reason: LocalizedTextSchema,
	killedAt: IsoDateTimeSchema,
	replacementTweakId: StableIdSchema.optional()
}).strict();
/** Hash que fixa a versão pública do manifesto de saves (Ludusavi). */
var SaveManifestReferenceSchema = zod.z.object({
	url: HttpsUrlSchema,
	version: zod.z.string().min(1).max(80),
	sha256: Sha256HexSchema
}).strict();
function addDuplicateIssues(items, getKey, path, context) {
	const seen = /* @__PURE__ */ new Set();
	for (const item of items) {
		const key = getKey(item);
		if (seen.has(key)) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: `ID duplicado no catálogo: ${key}`,
			path: [...path]
		});
		seen.add(key);
	}
}
var CatalogPayloadSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	catalogVersion: SemverSchema,
	publishedAt: IsoDateTimeSchema,
	minAppVersion: SemverSchema,
	changelog: zod.z.array(CatalogChangelogEntrySchema).max(200).prefault([]),
	tweaks: zod.z.array(TweakDefinitionSchema).max(2e3).prefault([]),
	programs: zod.z.array(WingetPackageSchema).max(2e3).prefault([]),
	programCollections: zod.z.array(ProgramCollectionSchema).max(100).prefault([]),
	peripherals: zod.z.array(PeripheralCatalogEntrySchema).max(1e3).prefault([]),
	themes: zod.z.array(ThemeDefinitionSchema).max(200).prefault([]),
	optimizationProfiles: zod.z.array(OptimizationProfileDefinitionSchema).max(100).prefault([]),
	processKnowledge: zod.z.array(ProcessKnowledgeEntrySchema).max(1e4).prefault([]),
	achievements: zod.z.array(AchievementDefinitionSchema).max(1e3).prefault([]),
	mascotAccessories: zod.z.array(MascotAccessoryDefinitionSchema).max(200).prefault([]),
	killedTweaks: zod.z.array(KilledTweakSchema).max(1e3).prefault([]),
	saveManifest: SaveManifestReferenceSchema.optional()
}).strict().superRefine((catalog, context) => {
	addDuplicateIssues(catalog.tweaks, (item) => item.id, ["tweaks"], context);
	addDuplicateIssues(catalog.programs, (item) => item.id, ["programs"], context);
	addDuplicateIssues(catalog.programCollections, (item) => item.id, ["programCollections"], context);
	addDuplicateIssues(catalog.peripherals, (item) => item.id, ["peripherals"], context);
	addDuplicateIssues(catalog.themes, (item) => item.id, ["themes"], context);
	addDuplicateIssues(catalog.optimizationProfiles, (item) => item.id, ["optimizationProfiles"], context);
	addDuplicateIssues(catalog.processKnowledge, (item) => item.id, ["processKnowledge"], context);
	addDuplicateIssues(catalog.achievements, (item) => item.id, ["achievements"], context);
	addDuplicateIssues(catalog.mascotAccessories, (item) => item.id, ["mascotAccessories"], context);
	addDuplicateIssues(catalog.killedTweaks, (item) => item.tweakId, ["killedTweaks"], context);
});
var SignedCatalogEnvelopeSchema = zod.z.object({
	format: zod.z.literal("postformat-signed-catalog"),
	version: zod.z.literal(1),
	keyId: StableIdSchema,
	algorithm: zod.z.literal("ed25519"),
	canonicalization: zod.z.literal("postformat-json-v1"),
	signedAt: IsoDateTimeSchema,
	/** Assinatura Ed25519 (64 bytes em Base64). */
	signature: zod.z.string().length(88).regex(/^[A-Za-z0-9+/]{86}==$/, "Assinatura Ed25519 inválida"),
	payload: CatalogPayloadSchema
}).strict();
var CatalogSourceSchema = zod.z.enum([
	"remote",
	"cache",
	"bundled"
]);
var CatalogViewSchema = zod.z.object({
	source: CatalogSourceSchema,
	payload: CatalogPayloadSchema,
	signatureVerified: zod.z.boolean(),
	signatureKeyId: StableIdSchema.nullable().prefault(null),
	fetchedAt: IsoDateTimeSchema,
	cacheExpiresAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
var CatalogRefreshStatusSchema = zod.z.enum([
	"updated",
	"not-modified",
	"offline",
	"rejected"
]);
var CatalogRefreshResultSchema = zod.z.object({
	status: CatalogRefreshStatusSchema,
	source: CatalogSourceSchema,
	catalogVersion: SemverSchema,
	signatureKeyId: StableIdSchema.nullable().prefault(null),
	messageKey: I18nKeySchema,
	error: AppErrorSchema.optional()
}).strict();
var CatalogValidationIssueSchema = zod.z.object({
	severity: zod.z.enum(["error", "warning"]),
	path: zod.z.string().max(300),
	message: zod.z.string().max(500)
}).strict();
var CatalogValidationResultSchema = zod.z.object({
	valid: zod.z.boolean(),
	catalogVersion: SemverSchema.optional(),
	checkedAt: IsoDateTimeSchema,
	issues: zod.z.array(CatalogValidationIssueSchema)
}).strict();
/** Conteúdo kill-switched visível para o usuário. */
var CatalogKillSwitchNoticeSchema = zod.z.object({
	tweakId: StableIdSchema,
	reason: LocalizedTextSchema,
	killedAt: IsoDateTimeSchema
}).strict();
// src/shared/security/blocklist.ts
var ALLOWED = { allowed: true };
function deny$1(code, messageKey, details) {
	return {
		allowed: false,
		code,
		messageKey,
		details
	};
}
function reg(hive, key, values, allowSubkeys = false) {
	return {
		hive,
		key,
		values,
		allowSubkeys
	};
}
/**
* Allowlist de chaves de registro. O usuário/catálogo não pode escrever fora
* destas chaves. Chaves de segurança conhecidas também são barradas abaixo,
* mesmo que alguém tente adicioná-las aqui por engano.
*/
var ALLOWED_REGISTRY_KEYS = [
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\advertisinginfo", ["enabled"]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\contentdeliverymanager"),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\userprofileengagement", ["scoobesystemsettingenabled"]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\privacy", [
		"tailoredexperienceswithdiagnosticdataenabled",
		"publishuseractivities",
		"uploaduseractivities"
	]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\policies\\system", [
		"enableactivityfeed",
		"publishuseractivities",
		"uploaduseractivities"
	]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\cloudcontent"),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\backgroundaccessapplications", ["globaluserdisabled", "backgroundappglobaltoggle"]),
	reg("HKCU", "software\\microsoft\\windows\\windows error reporting", ["disabled"]),
	reg("HKLM", "software\\microsoft\\windows\\windows error reporting", ["disabled"]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\search"),
	reg("HKLM", "software\\policies\\microsoft\\windows\\windows search", ["allowcortana", "allowsearchtouselocation"]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\explorer\\advanced"),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\explorer\\visualeffects", ["visualfxsetting"]),
	reg("HKCU", "software\\classes\\clsid\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\inprocserver32", [""]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\themes\\personalize", [
		"appsuselighttheme",
		"systemuseslighttheme",
		"enabletransparency"
	]),
	reg("HKCU", "control panel\\mouse", [
		"mousespeed",
		"mousethreshold1",
		"mousethreshold2",
		"mousesensitivity",
		"mousehovertime"
	]),
	reg("HKCU", "control panel\\keyboard", [
		"keyboarddelay",
		"keyboardspeed",
		"initialkeyboardindicators"
	]),
	reg("HKCU", "control panel\\desktop", [
		"menushowdelay",
		"mousehovertime",
		"dragfullwindows",
		"smoothscroll",
		"userpreferencesmask"
	]),
	reg("HKCU", "control panel\\accessibility\\stickykeys", ["flags"]),
	reg("HKCU", "control panel\\accessibility\\filterkeys", ["flags"]),
	reg("HKCU", "control panel\\accessibility\\togglekeys", ["flags"]),
	reg("HKCU", "software\\microsoft\\gamebar"),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\gamedvr"),
	reg("HKCU", "system\\gameconfigstore", void 0, true),
	reg("HKLM", "software\\microsoft\\windows\\currentversion\\gamedvr", ["appcaptureenabled", "historicalcaptureenabled"]),
	reg("HKLM", "software\\policies\\microsoft\\windows\\gamedvr", ["allowgamedvr"]),
	reg("HKLM", "software\\microsoft\\windows nt\\currentversion\\multimedia\\systemprofile", ["systemresponsiveness", "networkthrottlingindex"]),
	reg("HKLM", "software\\microsoft\\windows nt\\currentversion\\multimedia\\systemprofile\\tasks\\games", [
		"gpu priority",
		"priority",
		"scheduling category",
		"sfio priority"
	]),
	reg("HKLM", "software\\policies\\microsoft\\windows\\psched", ["nonbesteffortlimit"]),
	reg("HKLM", "software\\microsoft\\windows\\currentversion\\deliveryoptimization\\config", ["dodownloadmode"]),
	reg("HKLM", "software\\policies\\microsoft\\windows\\deliveryoptimization", ["dodownloadmode"]),
	reg("HKLM", "software\\microsoft\\windows\\currentversion\\policies\\datacollection", ["allowtelemetry", "maxtelemetryallowed"]),
	reg("HKLM", "software\\policies\\microsoft\\windows\\datacollection", ["allowtelemetry", "maxtelemetryallowed"]),
	reg("HKLM", "software\\microsoft\\windows\\currentversion\\contentdeliverymanager"),
	reg("HKLM", "software\\policies\\microsoft\\windows\\cloudcontent", [
		"disablewindowsconsumerfeatures",
		"disableconsumeraccountstatecontent",
		"disablecloudoptimizedcontent"
	]),
	reg("HKLM", "system\\currentcontrolset\\control\\graphicsdrivers", ["hwschmode"]),
	reg("HKLM", "system\\currentcontrolset\\control\\session manager\\power", ["hiberbootenabled"]),
	reg("HKLM", "system\\currentcontrolset\\control", ["waittokillservicetimeout"]),
	reg("HKLM", "system\\currentcontrolset\\control\\session manager\\kernel", ["globaltimerresolutionrequests"]),
	reg("HKLM", "system\\currentcontrolset\\services\\mouclass\\parameters", ["mousedataqueuesize"]),
	reg("HKLM", "system\\currentcontrolset\\services\\kbdclass\\parameters", ["keyboarddataqueuesize"]),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\explorer\\startupapproved\\run"),
	reg("HKCU", "software\\microsoft\\windows\\currentversion\\explorer\\startupapproved\\startupfolder"),
	reg("HKLM", "software\\microsoft\\windows\\currentversion\\explorer\\startupapproved\\run"),
	reg("HKLM", "software\\microsoft\\windows\\currentversion\\explorer\\startupapproved\\startupfolder"),
	reg("HKLM", "system\\currentcontrolset\\services\\tcpip\\parameters\\interfaces", [
		"tcpackfrequency",
		"tcpnodelay",
		"tcpdelackticks"
	], true)
];
/** Somente estas chaves folha podem ser removidas por inteiro. */
var ALLOWED_REGISTRY_KEY_DELETIONS = /* @__PURE__ */ new Set(["hkcu\\software\\classes\\clsid\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\inprocserver32"]);
var BLOCKED_REGISTRY_FRAGMENTS = [
	{ fragment: "windows defender" },
	{ fragment: "windowsdefender" },
	{ fragment: "defender" },
	{ fragment: "windows firewall" },
	{ fragment: "windowsfirewall" },
	{ fragment: "firewall" },
	{ fragment: "mpssvc" },
	{ fragment: "sharedaccess" },
	{
		fragment: "currentversion\\policies\\system",
		hives: ["HKLM"]
	},
	{ fragment: "smartscreen" },
	{ fragment: "smart screen" },
	{ fragment: "windows update" },
	{ fragment: "windowsupdate" },
	{ fragment: "updateorchestrator" },
	{ fragment: "wuauserv" },
	{ fragment: "usosvc" },
	{ fragment: "waasmedic" },
	{ fragment: "servicing" },
	{ fragment: "secure boot" },
	{ fragment: "secureboot" },
	{ fragment: "device guard" },
	{ fragment: "deviceguard" },
	{ fragment: "hvci" },
	{ fragment: "credential guard" },
	{ fragment: "credentialguard" },
	{ fragment: "kernel dma" },
	{ fragment: "vulnerable driver" },
	{ fragment: "lsass" },
	{ fragment: "memory management" },
	{ fragment: "mitigation" },
	{ fragment: "spectre" },
	{ fragment: "meltdown" },
	{ fragment: "windows security" },
	{ fragment: "securityhealth" },
	{ fragment: "security center" },
	{ fragment: "wscsvc" },
	{ fragment: "sgrm" },
	{ fragment: "bitlocker" },
	{ fragment: "tpm" },
	{ fragment: "windows hello" },
	{ fragment: "antivirus" },
	{ fragment: "antispyware" },
	{ fragment: "winsxs" },
	{ fragment: "bcd00000000" }
];
var BLOCKED_REGISTRY_VALUE_NAMES = /* @__PURE__ */ new Set([
	"disableantispyware",
	"disableantivirus",
	"disablerealtimemonitoring",
	"disablebehaviormonitoring",
	"disableioavprotection",
	"disableonaccessprotection",
	"disablescriptscanning",
	"enablecontrolledfolderaccess",
	"attacksurfacereductionrules",
	"enablelua",
	"consentpromptbehavioradmin",
	"consentpromptbehavioruser",
	"promptonsecuredesktop",
	"enableinstallerdetection",
	"filteradministratortoken",
	"validateadmincodesignatures",
	"enablesmartscreen",
	"smartscreenenabled",
	"smartscreenfilter",
	"noautoupdate",
	"auoptions",
	"disablewindowsupdateaccess",
	"setdisableuxwuaccess",
	"donotconnecttowindowsupdateinternetlocations",
	"donotconnecttowindowsupdate",
	"pauseupdatesexpirytime",
	"pausefeatureupdatesstarttime",
	"pausequalityupdatesstarttime",
	"deferfeatureupdates",
	"deferfeatureupdatesperiodindays",
	"deferqualityupdates",
	"deferqualityupdatesperiodindays",
	"targetreleaseversion",
	"targetreleaseversioninfo",
	"featuresettingsoverride",
	"featuresettingsoverridemask",
	"mitigationoptions",
	"disableexceptionchainvalidation",
	"disabledynamiccode",
	"disableimageload",
	"disablefontload",
	"hvcidisable",
	"disablesecureboot",
	"vulnerabledriverblocklistenabled",
	"enablefirewall",
	"defaultinboundaction",
	"defaultoutboundaction",
	"disablenotifications",
	"puaprotection",
	"submitsamplesconsent",
	"spynetreporting",
	"securityhealth",
	"windefend",
	"defender",
	"mpssvc",
	"firewall",
	"wuauserv",
	"windowsupdate",
	"msmpeng",
	"nissrv",
	"sense"
]);
function normalizeRegistryKey$1(key) {
	return key.trim().replace(/\//g, "\\").replace(/\\+/g, "\\").replace(/^\\+|\\+$/g, "").toLowerCase();
}
function normalizeRegistryValueName(valueName) {
	return valueName.trim().toLowerCase();
}
function registryAllowEntryMatches(entry, hive, key, valueName) {
	if (entry.hive !== hive) return false;
	const exact = key === entry.key;
	const underSubkey = entry.allowSubkeys === true && key.startsWith(`${entry.key}\\`);
	if (!exact && !underSubkey) return false;
	if (!entry.values) return true;
	return entry.values.includes(normalizeRegistryValueName(valueName));
}
function validateRegistryTarget(hive, rawKey, rawValueName) {
	const key = normalizeRegistryKey$1(rawKey);
	const fullPath = `${hive.toLowerCase()}\\${key}`;
	const valueName = rawValueName === null ? null : normalizeRegistryValueName(rawValueName);
	for (const rule of BLOCKED_REGISTRY_FRAGMENTS) {
		if (rule.hives && !rule.hives.includes(hive)) continue;
		if (fullPath.includes(rule.fragment)) return deny$1("blocked", "security.blocked.registry", `segment:${rule.fragment}`);
	}
	if (valueName !== null && BLOCKED_REGISTRY_VALUE_NAMES.has(valueName)) return deny$1("blocked", "security.blocked.registry", "protected-value");
	if (valueName === null) {
		if (ALLOWED_REGISTRY_KEY_DELETIONS.has(fullPath)) return ALLOWED;
		return deny$1("not-allowlisted", "security.allowlist.registry", "key-deletion");
	}
	if (ALLOWED_REGISTRY_KEYS.some((entry) => registryAllowEntryMatches(entry, hive, key, valueName))) return ALLOWED;
	return deny$1("not-allowlisted", "security.allowlist.registry");
}
/**
* Usado pelo rollback/recovery para decidir se uma chave criada pelo tweak
* pode ser removida por inteiro. Reaproveita exatamente a mesma central de
* segurança (blocklist + allowlist específica de exclusão de chave).
*/
function isRegistryKeyDeletionAllowed(hive, key) {
	return validateRegistryTarget(hive, key, null).allowed;
}
/** Serviços que o catálogo pode alterar. Qualquer outro é recusado. */
var ALLOWED_SERVICES = /* @__PURE__ */ new Set([
	"diagtrack",
	"dmwappushservice",
	"sysmain",
	"wsearch",
	"wersvc",
	"dosvc",
	"mapsbroker",
	"wmpnetworksvc",
	"retaildemo",
	"lfsvc",
	"fax"
]);
var BLOCKED_SERVICES = /* @__PURE__ */ new Set([
	"windefend",
	"wdnissvc",
	"sense",
	"securityhealthservice",
	"mpssvc",
	"bfe",
	"sharedaccess",
	"wuauserv",
	"usosvc",
	"waasmedicsvc",
	"bits",
	"trustedinstaller",
	"cryptsvc",
	"keysvc",
	"keyiso",
	"samss",
	"rpcss",
	"dcomlaunch",
	"lsm",
	"power",
	"schedule",
	"winmgmt",
	"eventlog",
	"profsvc",
	"usermanager",
	"appinfo",
	"sgrmbroker",
	"sgrmagent",
	"tbs",
	"tpmhost",
	"ngcsvc",
	"ngcctnrsvc",
	"vaultsvc",
	"wbiosrvc"
]);
/** Lista exata de tarefas de privacidade/coleta que podem ser desativadas. */
var ALLOWED_SCHEDULED_TASKS = /* @__PURE__ */ new Set([
	"\\microsoft\\windows\\application experience\\microsoft compatibility appraiser",
	"\\microsoft\\windows\\application experience\\programdataupdater",
	"\\microsoft\\windows\\application experience\\startupapptask",
	"\\microsoft\\windows\\application experience\\pcapatchdbtask",
	"\\microsoft\\windows\\application experience\\aitagent",
	"\\microsoft\\windows\\autochk\\proxy",
	"\\microsoft\\windows\\customer experience improvement program\\consolidator",
	"\\microsoft\\windows\\customer experience improvement program\\usbceip",
	"\\microsoft\\windows\\customer experience improvement program\\kernelceiptask",
	"\\microsoft\\windows\\diskdiagnostic\\microsoft-windows-diskdiagnosticdatacollector",
	"\\microsoft\\windows\\feedback\\siuf\\dmclient",
	"\\microsoft\\windows\\feedback\\siuf\\dmclientonscenariodownload",
	"\\microsoft\\windows\\device information\\device",
	"\\microsoft\\windows\\windows error reporting\\queuereporting"
]);
var BLOCKED_TASK_FRAGMENTS = [
	"windows defender",
	"windows update",
	"updateorchestrator",
	"servicing",
	"securityhealth",
	"firewall",
	"bitlocker",
	"smartscreen",
	"tpm",
	"windowsbackup",
	"mitigation"
];
function normalizeTaskPath(taskPath) {
	let normalized = taskPath.trim().replace(/\//g, "\\").replace(/\\+/g, "\\").toLowerCase();
	if (!normalized.startsWith("\\")) normalized = `\\${normalized}`;
	if (normalized.endsWith("\\")) normalized = normalized.slice(0, -1);
	return normalized;
}
/** Pacotes de debloat permitidos; a operação aceita o Name, não o FullName. */
var ALLOWED_APPX_PACKAGES = /* @__PURE__ */ new Set([
	"microsoft.xboxapp",
	"microsoft.xboxgamingoverlay",
	"microsoft.xboxgameoverlay",
	"microsoft.xboxidentityprovider",
	"microsoft.xboxspeechtotextoverlay",
	"microsoft.gamingapp",
	"microsoft.549981c3f5f10",
	"microsoft.cortana",
	"clipchamp.clipchamp",
	"microsoft.bingnews",
	"microsoft.bingweather",
	"microsoft.microsoftsolitairecollection",
	"microsoft.getstarted",
	"microsoft.gethelp",
	"microsoft.windowsfeedbackhub",
	"microsoft.mixedreality.portal",
	"microsoft.skypeapp",
	"msteams",
	"microsoftteams",
	"microsoftwindows.client.webeexperience",
	"microsoft.onedrivesync",
	"microsoft.onedrive",
	"microsoft.microsoftofficehub",
	"microsoft.people",
	"microsoft.windowsmaps",
	"microsoft.zunemusic",
	"microsoft.zunevideo",
	"microsoft.todos",
	"microsoft.powerautomatedesktop",
	"microsoft.outlookforwindows",
	"microsoft.bingsearch"
]);
var PROTECTED_APPX_EXACT = /* @__PURE__ */ new Set([
	"microsoft.windowsstore",
	"microsoft.storepurchaseapp",
	"microsoft.desktopappinstaller",
	"microsoft.windowscalculator",
	"microsoft.windows.photos",
	"microsoft.windowsterminal",
	"microsoft.windows.notepad",
	"microsoft.paint",
	"microsoft.screensketch",
	"microsoft.windowscamera",
	"microsoft.windowssoundrecorder",
	"microsoft.windows.shellexperiencehost",
	"microsoft.windows.startmenuexperiencehost",
	"microsoft.windows.search",
	"microsoft.windows.cloudexperiencehost",
	"microsoft.aad.brokerplugin",
	"microsoft.accountscontrol",
	"microsoft.lockapp",
	"microsoft.sechealthui",
	"microsoft.microsoftedge.stable",
	"microsoft.win32webviewhost",
	"microsoft.winget.source"
]);
var PROTECTED_APPX_PREFIXES = [
	"microsoft.vclibs.",
	"microsoft.ui.xaml.",
	"microsoft.net.native.",
	"microsoft.windowsappruntime.",
	"microsoft.services.store.engine"
];
function isProtectedAppxPackage(packageName) {
	const normalized = packageName.trim().toLowerCase();
	return PROTECTED_APPX_EXACT.has(normalized) || PROTECTED_APPX_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}
/** Pares subgroup/setting de energia permitidos. */
var ALLOWED_POWERCFG_SETTINGS = /* @__PURE__ */ new Set([
	"2a737441-1930-4402-8d77-b2bebba308a3|48e6b7a6-50f5-4782-a5d4-53bb8f07e226",
	"54533251-82be-4824-96c1-47b60b740d00|be337238-0d82-4146-a960-4f3749d470c7",
	"54533251-82be-4824-96c1-47b60b740d00|94d3a615-a899-4ac5-ae2b-e4d8f634367f",
	"54533251-82be-4824-96c1-47b60b740d00|0cc5b647-c1df-4637-891a-dec35c318583",
	"0012ee47-9041-4b5d-9b77-535fba8b1442|6738e2c4-e8a5-4a42-b16a-e040e769756e"
]);
/** Apenas propriedades de driver conhecidas e seguras podem ser alteradas. */
var ALLOWED_ADAPTER_PROPERTY_KEYWORDS = /* @__PURE__ */ new Set([
	"*eee",
	"*greenethernet",
	"*flowcontrol",
	"*interruptmoderation"
]);
var FORBIDDEN_EXECUTABLES = /* @__PURE__ */ new Set([
	"bcdedit.exe",
	"cmd.exe",
	"wscript.exe",
	"cscript.exe",
	"mshta.exe",
	"powershell_ise.exe",
	"pwsh.exe",
	"rundll32.exe",
	"regsvr32.exe",
	"wmic.exe",
	"regedit.exe"
]);
function isForbiddenExecutable(executable) {
	return FORBIDDEN_EXECUTABLES.has(executable.trim().toLowerCase());
}
function validateService(serviceName) {
	const normalized = serviceName.trim().toLowerCase();
	if (BLOCKED_SERVICES.has(normalized)) return deny$1("blocked", "security.blocked.service");
	if (!ALLOWED_SERVICES.has(normalized)) return deny$1("not-allowlisted", "security.allowlist.service");
	return ALLOWED;
}
function validateScheduledTask(taskPath) {
	const normalized = normalizeTaskPath(taskPath);
	if (BLOCKED_TASK_FRAGMENTS.some((fragment) => normalized.includes(fragment))) return deny$1("blocked", "security.blocked.task");
	if (!ALLOWED_SCHEDULED_TASKS.has(normalized)) return deny$1("not-allowlisted", "security.allowlist.task");
	return ALLOWED;
}
function validateAppxRemoval(packageName) {
	const normalized = packageName.trim().toLowerCase();
	if (isProtectedAppxPackage(normalized)) return deny$1("protected", "security.appx.protected");
	if (!ALLOWED_APPX_PACKAGES.has(normalized)) return deny$1("not-allowlisted", "security.allowlist.appx");
	return ALLOWED;
}
function validatePowercfgSetting(subgroupId, settingId) {
	const pair = `${subgroupId.toLowerCase()}|${settingId.toLowerCase()}`;
	if (!ALLOWED_POWERCFG_SETTINGS.has(pair)) return deny$1("not-allowlisted", "security.allowlist.powercfg");
	return ALLOWED;
}
function validateStartupItem(identifier) {
	const normalized = identifier.trim().toLowerCase();
	if ([
		"defender",
		"windefend",
		"securityhealth",
		"windows update",
		"windowsupdate",
		"firewall",
		"smartscreen",
		"sense",
		"msmpeng",
		"nissrv"
	].some((fragment) => normalized.includes(fragment))) return deny$1("blocked", "security.blocked.startupItem");
	return ALLOWED;
}
/** Ponto único usado pelo main e, obrigatoriamente, pelo helper elevado. */
function validateOperationSecurity(operation) {
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": return validateRegistryTarget(operation.hive, operation.key, operation.valueName);
		case "registryDeleteKey": return validateRegistryTarget(operation.hive, operation.key, null);
		case "serviceStartType": return validateService(operation.serviceName);
		case "scheduledTaskState": return validateScheduledTask(operation.taskPath);
		case "appxRemove": return validateAppxRemoval(operation.packageName);
		case "powercfgSetting": return validatePowercfgSetting(operation.subgroupGuid, operation.settingGuid);
		case "powercfgScheme":
		case "powercfgHibernate": return ALLOWED;
		case "netAdapterProperty":
			if (!ALLOWED_ADAPTER_PROPERTY_KEYWORDS.has(operation.registryKeyword.toLowerCase())) return deny$1("not-allowlisted", "security.allowlist.adapterProperty");
			return ALLOWED;
		case "tcpInterfaceSetting":
		case "netAdapterPowerManagement":
		case "dnsServers":
		case "fileCleanup": return ALLOWED;
		case "startupItemState": return validateStartupItem(operation.identifier);
		default: return operation;
	}
}
var AllowedExecutableSchema = zod.z.enum([
	"reg.exe",
	"powershell.exe",
	"sc.exe",
	"schtasks.exe",
	"powercfg.exe",
	"dism.exe",
	"winget.exe",
	"robocopy.exe",
	"ping.exe",
	"sfc.exe",
	"netsh.exe"
]);
var MAX_COMMAND_OUTPUT_CHARS = 2e6;
var CommandArgumentSchema = zod.z.string().max(8192).refine((value) => !/[\u0000\r\n]/.test(value), "Argumento contém caracteres de controle proibidos");
var CommandRequestSchema = zod.z.object({
	executable: AllowedExecutableSchema,
	args: zod.z.array(CommandArgumentSchema).max(96),
	timeoutMs: zod.z.number().int().min(1e3).max(12e5).prefault(6e4),
	requiresElevation: zod.z.boolean().prefault(false),
	/** Identificador técnico curto, sem dados pessoais. */
	purpose: zod.z.string().min(3).max(160).regex(/^[a-z0-9][a-z0-9._-]*$/),
	/** Saída sensível (ex.: contém caminhos) não pode ser logada. */
	sensitiveOutput: zod.z.boolean().prefault(false),
	/**
	* Ambiente adicional para templates PowerShell fixos. Uso INTERNO do
	* main/helper; nunca é exposto ao renderer. Nenhum valor é logado.
	*/
	env: zod.z.record(zod.z.string().max(64).regex(/^[A-Z_][A-Z0-9_]*$/, "Nome de variável de ambiente inválido"), zod.z.string().max(4096).refine((value) => !/[\u0000-\u001F\u007F]/.test(value), "Variável de ambiente contém caracteres de controle")).prefault({})
}).strict();
zod.z.object({
	executable: AllowedExecutableSchema,
	mode: OperationModeSchema,
	dryRun: zod.z.boolean(),
	exitCode: zod.z.number().int().nullable(),
	stdout: zod.z.string().max(MAX_COMMAND_OUTPUT_CHARS),
	stderr: zod.z.string().max(MAX_COMMAND_OUTPUT_CHARS),
	durationMs: zod.z.number().nonnegative(),
	timedOut: zod.z.boolean()
}).strict();
zod.z.object({
	executable: AllowedExecutableSchema,
	args: zod.z.array(CommandArgumentSchema),
	requiresElevation: zod.z.boolean(),
	purpose: zod.z.string().max(160),
	/** Representação apenas visual; NUNCA é passada a um shell. */
	display: zod.z.string().max(4096)
}).strict();
zod.z.object({
	messageKey: I18nKeySchema,
	purpose: zod.z.string().max(160),
	exitCode: zod.z.number().int().nullable()
}).strict();
// src/shared/tweak-command-plan.ts
var FULL_REGISTRY_HIVES = {
	HKLM: "HKEY_LOCAL_MACHINE",
	HKCU: "HKEY_CURRENT_USER",
	HKCR: "HKEY_CLASSES_ROOT",
	HKU: "HKEY_USERS",
	HKCC: "HKEY_CURRENT_CONFIG"
};
function unsupported$3(kind) {
	return {
		ok: false,
		error: createAppError({
			code: "UNSUPPORTED",
			messageKey: "errors.helper.operationNotImplemented",
			params: { kind },
			retryable: false
		})
	};
}
function command(input) {
	return CommandRequestSchema.parse(input);
}
function registryRequiresElevation(hive) {
	return hive !== "HKCU";
}
function formatRegistryData(value) {
	switch (value.type) {
		case "REG_SZ":
		case "REG_EXPAND_SZ": return value.data;
		case "REG_DWORD":
		case "REG_QWORD": return String(value.data);
		case "REG_BINARY": return value.data.toUpperCase();
		case "REG_MULTI_SZ": return null;
		default: return value;
	}
}
function planRegistrySet(operation) {
	const data = formatRegistryData(operation.value);
	if (data === null) return {
		ok: false,
		error: createAppError({
			code: "UNSUPPORTED",
			messageKey: "errors.helper.registryTypeNotSupported",
			params: { type: operation.value.type },
			retryable: false
		})
	};
	const args = ["add", `${operation.hive}\\${operation.key}`];
	if (operation.valueName === "") args.push("/ve");
	else args.push("/v", operation.valueName);
	args.push("/t", operation.value.type, "/d", data, "/f");
	return {
		ok: true,
		plan: { commands: [command({
			executable: "reg.exe",
			args,
			purpose: "tweak.registry.set",
			requiresElevation: registryRequiresElevation(operation.hive),
			sensitiveOutput: true
		})] }
	};
}
function planRegistryDelete(operation) {
	const args = ["delete", `${operation.hive}\\${operation.key}`];
	if (operation.valueName === "") args.push("/ve");
	else args.push("/v", operation.valueName);
	args.push("/f");
	return {
		ok: true,
		plan: { commands: [command({
			executable: "reg.exe",
			args,
			purpose: "tweak.registry.delete",
			requiresElevation: registryRequiresElevation(operation.hive),
			sensitiveOutput: true
		})] }
	};
}
function planRegistryDeleteKey(operation) {
	const fullPath = `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`;
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				[
					"$ErrorActionPreference = 'Stop'",
					"$path = 'Registry::' + $env:PF_REGISTRY_KEY",
					"if (-not (Test-Path -LiteralPath $path)) { exit 0 }",
					"$children = @(Get-ChildItem -LiteralPath $path -ErrorAction Stop)",
					"if ($children.Count -gt 0) { exit 9 }",
					"Remove-Item -LiteralPath $path -Force -ErrorAction Stop"
				].join("; ")
			],
			purpose: "tweak.registry.delete-key",
			requiresElevation: registryRequiresElevation(operation.hive),
			sensitiveOutput: true,
			env: { PF_REGISTRY_KEY: fullPath }
		})] }
	};
}
function planService(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "sc.exe",
			args: [
				"config",
				operation.serviceName,
				"start=",
				operation.startType
			],
			purpose: "tweak.service.start-type",
			requiresElevation: true,
			sensitiveOutput: true
		})] }
	};
}
function planTask(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "schtasks.exe",
			args: [
				"/Change",
				"/TN",
				operation.taskPath,
				operation.state === "enabled" ? "/ENABLE" : "/DISABLE"
			],
			purpose: "tweak.task.state",
			requiresElevation: true,
			sensitiveOutput: true
		})] }
	};
}
function planPowercfgSetting(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powercfg.exe",
			args: [
				"/setacvalueindex",
				"SCHEME_CURRENT",
				operation.subgroupGuid,
				operation.settingGuid,
				String(operation.valueAc)
			],
			purpose: "tweak.powercfg.set-ac",
			requiresElevation: true,
			sensitiveOutput: true
		}), command({
			executable: "powercfg.exe",
			args: [
				"/setdcvalueindex",
				"SCHEME_CURRENT",
				operation.subgroupGuid,
				operation.settingGuid,
				String(operation.valueDc)
			],
			purpose: "tweak.powercfg.set-dc",
			requiresElevation: true,
			sensitiveOutput: true
		})] }
	};
}
function planPowercfgScheme(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powercfg.exe",
			args: ["/setactive", resolvePowerSchemeGuid(operation.scheme)],
			purpose: "tweak.powercfg.set-scheme",
			requiresElevation: true,
			sensitiveOutput: true
		})] }
	};
}
function planPowercfgHibernate(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powercfg.exe",
			args: ["/hibernate", operation.enabled ? "on" : "off"],
			purpose: "tweak.powercfg.hibernate",
			requiresElevation: true,
			sensitiveOutput: true
		})] }
	};
}
var NETWORK_SELECTOR_PREFIX = [
	"$ErrorActionPreference = 'Stop'",
	"function Get-PfNetworkKind($adapter) {",
	"if ($adapter.MediaType -match '802\\.11') { return 'wifi' }",
	"if ($adapter.MediaType -eq '802.3') { return 'ethernet' }",
	"if ($adapter.MediaType -match 'Tunnel') { return 'vpn' }",
	"return 'other'",
	"}",
	"$adapters = @()",
	"if ($env:PF_NET_SELECTOR_MODE -eq 'guid') {",
	"$targetGuid = ([string]$env:PF_NET_GUID).ToLowerInvariant()",
	"$adapters = @(Get-NetAdapter -Physical -ErrorAction Stop | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@(\"{\",\"}\")).ToLowerInvariant() -eq $targetGuid })",
	"} else {",
	"  $kinds = @($env:PF_NET_KINDS -split \",\")",
	"  $adapters = @(Get-NetAdapter -Physical -ErrorAction Stop | Where-Object { $_.Status -eq \"Up\" -and ($kinds -contains (Get-PfNetworkKind $_)) })",
	"}",
	"if ($adapters.Count -eq 0) { exit 9 }"
].join("; ");
function networkSelectorEnv(selector) {
	if (selector.mode === "interface-guid") return {
		PF_NET_SELECTOR_MODE: "guid",
		PF_NET_GUID: selector.interfaceGuid.toLowerCase()
	};
	return {
		PF_NET_SELECTOR_MODE: "active",
		PF_NET_KINDS: selector.kinds.join(",")
	};
}
function planNetAdapterProperty(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				[
					NETWORK_SELECTOR_PREFIX,
					"foreach ($adapter in $adapters) {",
					"  Set-NetAdapterAdvancedProperty -InputObject $adapter -RegistryKeyword $env:PF_ADAPTER_KEYWORD -RegistryValue $env:PF_ADAPTER_VALUE -NoRestart -ErrorAction Stop",
					"}"
				].join("; ")
			],
			purpose: "tweak.network.adapter-property",
			requiresElevation: true,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: {
				...networkSelectorEnv(operation.selector),
				PF_ADAPTER_KEYWORD: operation.registryKeyword,
				PF_ADAPTER_VALUE: operation.value
			}
		})] }
	};
}
function planTcpInterfaceSetting(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				[
					NETWORK_SELECTOR_PREFIX,
					"foreach ($adapter in $adapters) {",
					"  $guid = ([string]$adapter.InterfaceGuid).Trim([char[]]@(\"{\",\"}\")).ToLowerInvariant()",
					"  $key = \"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\{\" + $guid + \"}\"",
					"  if (-not (Test-Path -LiteralPath $key)) { New-Item -Path $key -Force | Out-Null }",
					"  if ($env:PF_NAGLE_ENABLED -eq 'false') {",
					"    New-ItemProperty -LiteralPath $key -Name TcpAckFrequency -PropertyType DWord -Value 1 -Force | Out-Null",
					"    New-ItemProperty -LiteralPath $key -Name TCPNoDelay -PropertyType DWord -Value 1 -Force | Out-Null",
					"    New-ItemProperty -LiteralPath $key -Name TcpDelAckTicks -PropertyType DWord -Value 0 -Force | Out-Null",
					"  } else {",
					"    foreach ($name in @(\"TcpAckFrequency\",\"TCPNoDelay\",\"TcpDelAckTicks\")) { Remove-ItemProperty -LiteralPath $key -Name $name -ErrorAction SilentlyContinue }",
					"  }",
					"}"
				].join("; ")
			],
			purpose: "tweak.network.tcp-interface",
			requiresElevation: true,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: {
				...networkSelectorEnv(operation.selector),
				PF_NAGLE_ENABLED: operation.nagleEnabled ? "true" : "false"
			}
		})] }
	};
}
function planNetAdapterPowerManagement(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				[
					NETWORK_SELECTOR_PREFIX,
					"foreach ($adapter in $adapters) {",
					"  $mode = if ($env:PF_POWER_SAVING -eq 'true') { 'Enabled' } else { 'Disabled' }",
					"  Set-NetAdapterPowerManagement -InputObject $adapter -SelectiveSuspend $mode -NoRestart -ErrorAction Stop",
					"}"
				].join("; ")
			],
			purpose: "tweak.network.adapter-power",
			requiresElevation: true,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: {
				...networkSelectorEnv(operation.selector),
				PF_POWER_SAVING: operation.powerSavingEnabled ? "true" : "false"
			}
		})] }
	};
}
function planDnsServers(operation) {
	return {
		ok: true,
		plan: { commands: [command({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				[
					NETWORK_SELECTOR_PREFIX,
					"foreach ($adapter in $adapters) {",
					"  $servers = @(($env:PF_DNS_SERVERS | ConvertFrom-Json))",
					"  Set-DnsClientServerAddress -InterfaceIndex $adapter.InterfaceIndex -ResetServerAddresses -ErrorAction Stop",
					"  if ($servers.Count -gt 0) { Set-DnsClientServerAddress -InterfaceIndex $adapter.InterfaceIndex -ServerAddresses $servers -ErrorAction Stop }",
					"}"
				].join("; ")
			],
			purpose: "tweak.network.dns-servers",
			requiresElevation: true,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: {
				...networkSelectorEnv(operation.selector),
				PF_DNS_SERVERS: JSON.stringify(operation.servers)
			}
		})] }
	};
}
var STARTUP_APPROVED_SUBKEY = "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved";
function startupApprovalKey$1(scope, source) {
	return `${scope === "user" ? "HKCU" : "HKLM"}\\${STARTUP_APPROVED_SUBKEY}\\${source === "registry-run" ? "Run" : "StartupFolder"}`;
}
function planStartupItemState(operation) {
	const fullKey = startupApprovalKey$1(operation.scope, operation.source);
	return {
		ok: true,
		plan: { commands: [command({
			executable: "reg.exe",
			args: operation.enabled ? [
				"delete",
				fullKey,
				"/v",
				operation.identifier,
				"/f"
			] : [
				"add",
				fullKey,
				"/v",
				operation.identifier,
				"/t",
				"REG_BINARY",
				"/d",
				"030000000000000000000000",
				"/f"
			],
			purpose: "tweak.startup.state",
			requiresElevation: operation.scope === "machine",
			sensitiveOutput: true
		})] }
	};
}
/** Gera um plano somente após a operação ter passado pela central de segurança. */
function planOperation(operation) {
	switch (operation.kind) {
		case "registrySet": return planRegistrySet(operation);
		case "registryDelete": return planRegistryDelete(operation);
		case "registryDeleteKey": return planRegistryDeleteKey(operation);
		case "serviceStartType": return planService(operation);
		case "scheduledTaskState": return planTask(operation);
		case "powercfgSetting": return planPowercfgSetting(operation);
		case "powercfgScheme": return planPowercfgScheme(operation);
		case "powercfgHibernate": return planPowercfgHibernate(operation);
		case "netAdapterProperty": return planNetAdapterProperty(operation);
		case "tcpInterfaceSetting": return planTcpInterfaceSetting(operation);
		case "netAdapterPowerManagement": return planNetAdapterPowerManagement(operation);
		case "dnsServers": return planDnsServers(operation);
		case "startupItemState": return planStartupItemState(operation);
		case "appxRemove":
		case "fileCleanup": return unsupported$3(operation.kind);
		default: return unsupported$3(operation);
	}
}
/**
* Regra de roteamento derivada do plano, não de um campo do catálogo. Se uma
* operação ainda não é executável, retorna true para que o chamador a trate
* como não suportada antes de iniciar o helper.
*/
function operationRequiresElevation(operation) {
	const plan = planOperation(operation);
	if (!plan.ok) return true;
	return plan.plan.commands.some((command) => command.requiresElevation);
}
// src/main/catalog/validator.ts
function issue$1(severity, path, message) {
	return {
		severity,
		path: path.slice(0, 300) || "catalog",
		message: message.slice(0, 500)
	};
}
function zodPath(path) {
	return path.length > 0 ? path.map((part) => String(part)).join(".") : "catalog";
}
function extractCatalogVersion(raw) {
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return void 0;
	const value = raw.catalogVersion;
	return typeof value === "string" && SemverSchema.safeParse(value).success ? value : void 0;
}
function normalizeRegistryKey(value) {
	return value.trim().replace(/\//g, "\\").replace(/\\+/g, "\\").replace(/^\\+|\\+$/g, "").toLowerCase();
}
function selectorKey$1(selector) {
	return selector.mode === "interface-guid" ? `guid:${selector.interfaceGuid.toLowerCase()}` : `active:${[...selector.kinds].sort().join(",")}`;
}
function describeTarget(operation) {
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": return {
			key: `registry:${operation.hive}:${normalizeRegistryKey(operation.key)}:${operation.valueName.toLowerCase()}`,
			fingerprint: operation.kind === "registrySet" ? `set:${JSON.stringify(operation.value)}` : "delete"
		};
		case "registryDeleteKey": return {
			key: `registry-key:${operation.hive}:${normalizeRegistryKey(operation.key)}`,
			fingerprint: "delete-key"
		};
		case "serviceStartType": return {
			key: `service:${operation.serviceName.toLowerCase()}`,
			fingerprint: `start:${operation.startType}`
		};
		case "scheduledTaskState": return {
			key: `task:${operation.taskPath.toLowerCase()}`,
			fingerprint: `state:${operation.state}`
		};
		case "powercfgSetting": return {
			key: `powercfg:${operation.subgroupGuid.toLowerCase()}:${operation.settingGuid.toLowerCase()}`,
			fingerprint: `ac:${operation.valueAc},dc:${operation.valueDc}`
		};
		case "powercfgScheme": return {
			key: "powercfg-scheme",
			fingerprint: `scheme:${resolvePowerSchemeGuid(operation.scheme)}`
		};
		case "powercfgHibernate": return {
			key: "hibernate",
			fingerprint: `enabled:${operation.enabled}`
		};
		case "appxRemove": return {
			key: `appx:${operation.packageName.toLowerCase()}`,
			fingerprint: `remove:${operation.removeProvisioned}`
		};
		case "netAdapterProperty": return {
			key: `net-adapter:${selectorKey$1(operation.selector)}:${operation.registryKeyword.toLowerCase()}`,
			fingerprint: `value:${operation.value}`
		};
		case "tcpInterfaceSetting": return {
			key: `tcp:${selectorKey$1(operation.selector)}`,
			fingerprint: `nagle:${operation.nagleEnabled}`
		};
		case "netAdapterPowerManagement": return {
			key: `net-power:${selectorKey$1(operation.selector)}`,
			fingerprint: `saving:${operation.powerSavingEnabled}`
		};
		case "dnsServers": return {
			key: `dns:${selectorKey$1(operation.selector)}`,
			fingerprint: `servers:${operation.servers.join(",")}`
		};
		case "fileCleanup": return {
			key: `cleanup:${[...operation.targets].sort().join(",")}`,
			fingerprint: `age:${operation.olderThanDays}`
		};
		case "startupItemState": return {
			key: `startup:${operation.source}:${operation.scope}:${operation.identifier.toLowerCase()}`,
			fingerprint: `enabled:${operation.enabled}`
		};
		default: return operation;
	}
}
function hasEnglish(definition) {
	return Boolean(definition.name.en && definition.summary.en && definition.description.whatItDoes.en && definition.description.gains.en && definition.description.loses.en);
}
function duplicates(values) {
	const seen = /* @__PURE__ */ new Set();
	const repeated = /* @__PURE__ */ new Set();
	for (const value of values) {
		if (seen.has(value)) repeated.add(value);
		seen.add(value);
	}
	return [...repeated];
}
function validateTweak(definition, index, options) {
	const issues = [];
	const base = `tweaks.${index}`;
	if (!hasEnglish(definition)) issues.push(issue$1("warning", base, "Tradução em inglês incompleta."));
	if (definition.category === "interface" && definition.recommendedFor.length > 0) issues.push(issue$1("warning", `${base}.recommendedFor`, "Ajustes de interface são subjetivos e não devem ser recomendados automaticamente."));
	const duplicateTags = duplicates(definition.tags);
	if (duplicateTags.length > 0) issues.push(issue$1("warning", `${base}.tags`, `Tags repetidas: ${duplicateTags.join(", ")}.`));
	const duplicateProfiles = duplicates(definition.recommendedFor);
	if (duplicateProfiles.length > 0) issues.push(issue$1("warning", `${base}.recommendedFor`, `Perfis repetidos: ${duplicateProfiles.join(", ")}.`));
	const compatibility = definition.compatibility;
	if (compatibility.minBuild !== void 0 && compatibility.maxBuild !== void 0 && compatibility.minBuild > compatibility.maxBuild) issues.push(issue$1("error", `${base}.compatibility`, "minBuild não pode ser maior que maxBuild."));
	const arrayFields = [
		["windowsVersions", compatibility.windowsVersions],
		["editions", compatibility.editions],
		["deviceTypes", compatibility.deviceTypes],
		["diskTypes", compatibility.diskTypes],
		["gpuVendors", compatibility.gpuVendors],
		["requirements", compatibility.requirements]
	];
	for (const [field, values] of arrayFields) {
		const repeated = duplicates([...values]);
		if (repeated.length > 0) issues.push(issue$1("warning", `${base}.compatibility.${field}`, `Valores repetidos: ${repeated.join(", ")}.`));
	}
	let anyElevatedOperation = false;
	let supportedOperations = 0;
	const localTargets = /* @__PURE__ */ new Map();
	for (const [operationIndex, operation] of definition.operations.entries()) {
		const operationPath = `${base}.operations.${operationIndex}`;
		const security = validateOperationSecurity(operation);
		if (!security.allowed) issues.push(issue$1("error", operationPath, `Operação recusada pela central de segurança (${security.messageKey}).`));
		if (!planOperation(operation).ok) {
			if (options.requireSupportedOperations) issues.push(issue$1("error", operationPath, `Operação ainda não executável: ${operation.kind}.`));
		} else {
			supportedOperations += 1;
			if (operationRequiresElevation(operation)) anyElevatedOperation = true;
		}
		const target = describeTarget(operation);
		if (target) {
			const previous = localTargets.get(target.key);
			if (previous !== void 0) {
				if (previous === target.fingerprint) issues.push(issue$1("warning", operationPath, "Operação duplicada para o mesmo alvo."));
				else issues.push(issue$1("error", operationPath, "Operações conflitantes para o mesmo alvo dentro do tweak."));
			} else localTargets.set(target.key, target.fingerprint);
		}
	}
	if (supportedOperations > 0 && definition.requiresElevation !== anyElevatedOperation) issues.push(issue$1("error", `${base}.requiresElevation`, "requiresElevation não corresponde ao plano real das operações."));
	return issues;
}
function validateCrossTweaks(tweaks) {
	const issues = [];
	const targets = /* @__PURE__ */ new Map();
	const definitionsById = new Map(tweaks.map((definition) => [definition.id, definition]));
	for (const definition of tweaks) for (const operation of definition.operations) {
		const target = describeTarget(operation);
		if (!target) continue;
		const fingerprints = targets.get(target.key) ?? /* @__PURE__ */ new Map();
		const owners = fingerprints.get(target.fingerprint) ?? /* @__PURE__ */ new Set();
		owners.add(definition.id);
		fingerprints.set(target.fingerprint, owners);
		targets.set(target.key, fingerprints);
	}
	for (const [key, fingerprints] of targets) {
		const ownerSets = [...fingerprints.values()];
		const allOwners = new Set(ownerSets.flatMap((owners) => [...owners]));
		if (allOwners.size < 2) continue;
		const ownerDefinitions = [...allOwners].map((id) => definitionsById.get(id)).filter((definition) => definition !== void 0);
		const alternativeGroups = new Set(ownerDefinitions.map((definition) => definition.alternativesGroup).filter((group) => group !== void 0));
		if (alternativeGroups.size === 1 && ownerDefinitions.length === allOwners.size && ownerDefinitions.every((definition) => definition.alternativesGroup === [...alternativeGroups][0])) continue;
		if (fingerprints.size > 1) issues.push(issue$1("warning", "tweaks", `Tweaks diferentes definem estados conflitantes para o mesmo alvo (${key}).`));
		else issues.push(issue$1("warning", "tweaks", `Tweaks diferentes definem o mesmo estado para o mesmo alvo (${key}).`));
	}
	return issues;
}
/**
* Validação usada tanto no catálogo embutido quanto, futuramente, no catálogo
* remoto antes da publicação. Erros invalidam; avisos ficam visíveis.
*/
function validateCatalogPayload(raw, options = {}) {
	const checkedAt = (options.clock ?? { now: () => /* @__PURE__ */ new Date() }).now().toISOString();
	const parsed = CatalogPayloadSchema.safeParse(raw);
	if (!parsed.success) return CatalogValidationResultSchema.parse({
		valid: false,
		...extractCatalogVersion(raw) ? { catalogVersion: extractCatalogVersion(raw) } : {},
		checkedAt,
		issues: parsed.error.issues.map((entry) => issue$1("error", zodPath(entry.path), entry.message))
	});
	const catalog = parsed.data;
	const issues = [];
	const requireSupportedOperations = options.requireSupportedOperations !== false;
	for (const [index, tweak] of catalog.tweaks.entries()) issues.push(...validateTweak(tweak, index, { requireSupportedOperations }));
	issues.push(...validateCrossTweaks(catalog.tweaks));
	const activeIds = new Set(catalog.tweaks.map((tweak) => tweak.id));
	const killedIds = new Set(catalog.killedTweaks.map((entry) => entry.tweakId));
	for (const [index, killed] of catalog.killedTweaks.entries()) {
		if (activeIds.has(killed.tweakId)) issues.push(issue$1("error", `killedTweaks.${index}`, "Um tweak ativo não pode estar simultaneamente na lista de kill switch."));
		if (killed.replacementTweakId && !activeIds.has(killed.replacementTweakId) && !killedIds.has(killed.replacementTweakId)) issues.push(issue$1("warning", `killedTweaks.${index}.replacementTweakId`, "Tweak substituto não existe no catálogo."));
	}
	return CatalogValidationResultSchema.parse({
		valid: !issues.some((entry) => entry.severity === "error"),
		catalogVersion: catalog.catalogVersion,
		checkedAt,
		issues
	});
}
/** Para inicialização e importação: retorna o payload só se não houver erro. */
function assertValidCatalogPayload(raw, options = {}) {
	const result = validateCatalogPayload(raw, options);
	if (!result.valid) {
		const errorCount = result.issues.filter((entry) => entry.severity === "error").length;
		throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.catalog.invalid",
			params: { errors: errorCount },
			retryable: false
		}));
	}
	return CatalogPayloadSchema.parse(raw);
}
// src/main/catalog/builtinCatalog.ts
var CATALOG_VERSION = "1.1.0";
var PUBLISHED_AT = "2026-10-29T00:00:00.000Z";
/**
* O catálogo embutido é validado no carregamento do módulo. Se uma definição
* violar schema, blocklist, plano ou coerência, o aplicativo não inicia com um
* catálogo parcial: falha cedo.
*/
var BUILT_IN_CATALOG_PAYLOAD = Object.freeze(assertValidCatalogPayload({
	schemaVersion: 1,
	catalogVersion: CATALOG_VERSION,
	publishedAt: PUBLISHED_AT,
	minAppVersion: "0.1.0",
	changelog: [{
		catalogVersion: "1.0.0",
		releasedAt: "2026-10-28T00:00:00.000Z",
		changes: [{
			kind: "added",
			text: {
				"pt-BR": "Catálogo inicial com ajustes de privacidade, desempenho e interface, além dos tweaks já existentes de jogos e armazenamento.",
				en: "Initial catalog with privacy, performance and interface changes, plus the existing gaming and storage tweaks."
			}
		}]
	}, {
		catalogVersion: CATALOG_VERSION,
		releasedAt: PUBLISHED_AT,
		changes: [{
			kind: "added",
			text: {
				"pt-BR": "Fase 5: ajustes de rede e DNS, Nagle, energia do adaptador, inicialização, entrada, serviços, jogos e debloat reversível.",
				en: "Phase 5: network and DNS, Nagle, adapter power, startup, input, services, gaming and reversible debloat tweaks."
			}
		}]
	}],
	tweaks: ALL_BUILT_IN_TWEAKS
}, {
	clock: { now: () => /* @__PURE__ */ new Date() },
	requireSupportedOperations: true
}));
var BUILT_IN_TWEAKS = Object.freeze([...BUILT_IN_CATALOG_PAYLOAD.tweaks]);
var BUILT_IN_CATALOG_VERSION = BUILT_IN_CATALOG_PAYLOAD.catalogVersion;
// src/main/catalog/catalogCache.ts
var CACHE_MAX_BYTES$1 = 12e6;
var CatalogCacheFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	fetchedAt: IsoDateTimeSchema,
	etag: zod.z.string().max(1024).nullable().prefault(null),
	envelope: SignedCatalogEnvelopeSchema
}).strict();
var CatalogTrustStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	highestTrustedVersion: SemverSchema,
	keyId: zod.z.string().max(120).nullable().prefault(null),
	updatedAt: IsoDateTimeSchema
}).strict();
var FileCatalogCache = class {
	directory;
	cachePath;
	trustPath;
	constructor(directory) {
		this.directory = directory;
		this.cachePath = node_path.default.join(directory, "cache.json");
		this.trustPath = node_path.default.join(directory, "trust.json");
	}
	async read() {
		try {
			const raw = await readJsonFile(this.cachePath, CACHE_MAX_BYTES$1);
			if (raw === null) return null;
			const parsed = CatalogCacheFileSchema.safeParse(raw);
			return parsed.success ? {
				fetchedAt: parsed.data.fetchedAt,
				etag: parsed.data.etag ?? null,
				envelope: parsed.data.envelope
			} : null;
		} catch {
			return null;
		}
	}
	async write(record) {
		await writeJsonAtomic(this.cachePath, CatalogCacheFileSchema.parse({
			schemaVersion: 1,
			...record
		}), this.directory);
	}
	async readTrust() {
		try {
			const raw = await readJsonFile(this.trustPath, 64e3);
			if (raw === null) return null;
			const parsed = CatalogTrustStateSchema.safeParse(raw);
			return parsed.success ? {
				highestTrustedVersion: parsed.data.highestTrustedVersion,
				keyId: parsed.data.keyId ?? null,
				updatedAt: parsed.data.updatedAt
			} : null;
		} catch {
			return null;
		}
	}
	async writeTrust(state) {
		await writeJsonAtomic(this.trustPath, CatalogTrustStateSchema.parse({
			schemaVersion: 1,
			...state
		}), this.directory);
	}
};
// src/main/catalog/catalogHttp.ts
var CatalogHttpError = class extends Error {
	reason;
	status;
	constructor(reason, status = null) {
		super(`Falha HTTP do catálogo: ${reason}`);
		this.name = "CatalogHttpError";
		this.reason = reason;
		this.status = status;
	}
};
/** Implementação de produção: somente HTTPS, sem credenciais e com limite de bytes. */
var NodeCatalogHttpClient = class {
	fetchImpl;
	constructor(fetchImpl = globalThis.fetch) {
		this.fetchImpl = fetchImpl;
	}
	async get(request) {
		let url;
		try {
			url = new URL(request.url);
		} catch {
			throw new CatalogHttpError("insecure-url");
		}
		if (url.protocol !== "https:" || url.username || url.password) throw new CatalogHttpError("insecure-url");
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), request.timeoutMs);
		try {
			const headers = {
				Accept: "application/json",
				"Cache-Control": "no-cache",
				"User-Agent": request.userAgent
			};
			if (request.etag) headers["If-None-Match"] = request.etag;
			const response = await this.fetchImpl(url.toString(), {
				method: "GET",
				redirect: "follow",
				signal: controller.signal,
				headers
			});
			const finalUrl = response.url || url.toString();
			if (!finalUrl.startsWith("https://")) throw new CatalogHttpError("redirect-insecure", response.status);
			if (response.status === 304) return {
				status: 304,
				body: "",
				etag: response.headers.get("etag") ?? request.etag,
				finalUrl
			};
			if (!response.ok) return {
				status: response.status,
				body: "",
				etag: response.headers.get("etag"),
				finalUrl
			};
			const contentLength = Number.parseInt(response.headers.get("content-length") ?? "", 10);
			if (Number.isFinite(contentLength) && contentLength > request.maxBytes) throw new CatalogHttpError("too-large", response.status);
			const body = await readLimitedBody(response, request.maxBytes);
			const stripped = body.charCodeAt(0) === 65279 ? body.slice(1) : body;
			if (stripped.trim().length === 0) throw new CatalogHttpError("empty-body", response.status);
			return {
				status: response.status,
				body: stripped,
				etag: response.headers.get("etag"),
				finalUrl
			};
		} catch (cause) {
			if (cause instanceof CatalogHttpError) throw cause;
			if (cause instanceof Error && cause.name === "AbortError") throw new CatalogHttpError("timeout");
			throw new CatalogHttpError("network");
		} finally {
			clearTimeout(timer);
		}
	}
};
async function readLimitedBody(response, maxBytes) {
	if (!response.body) return "";
	const reader = response.body.getReader();
	const chunks = [];
	let total = 0;
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			if (!value) continue;
			total += value.byteLength;
			if (total > maxBytes) {
				await reader.cancel().catch(() => void 0);
				throw new CatalogHttpError("too-large", response.status);
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	const combined = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		combined.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return new TextDecoder("utf-8").decode(combined);
}
// src/shared/catalogCanonical.ts
/**
* JSON canônico do PostFormat.
*
* Regras (`postformat-json-v1`):
* - objetos têm chaves ordenadas por code unit;
* - arrays preservam a ordem;
* - `undefined` em objeto é omitido e em array vira `null`;
* - números precisam ser finitos; strings são escapadas por JSON.stringify;
* - a saída não tem espaços.
*
* A assinatura cobre o envelope sem o campo `signature`. Assim, `keyId`,
* `signedAt`, algoritmo e payload não podem ser trocados sem invalidar a
* assinatura.
*/
function canonicalizeValue(value, seen) {
	if (value === null) return "null";
	switch (typeof value) {
		case "boolean": return value ? "true" : "false";
		case "number":
			if (!Number.isFinite(value)) throw new Error("Número não finito no JSON canônico.");
			return JSON.stringify(value);
		case "string": return JSON.stringify(value);
		case "object": {
			if (seen.has(value)) throw new Error("Referência circular no JSON canônico.");
			seen.add(value);
			let output;
			if (Array.isArray(value)) output = `[${value.map((entry) => entry === void 0 ? "null" : canonicalizeValue(entry, seen)).join(",")}]`;
			else {
				const record = value;
				output = `{${Object.keys(record).filter((key) => record[key] !== void 0).sort().map((key) => `${JSON.stringify(key)}:${canonicalizeValue(record[key], seen)}`).join(",")}}`;
			}
			seen.delete(value);
			return output;
		}
		default: throw new Error(`Tipo não suportado no JSON canônico: ${typeof value}.`);
	}
}
function canonicalizeJson(value) {
	return canonicalizeValue(value, /* @__PURE__ */ new Set());
}
function catalogEnvelopeBody(envelope) {
	return {
		format: envelope.format,
		version: envelope.version,
		keyId: envelope.keyId,
		algorithm: envelope.algorithm,
		canonicalization: envelope.canonicalization,
		signedAt: envelope.signedAt,
		payload: envelope.payload
	};
}
function canonicalCatalogEnvelope(envelope) {
	return canonicalizeJson(catalogEnvelopeBody(envelope));
}
// src/main/catalog/catalogSignature.ts
function failure(code, messageKey, details) {
	return {
		ok: false,
		code,
		messageKey,
		...details ? { details } : {}
	};
}
function parsePublicKey(publicKeyBase64) {
	return (0, node_crypto.createPublicKey)({
		key: Buffer.from(publicKeyBase64, "base64"),
		format: "der",
		type: "spki"
	});
}
/** Revalida a assinatura e a janela de validade da chave. */
function verifyCatalogEnvelope(envelope, keys, now) {
	const key = keys.find((candidate) => candidate.keyId === envelope.keyId);
	if (!key) return failure("unknown-key", "catalog.signature.unknownKey");
	const validFrom = Date.parse(key.validFrom);
	const validUntil = key.validUntil === null ? null : Date.parse(key.validUntil);
	if (!Number.isFinite(validFrom)) return failure("invalid-key", "catalog.signature.invalidKey");
	if (now.getTime() < validFrom) return failure("not-yet-valid", "catalog.signature.keyNotYetValid");
	if (validUntil !== null && (!Number.isFinite(validUntil) || now.getTime() > validUntil)) return failure("expired-key", "catalog.signature.keyExpired");
	try {
		const publicKey = parsePublicKey(key.publicKeyBase64);
		if (!(0, node_crypto.verify)(null, Buffer.from(canonicalCatalogEnvelope(envelope), "utf8"), publicKey, Buffer.from(envelope.signature, "base64"))) return failure("invalid-signature", "catalog.signature.invalid");
	} catch {
		return failure("invalid-key", "catalog.signature.invalidKey");
	}
	return {
		ok: true,
		keyId: key.keyId,
		publicKeyBase64: key.publicKeyBase64
	};
}
// src/main/catalog/semver.ts
function parseVersion(version) {
	const match = version.match(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
	if (!match) return null;
	const prerelease = (match[4] ?? "").split(".").filter((part) => part.length > 0).map((part) => /^\d+$/.test(part) ? Number.parseInt(part, 10) : part);
	return {
		core: [
			Number.parseInt(match[1] ?? "0", 10),
			Number.parseInt(match[2] ?? "0", 10),
			Number.parseInt(match[3] ?? "0", 10)
		],
		prerelease
	};
}
function comparePrerelease(left, right) {
	if (left.length === 0 && right.length === 0) return 0;
	if (left.length === 0) return 1;
	if (right.length === 0) return -1;
	const length = Math.min(left.length, right.length);
	for (let index = 0; index < length; index += 1) {
		const a = left[index];
		const b = right[index];
		if (a === void 0 || b === void 0) return 0;
		if (a === b) continue;
		const aNumeric = typeof a === "number";
		const bNumeric = typeof b === "number";
		if (aNumeric && bNumeric) return a < b ? -1 : 1;
		if (aNumeric) return -1;
		if (bNumeric) return 1;
		return a < b ? -1 : 1;
	}
	return left.length < right.length ? -1 : left.length > right.length ? 1 : 0;
}
/** Retorna -1, 0 ou 1. Versões inválidas são tratadas como menores. */
function compareSemverVersions(left, right) {
	const a = parseVersion(left);
	const b = parseVersion(right);
	if (!a && !b) return 0;
	if (!a) return -1;
	if (!b) return 1;
	for (let index = 0; index < 3; index += 1) {
		const av = a.core[index] ?? 0;
		const bv = b.core[index] ?? 0;
		if (av !== bv) return av < bv ? -1 : 1;
	}
	return comparePrerelease(a.prerelease, b.prerelease);
}
// src/main/catalog/catalogService.ts
var REFRESH_TIMEOUT_MS = 15e3;
var USER_AGENT_PREFIX = "PostFormat";
function offlineError(messageKey, retryable = true) {
	return createAppError({
		code: "NETWORK",
		messageKey,
		retryable
	});
}
function validationError$1(messageKey) {
	return createAppError({
		code: "VALIDATION",
		messageKey,
		retryable: false
	});
}
function signatureError(messageKey) {
	return createAppError({
		code: "CATALOG_SIGNATURE",
		messageKey,
		retryable: false
	});
}
function rollbackError(localVersion, remoteVersion) {
	return createAppError({
		code: "CATALOG_ROLLBACK",
		messageKey: "catalog.rollbackRejected",
		params: {
			localVersion,
			remoteVersion
		},
		retryable: false
	});
}
function appVersionError(appVersion, minAppVersion) {
	return createAppError({
		code: "VALIDATION",
		messageKey: "catalog.appVersionUnsupported",
		params: {
			appVersion,
			minAppVersion
		},
		retryable: false
	});
}
function maxVersion(left, right) {
	return compareSemverVersions(left, right) >= 0 ? left : right;
}
function cacheExpiry(fetchedAt, maxAgeHours) {
	const date = new Date(fetchedAt);
	date.setTime(date.getTime() + maxAgeHours * 36e5);
	return date.toISOString();
}
var DefaultCatalogService = class {
	options;
	cache;
	active;
	highestTrustedVersion;
	initializePromise = null;
	refreshPromise = null;
	updateListener;
	constructor(options) {
		this.options = options;
		this.cache = new FileCatalogCache(node_path.default.join(options.userDataPath, "catalog"));
		this.highestTrustedVersion = options.bundledVersion;
		this.updateListener = options.onUpdated ?? null;
		this.active = this.bundledActive(options.bundledPayload);
	}
	setUpdateListener(listener) {
		this.updateListener = listener;
	}
	async initialize() {
		if (!this.initializePromise) this.initializePromise = this.initializeInternal();
		await this.initializePromise;
	}
	getPayload() {
		return this.active.payload;
	}
	async getView() {
		await this.initialize();
		return this.view();
	}
	async getChangelog() {
		await this.initialize();
		return [...this.active.payload.changelog].sort((a, b) => {
			const byDate = b.releasedAt.localeCompare(a.releasedAt);
			return byDate !== 0 ? byDate : b.catalogVersion.localeCompare(a.catalogVersion);
		});
	}
	async getThemes() {
		await this.initialize();
		return [...this.active.payload.themes];
	}
	async getKillSwitchNotices() {
		await this.initialize();
		return this.active.payload.killedTweaks.map((entry) => CatalogKillSwitchNoticeSchema.parse({
			tweakId: entry.tweakId,
			reason: entry.reason,
			killedAt: entry.killedAt
		}));
	}
	async refresh() {
		await this.initialize();
		if (this.refreshPromise) return this.refreshPromise;
		this.refreshPromise = this.refreshInternal().finally(() => {
			this.refreshPromise = null;
		});
		return this.refreshPromise;
	}
	async initializeInternal() {
		const trust = await this.cache.readTrust();
		if (trust) this.highestTrustedVersion = maxVersion(this.highestTrustedVersion, trust.highestTrustedVersion);
		const cached = await this.cache.read();
		if (!cached) return;
		if (!await this.acceptCached(cached)) return;
		if (compareSemverVersions(cached.envelope.payload.catalogVersion, this.highestTrustedVersion) < 0) {
			this.options.logger?.warn("catalog.cache_rollback_rejected", { version: cached.envelope.payload.catalogVersion });
			return;
		}
		this.active = this.fromEnvelope(cached.envelope, "cache", cached.fetchedAt, cached.etag);
		this.highestTrustedVersion = maxVersion(this.highestTrustedVersion, cached.envelope.payload.catalogVersion);
		try {
			await this.persistTrust(cached.envelope);
		} catch {
			this.options.logger?.warn("catalog.trust_write_failed");
		}
		this.options.logger?.info("catalog.cache_loaded", {
			version: cached.envelope.payload.catalogVersion,
			keyId: cached.envelope.keyId
		});
	}
	async acceptCached(record) {
		const verified = verifyCatalogEnvelope(record.envelope, this.options.publicKeys, this.options.clock.now());
		if (!verified.ok) {
			this.options.logger?.warn("catalog.cache_signature_rejected", { code: verified.code });
			return false;
		}
		if (compareSemverVersions(this.options.appVersion, record.envelope.payload.minAppVersion) < 0) {
			this.options.logger?.warn("catalog.cache_app_version_rejected", { minAppVersion: record.envelope.payload.minAppVersion });
			return false;
		}
		const validation = validateCatalogPayload(record.envelope.payload, {
			clock: this.options.clock,
			requireSupportedOperations: true
		});
		if (!validation.valid) {
			this.options.logger?.warn("catalog.cache_payload_rejected", { errors: validation.issues.filter((issue) => issue.severity === "error").length });
			return false;
		}
		return true;
	}
	async refreshInternal() {
		if (!this.isConfigured()) return this.refreshResult("rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.notConfigured", validationError$1("catalog.notConfigured"));
		let response;
		try {
			response = await this.options.http.get({
				url: this.options.url,
				etag: this.active.etag,
				timeoutMs: REFRESH_TIMEOUT_MS,
				maxBytes: this.options.maxBytes,
				userAgent: `${USER_AGENT_PREFIX}/${this.options.appVersion}`
			});
		} catch (cause) {
			const reason = cause instanceof CatalogHttpError ? cause.reason : "network";
			const offline = reason === "network" || reason === "timeout";
			return this.refreshResult(offline ? "offline" : "rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, offline ? "catalog.offline" : "catalog.httpRejected", offline ? offlineError("catalog.offline", true) : validationError$1("catalog.httpRejected"));
		}
		if (response.status === 304) {
			await this.touchCache();
			return this.refreshResult("not-modified", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.notModified");
		}
		if (response.status < 200 || response.status >= 300) {
			const offline = response.status === 408 || response.status === 429 || response.status >= 500;
			return this.refreshResult(offline ? "offline" : "rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.httpRejected", offline ? offlineError("catalog.httpRejected", true) : validationError$1("catalog.httpRejected"));
		}
		let parsedJson;
		try {
			parsedJson = JSON.parse(response.body);
		} catch {
			return this.rejected("catalog.invalidJson", validationError$1("catalog.invalidJson"));
		}
		const envelope = SignedCatalogEnvelopeSchema.safeParse(parsedJson);
		if (!envelope.success) return this.rejected("catalog.invalidEnvelope", validationError$1("catalog.invalidEnvelope"));
		const verified = verifyCatalogEnvelope(envelope.data, this.options.publicKeys, this.options.clock.now());
		if (!verified.ok) return this.rejected(verified.messageKey, signatureError(verified.messageKey));
		if (compareSemverVersions(this.options.appVersion, envelope.data.payload.minAppVersion) < 0) return this.rejected("catalog.appVersionUnsupported", appVersionError(this.options.appVersion, envelope.data.payload.minAppVersion));
		if (!validateCatalogPayload(envelope.data.payload, {
			clock: this.options.clock,
			requireSupportedOperations: true
		}).valid) return this.rejected("catalog.invalidPayload", validationError$1("catalog.invalidPayload"));
		const remoteVersion = envelope.data.payload.catalogVersion;
		if (this.options.enforceAntiRollback && compareSemverVersions(remoteVersion, this.highestTrustedVersion) < 0) return this.refreshResult("rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.rollbackRejected", rollbackError(this.highestTrustedVersion, remoteVersion));
		const fetchedAt = this.options.clock.now().toISOString();
		this.active = this.fromEnvelope(envelope.data, "remote", fetchedAt, response.etag);
		this.highestTrustedVersion = maxVersion(this.highestTrustedVersion, remoteVersion);
		let cacheError;
		try {
			await this.cache.write({
				fetchedAt,
				etag: response.etag,
				envelope: envelope.data
			});
			await this.persistTrust(envelope.data);
		} catch {
			cacheError = createAppError({
				code: "IO",
				messageKey: "catalog.cacheWriteFailed",
				retryable: true
			});
			this.options.logger?.warn("catalog.cache_write_failed");
		}
		try {
			this.updateListener?.(this.active.payload);
		} catch {
			this.options.logger?.warn("catalog.update_listener_failed");
		}
		this.options.logger?.info("catalog.updated", {
			version: remoteVersion,
			keyId: envelope.data.keyId
		});
		return this.refreshResult("updated", "remote", remoteVersion, envelope.data.keyId, "catalog.updated", cacheError);
	}
	async touchCache() {
		const envelope = this.active.envelope;
		if (!envelope) return;
		const fetchedAt = this.options.clock.now().toISOString();
		this.active = {
			...this.active,
			source: "cache",
			fetchedAt,
			cacheExpiresAt: cacheExpiry(fetchedAt, this.options.maxAgeHours)
		};
		try {
			await this.cache.write({
				fetchedAt,
				etag: this.active.etag,
				envelope
			});
		} catch {
			this.options.logger?.warn("catalog.cache_touch_failed");
		}
	}
	fromEnvelope(envelope, source, fetchedAt, etag) {
		return {
			payload: envelope.payload,
			envelope,
			source,
			signatureVerified: true,
			keyId: envelope.keyId,
			fetchedAt,
			cacheExpiresAt: cacheExpiry(fetchedAt, this.options.maxAgeHours),
			etag
		};
	}
	bundledActive(payload) {
		return {
			payload,
			envelope: null,
			source: "bundled",
			signatureVerified: false,
			keyId: null,
			fetchedAt: this.options.clock.now().toISOString(),
			cacheExpiresAt: null,
			etag: null
		};
	}
	async persistTrust(envelope) {
		await this.cache.writeTrust({
			highestTrustedVersion: this.highestTrustedVersion,
			keyId: envelope.keyId,
			updatedAt: this.options.clock.now().toISOString()
		});
	}
	isConfigured() {
		if (this.options.publicKeys.length === 0) return false;
		if (!this.options.url.startsWith("https://")) return false;
		if (this.options.url.includes("SEU_USUARIO_GITHUB")) return false;
		return true;
	}
	view() {
		return CatalogViewSchema.parse({
			source: this.active.source,
			payload: this.active.payload,
			signatureVerified: this.active.signatureVerified,
			signatureKeyId: this.active.keyId,
			fetchedAt: this.active.fetchedAt,
			cacheExpiresAt: this.active.cacheExpiresAt
		});
	}
	rejected(messageKey, error) {
		return this.refreshResult("rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, messageKey, AppErrorSchema.parse(error));
	}
	refreshResult(status, source, catalogVersion, signatureKeyId, messageKey, error) {
		return CatalogRefreshResultSchema.parse({
			status,
			source,
			catalogVersion,
			signatureKeyId,
			messageKey,
			...error ? { error: AppErrorSchema.parse(error) } : {}
		});
	}
};
// src/main/catalog/index.ts
/** Composição no main: usa sempre o catálogo embutido como fallback. */
function createCatalogService(options) {
	return new DefaultCatalogService({
		...options,
		bundledPayload: BUILT_IN_CATALOG_PAYLOAD,
		bundledVersion: BUILT_IN_CATALOG_VERSION
	});
}
// src/main/commands/nodeCommandExecutor.ts
/**
* Resolve binários a partir do diretório do sistema, nunca do PATH/CWD. Isso
* impede que um `powershell.exe`/`reg.exe` plantado no diretório atual seja
* executado, especialmente no helper elevado.
*/
function resolveTrustedExecutable(executable) {
	const windowsDirectory = process.env["SystemRoot"] ?? "C:\\Windows";
	if (executable === "powershell.exe") return node_path.default.win32.join(windowsDirectory, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
	if (executable === "winget.exe") {
		const localAppData = process.env["LOCALAPPDATA"];
		return localAppData ? node_path.default.win32.join(localAppData, "Microsoft", "WindowsApps", "winget.exe") : executable;
	}
	return node_path.default.win32.join(windowsDirectory, "System32", executable);
}
function simulatedResult(request) {
	return {
		executable: request.executable,
		mode: "simulation",
		dryRun: true,
		exitCode: 0,
		stdout: "",
		stderr: "",
		durationMs: 0,
		timedOut: false
	};
}
function spawnFailure() {
	return new AppErrorException(createAppError({
		code: "IO",
		messageKey: "errors.command.spawnFailed",
		retryable: true
	}));
}
function runReal(request) {
	return new Promise((resolve, reject) => {
		const startedAt = Date.now();
		(0, node_child_process.execFile)(resolveTrustedExecutable(request.executable), request.args, {
			windowsHide: true,
			timeout: request.timeoutMs,
			maxBuffer: MAX_COMMAND_OUTPUT_CHARS,
			encoding: "utf8",
			env: {
				...process.env,
				...request.env
			}
		}, (error, stdout, stderr) => {
			const durationMs = Date.now() - startedAt;
			const output = {
				stdout: (stdout ?? "").slice(0, MAX_COMMAND_OUTPUT_CHARS),
				stderr: (stderr ?? "").slice(0, MAX_COMMAND_OUTPUT_CHARS)
			};
			if (!error) {
				resolve({
					executable: request.executable,
					mode: "real",
					dryRun: false,
					exitCode: 0,
					...output,
					durationMs,
					timedOut: false
				});
				return;
			}
			const timedOut = Boolean(error.killed);
			if (typeof error.code === "number" || timedOut) {
				resolve({
					executable: request.executable,
					mode: "real",
					dryRun: false,
					exitCode: typeof error.code === "number" ? error.code : null,
					...output,
					durationMs,
					timedOut
				});
				return;
			}
			reject(spawnFailure());
		});
	});
}
var NodeCommandExecutor = class {
	mode;
	allowElevation;
	constructor(options) {
		this.mode = options.mode;
		this.allowElevation = options.allowElevation === true;
	}
	async run(rawRequest) {
		const parsed = CommandRequestSchema.safeParse(rawRequest);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.command.invalidRequest",
			retryable: false
		}));
		const request = parsed.data;
		if (isForbiddenExecutable(request.executable)) throw new AppErrorException(createAppError({
			code: "BLOCKED",
			messageKey: "errors.command.blockedExecutable",
			retryable: false
		}));
		if (this.mode === "simulation") return simulatedResult(request);
		if (request.requiresElevation && !this.allowElevation) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.command.elevationRequired",
			retryable: false
		}));
		return runReal(request);
	}
};
// src/main/desktop/trayManager.ts
var TRAY_ICON_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAALJSURBVFhHxdfbS1RBHAfwefSx/6C3IIouFLFRRBGFEUVUkpax2q5tm9lqXtZ1V3e2XRExLdPSvGRRhEREFBERIkVEhFpv0XUf981zmTMrS8Q3ftvq2mIwB8Ezj+fl8z0zv5n5DWMFI+G1Nl32WhUxn+RRv+St1ZKHayQPByQPBSQP1kneWC95faPk9UHB60KCB8KC17QKXh0V3B8T3B8X3NcueFWH4J5OwSu7BK/sFtx9xag41Wu4Cs3sSLilK+5Jf45XpRHzpcH9Em3VEpEaiXBAIlQrEbwk0dQg0dAkUd9soa7FQiBi4WKbhQtRC+djFvxxC752C2c7BLydAme6BCq7Bdw9AqevCZRfFzjZZ6ZK+/Xif/CEJ40VwfsFym6aODFoomTIqGBRN4oSHplcedzE8WFTYwmvdDmCj5g4OmqCxbyy1in8yBgF8EnuFH74rglGW80p/NA9E4z2uVP4wfsGWO6QcQQ/8IAC0AlnA7/zBUuP2QwiNvHicQMse7wq4vTnY18L5cXjFwZt4PsfGmB0tqviNO23v+Ws2QyiuWmPTP1eiDAzoY7ve2SA0cWiitOaLw7QOr/m4xmkcp9THy1lfO9jAyx7qyniVHCj3/MB5te8ZTo/A9OT6vieJxSArlRFnKp9ZD7AUkPPoNEGvvupAZa9zxVx2mpD/wmQ+mTZ+nPCdz3TwaiZUMWp4IZ+5EQtg5CNal8K3/lcB6NORhWnghv8mQ8QXCa+44UORm2UKk4FtxBAzyC4THz7Sx3sbw+nhtMJN5DMB7BbcIW46xUFyDaQaridE04F3zahg1H36hS+dVIHo9bZKXzLax2M+nan8M1vNLDco8ERfONbCkAvFofwDe80MHeP2ewUvv69Blbeqxc7ha/7QDNwVVtV1mfOOYGvndKQfRuW3tDPOYGvmdEGFh6oJbf05mPDxtzK4bNjq5PJoj+LP3CTtWKouQAAAABJRU5ErkJggg==";
var TrayManager = class {
	options;
	tray = null;
	constructor(options) {
		this.options = options;
	}
	getSettings() {
		return this.options.settings.getTraySettings();
	}
	updateSettings(settings) {
		const saved = this.options.settings.setTraySettings(settings);
		this.apply(saved);
		return saved;
	}
	apply(settings = this.getSettings()) {
		if (!settings.enabled) {
			this.destroy();
			const window = this.options.getMainWindow();
			if (window && !window.isDestroyed() && !window.isVisible()) this.options.showMainWindow();
			return;
		}
		if (!this.tray) try {
			const icon = electron.nativeImage.createFromDataURL(TRAY_ICON_DATA_URL);
			if (icon.isEmpty()) throw new Error("ícone vazio");
			this.tray = new electron.Tray(icon);
			this.tray.setToolTip("PostFormat");
			this.tray.on("click", () => this.options.showMainWindow());
			this.tray.on("double-click", () => this.options.showMainWindow());
			this.options.logger?.info("tray.created");
		} catch {
			this.options.logger?.warn("tray.create_failed");
			return;
		}
		this.tray.setContextMenu(electron.Menu.buildFromTemplate([
			{
				label: "Abrir PostFormat",
				click: () => this.options.showMainWindow()
			},
			{ type: "separator" },
			{
				label: "Sair do PostFormat",
				click: () => this.options.onQuit()
			}
		]));
	}
	destroy() {
		if (!this.tray) return;
		this.tray.destroy();
		this.tray = null;
		this.options.logger?.info("tray.destroyed");
	}
};
// src/main/dialogs/dialogService.ts
function toFilters(filters) {
	return filters?.map((filter) => ({
		name: filter.name.slice(0, 80),
		extensions: filter.extensions.map((extension) => extension.replace(/^\./, "").slice(0, 20))
	}));
}
function absolutePaths(paths) {
	return paths.filter((value) => /^[A-Za-z]:\\/.test(value));
}
var DefaultDialogService = class {
	getMainWindow;
	constructor(options) {
		this.getMainWindow = options.getMainWindow;
	}
	async pickDirectory(options = {}) {
		const dialogOptions = {
			title: (options.title ?? "Escolher pasta").slice(0, 120),
			properties: ["openDirectory", "createDirectory"]
		};
		const window = this.getMainWindow();
		const result = window ? await electron.dialog.showOpenDialog(window, dialogOptions) : await electron.dialog.showOpenDialog(dialogOptions);
		if (result.canceled || !result.filePaths[0]) return null;
		return absolutePaths([result.filePaths[0]])[0] ?? null;
	}
	async pickFiles(options = {}) {
		const dialogOptions = {
			title: (options.title ?? "Escolher arquivos").slice(0, 120),
			properties: ["openFile", ...options.allowMultiple ? ["multiSelections"] : []],
			...options.filters ? { filters: toFilters(options.filters) } : {}
		};
		const window = this.getMainWindow();
		const result = window ? await electron.dialog.showOpenDialog(window, dialogOptions) : await electron.dialog.showOpenDialog(dialogOptions);
		if (result.canceled) return [];
		return absolutePaths(result.filePaths);
	}
	async pickSaveFile(options) {
		const dialogOptions = {
			title: options.title?.slice(0, 120) ?? "Salvar arquivo",
			defaultPath: options.defaultFileName,
			...options.filters ? { filters: toFilters(options.filters) } : {},
			properties: ["createDirectory", "showOverwriteConfirmation"]
		};
		const window = this.getMainWindow();
		const result = window ? await electron.dialog.showSaveDialog(window, dialogOptions) : await electron.dialog.showSaveDialog(dialogOptions);
		if (result.canceled || !result.filePath) return null;
		return absolutePaths([result.filePath])[0] ?? null;
	}
};
// src/main/system/commandHelpers.ts
function powerShellJsonRequest(lines, purpose, options = {}) {
	return {
		executable: "powershell.exe",
		args: [
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			lines.join("; ")
		],
		purpose,
		requiresElevation: false,
		timeoutMs: options.timeoutMs ?? 6e4,
		sensitiveOutput: true,
		env: { ...options.environment ?? {} }
	};
}
function parseJsonOutput(result) {
	const text = result.stdout.trim();
	if (!text) return null;
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}
async function runPowerShellJson(executor, lines, purpose, options = {}) {
	const result = await executor.run(powerShellJsonRequest(lines, purpose, options));
	if (result.exitCode !== 0) return null;
	return parseJsonOutput(result);
}
function asRecord(value) {
	return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function asRecordArray(value) {
	if (Array.isArray(value)) return value.map(asRecord).filter((item) => item !== null);
	const single = asRecord(value);
	return single ? [single] : [];
}
function finiteNumber(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim()) {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : null;
	}
	return null;
}
function stripControlCharacters(value, replacement = "") {
	let result = "";
	for (const character of value) {
		const code = character.codePointAt(0) ?? 0;
		result += code < 32 || code === 127 ? replacement : character;
	}
	return result;
}
function textValue(value, max = 200) {
	if (typeof value !== "string") return null;
	const clean = stripControlCharacters(value, " ").trim();
	return clean ? clean.slice(0, max) : null;
}
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
}
// src/main/gaming/automationService.ts
var RULES_FILE = "rules.json";
var MAX_FILE_BYTES$1 = 524288;
var POWER_SCHEME_GUIDS$1 = {
	balanced: "381b4222-f694-41f0-9685-ff5bb260df2e",
	"high-performance": "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c",
	"power-saver": "a1841308-3541-4fab-bc81-f71556f20b4a",
	"ultimate-performance": "e9a42b02-d5df-448d-aa00-03f14749eb61"
};
function automationError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function localHhMm(date) {
	return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
function timeInWindow(time, from, to) {
	if (from === to) return true;
	return from < to ? time >= from && time < to : time >= from || time < to;
}
function conditionMatches(condition, context) {
	if (condition.type === "game-running") {
		if (!context.gameRunningId) return false;
		return condition.gameId ? condition.gameId === context.gameRunningId : true;
	}
	if (condition.type === "power-source") return condition.value === context.powerSource;
	if (condition.type === "external-monitor") return condition.connected === context.externalMonitorConnected;
	if (condition.type === "network-ssid") return context.wifiSsid !== null && context.wifiSsid === condition.ssid;
	return condition.days.includes(context.dayOfWeek) && timeInWindow(context.localTime, condition.from, condition.to);
}
function actionLabelKey(action) {
	if (action.type === "set-power-scheme") return "automation.action.powerScheme";
	if (action.type === "set-appearance-theme") return "automation.action.theme";
	return "automation.action.optimizationProfile";
}
function evaluateRule(rule, context, evaluatedAt) {
	const conditions = rule.conditions.map((condition, index) => ({
		conditionIndex: index,
		type: condition.type,
		matched: conditionMatches(condition, context)
	}));
	const matched = rule.match === "all" ? conditions.every((condition) => condition.matched) : conditions.some((condition) => condition.matched);
	return {
		ruleId: rule.id,
		ruleName: rule.name.slice(0, 60),
		matched,
		conditions,
		actions: rule.actions.map((action, index) => ({
			actionIndex: index,
			type: action.type,
			labelKey: actionLabelKey(action)
		})),
		evaluatedAt
	};
}
var DefaultAutomationService = class {
	directory;
	filePath;
	hardware;
	gameBooster;
	executor;
	clock;
	logger;
	power;
	getPowerSource;
	getSsid;
	lastAppliedAt = /* @__PURE__ */ new Map();
	rulesCache = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "automation");
		this.filePath = node_path.default.join(this.directory, RULES_FILE);
		this.hardware = options.hardware;
		this.gameBooster = options.gameBooster;
		this.executor = options.executor;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.power) this.power = options.power;
		if (options.getPowerSource) this.getPowerSource = options.getPowerSource;
		if (options.getSsid) this.getSsid = options.getSsid;
	}
	async listRules() {
		if (this.rulesCache) return this.rulesCache.map((rule) => ({ ...rule }));
		const raw = await readJsonFile(this.filePath, MAX_FILE_BYTES$1).catch(() => null);
		const rules = [];
		if (raw && typeof raw === "object") {
			const record = raw;
			if (Array.isArray(record.rules)) for (const entry of record.rules.slice(0, 300)) {
				const parsed = AutomationRuleSchema.safeParse(entry);
				if (parsed.success) rules.push(parsed.data);
			}
		}
		this.rulesCache = rules;
		return rules.map((rule) => ({ ...rule }));
	}
	async saveRule(rawDraft, ruleId) {
		const draft = AutomationRuleDraftSchema.parse(rawDraft);
		const rules = await this.listRules();
		const now = this.clock.now().toISOString();
		if (ruleId) {
			const validId = UuidSchema.parse(ruleId);
			const index = rules.findIndex((rule) => rule.id === validId);
			if (index < 0) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
			const current = rules[index];
			if (!current) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
			const updated = AutomationRuleSchema.parse({
				...current,
				...draft,
				id: current.id,
				schemaVersion: 1,
				createdAt: current.createdAt,
				updatedAt: now
			});
			rules[index] = updated;
			await this.persist(rules);
			return { ...updated };
		}
		const rule = AutomationRuleSchema.parse({
			...draft,
			id: (0, node_crypto.randomUUID)(),
			schemaVersion: 1,
			createdAt: now,
			updatedAt: now
		});
		rules.push(rule);
		await this.persist(rules);
		return { ...rule };
	}
	async deleteRule(ruleId) {
		const validId = UuidSchema.parse(ruleId);
		const rules = await this.listRules();
		const next = rules.filter((rule) => rule.id !== validId);
		if (next.length === rules.length) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
		this.lastAppliedAt.delete(validId);
		await this.persist(next);
	}
	async setRuleEnabled(ruleId, enabled) {
		const validId = UuidSchema.parse(ruleId);
		const rules = await this.listRules();
		const index = rules.findIndex((rule) => rule.id === validId);
		const current = rules[index];
		if (!current) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
		const updated = AutomationRuleSchema.parse({
			...current,
			enabled,
			updatedAt: this.clock.now().toISOString()
		});
		rules[index] = updated;
		await this.persist(rules);
		return { ...updated };
	}
	async getContext() {
		const now = this.clock.now();
		const [hardware, session] = await Promise.all([this.hardware.getCached().catch(() => null), this.gameBooster.getActiveSession().catch(() => null)]);
		const [powerSource, wifiSsid] = await Promise.all([this.resolvePowerSource(hardware?.capabilities.onAcPower ?? null), this.resolveSsid()]);
		return {
			capturedAt: now.toISOString(),
			powerSource,
			gameRunningId: session?.gameId ?? null,
			localTime: localHhMm(now),
			dayOfWeek: now.getDay(),
			externalMonitorConnected: hardware?.capabilities.multipleMonitors === true || (hardware?.monitors.length ?? 0) > 1,
			wifiSsid
		};
	}
	async evaluateAll() {
		const [rules, context] = await Promise.all([this.listRules(), this.getContext()]);
		const evaluatedAt = this.clock.now().toISOString();
		return rules.map((rule) => evaluateRule(rule, context, evaluatedAt));
	}
	async applyRule(ruleId) {
		const validId = UuidSchema.parse(ruleId);
		const rule = (await this.listRules()).find((entry) => entry.id === validId);
		if (!rule) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
		if (!rule.enabled) throw automationError("PERMISSION_DENIED", "errors.automation.ruleDisabled");
		const evaluation = evaluateRule(rule, await this.getContext(), this.clock.now().toISOString());
		if (!evaluation.matched) return evaluation;
		const nowMs = this.clock.now().getTime();
		if (nowMs - (this.lastAppliedAt.get(rule.id) ?? 0) < rule.cooldownSeconds * 1e3) return evaluation;
		const powerActions = rule.actions.filter((action) => action.type === "set-power-scheme");
		for (const action of powerActions) {
			const guid = POWER_SCHEME_GUIDS$1[action.scheme];
			if (!guid) continue;
			if (!await this.setPowerScheme(guid)) throw automationError("IO", "errors.automation.powerSchemeFailed");
		}
		this.lastAppliedAt.set(rule.id, nowMs);
		this.logger?.info("automation.rule_applied", { powerActions: powerActions.length });
		return evaluation;
	}
	async persist(rules) {
		const file = {
			schemaVersion: 1,
			rules: [...rules]
		};
		await writeJsonAtomic(this.filePath, file, this.directory);
		this.rulesCache = [...rules];
	}
	async resolvePowerSource(fallback) {
		if (this.getPowerSource) {
			const value = await this.getPowerSource().catch(() => null);
			if (value === "ac" || value === "battery") return value;
		}
		if (fallback !== null) return fallback ? "ac" : "battery";
		try {
			const result = await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					"$battery=Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue | Select-Object -First 1; if(-not $battery){'ac'} elseif($battery.BatteryStatus -eq 2){'ac'} else {'battery'}"
				],
				purpose: "automation.power-source",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: false,
				env: {}
			});
			const value = result.stdout.trim().toLowerCase();
			return result.exitCode === 0 && value === "battery" ? "battery" : "ac";
		} catch {
			return "ac";
		}
	}
	async resolveSsid() {
		if (this.getSsid) {
			const value = await this.getSsid().catch(() => null);
			return value ? stripControlCharacters(value).slice(0, 32) : null;
		}
		try {
			const result = await this.executor.run({
				executable: "netsh.exe",
				args: [
					"wlan",
					"show",
					"interfaces"
				],
				purpose: "automation.ssid",
				requiresElevation: false,
				timeoutMs: 15e3,
				sensitiveOutput: true,
				env: {}
			});
			if (result.exitCode !== 0) return null;
			for (const line of result.stdout.split(/\r?\n/)) {
				const match = line.match(/^\s*SSID\s*:\s*(.+)$/i);
				if (!match?.[1]) continue;
				return stripControlCharacters(match[1]).trim().slice(0, 32) || null;
			}
			return null;
		} catch {
			return null;
		}
	}
	async setPowerScheme(guid) {
		if (this.power) return this.power.setActiveScheme(guid);
		try {
			return (await this.executor.run({
				executable: "powercfg.exe",
				args: ["/setactive", guid],
				purpose: "automation.power-scheme",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: false,
				env: {}
			})).exitCode === 0;
		} catch {
			return false;
		}
	}
};
// src/main/gaming/gameBoosterService.ts
var SETTINGS_FILE = "settings.json";
var PROFILES_FILE = "profiles.json";
var MAX_FILE_BYTES = 524288;
var POWER_SCHEME_GUIDS = {
	balanced: "381b4222-f694-41f0-9685-ff5bb260df2e",
	"high-performance": "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c",
	"ultimate-performance": "e9a42b02-d5df-448d-aa00-03f14749eb61"
};
var PROTECTED_CLOSE_NAMES = /* @__PURE__ */ new Set([
	"system",
	"registry",
	"smss",
	"csrss",
	"wininit",
	"services",
	"lsass",
	"winlogon",
	"dwm",
	"svchost",
	"fontdrvhost",
	"sihost",
	"ctfmon",
	"explorer",
	"electron",
	"postformat"
]);
var RUNNING_PROCESSES_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path } | Select-Object ProcessName,Path | ConvertTo-Json -Compress -Depth 3"
];
var CLOSE_PROCESS_SCRIPT = [
	"$ProgressPreference='SilentlyContinue'",
	"$name=$env:PF_NAME.ToLowerInvariant()",
	"$blocked=@('system','registry','smss','csrss','wininit','services','lsass','winlogon','dwm','svchost','fontdrvhost','sihost','ctfmon','explorer','electron','postformat')",
	"if($blocked -contains $name){exit 3}",
	"Get-Process -Name $env:PF_NAME -ErrorAction SilentlyContinue | Stop-Process -Force",
	"exit 0"
];
function boosterError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function normalizeProcessName(value) {
	return value.toLowerCase().replace(/\.exe$/i, "");
}
function isProcessForGame(process, game) {
	const processName = normalizeProcessName(process.name);
	if (game.executableName && normalizeProcessName(game.executableName) === processName) return true;
	if (game.installPath && process.path) {
		const root = node_path.default.win32.resolve(game.installPath).toLowerCase().replace(/[\\/]+$/, "");
		const candidate = node_path.default.win32.resolve(process.path).toLowerCase();
		return candidate === root || candidate.startsWith(`${root}\\`);
	}
	return false;
}
var DefaultGameBoosterService = class {
	library;
	executor;
	directory;
	settingsPath;
	profilesPath;
	clock;
	logger;
	overlay;
	overlayMetrics;
	ports;
	pollIntervalMs;
	timer = null;
	inFlight = false;
	disposed = false;
	session = null;
	settingsCache = null;
	profilesCache = null;
	constructor(options) {
		this.library = options.library;
		this.executor = options.executor;
		this.directory = node_path.default.join(options.userDataPath, "game-booster");
		this.settingsPath = node_path.default.join(this.directory, SETTINGS_FILE);
		this.profilesPath = node_path.default.join(this.directory, PROFILES_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.overlay) this.overlay = options.overlay;
		if (options.overlayMetrics) this.overlayMetrics = options.overlayMetrics;
		this.ports = options.ports ?? {};
		this.pollIntervalMs = options.pollIntervalMs ?? 12e3;
		if (options.autoStart) this.start();
	}
	start() {
		if (this.timer || this.disposed) return;
		this.timer = setInterval(() => {
			this.poll();
		}, this.pollIntervalMs);
		this.timer.unref?.();
	}
	async dispose() {
		this.disposed = true;
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
		try {
			await this.stopSession("shutdown");
		} catch {}
	}
	async getSettings() {
		if (this.settingsCache) return this.settingsCache;
		const raw = await readJsonFile(this.settingsPath, MAX_FILE_BYTES).catch(() => null);
		const parsed = GameBoosterSettingsSchema.safeParse(raw);
		this.settingsCache = parsed.success ? parsed.data : GameBoosterSettingsSchema.parse({});
		return this.settingsCache;
	}
	async saveSettings(rawSettings) {
		const settings = GameBoosterSettingsSchema.parse(rawSettings);
		await writeJsonAtomic(this.settingsPath, settings, this.directory);
		this.settingsCache = settings;
		return settings;
	}
	async getGameProfiles() {
		if (this.profilesCache) return this.profilesCache.map((profile) => ({ ...profile }));
		const raw = await readJsonFile(this.profilesPath, MAX_FILE_BYTES).catch(() => null);
		const profiles = [];
		if (raw && typeof raw === "object") {
			const record = raw;
			if (Array.isArray(record.profiles)) for (const entry of record.profiles.slice(0, 500)) {
				const parsed = GameProfileSchema.safeParse(entry);
				if (parsed.success) profiles.push(parsed.data);
			}
		}
		this.profilesCache = profiles;
		return profiles.map((profile) => ({ ...profile }));
	}
	async saveGameProfile(rawDraft, profileId) {
		const draft = GameProfileDraftSchema.parse(rawDraft);
		const profiles = await this.getGameProfiles();
		const now = this.clock.now().toISOString();
		if (profileId) {
			const validId = UuidSchema.parse(profileId);
			const index = profiles.findIndex((profile) => profile.id === validId);
			if (index < 0) throw boosterError("NOT_FOUND", "errors.gameBooster.profileNotFound");
			const current = profiles[index];
			if (!current) throw boosterError("NOT_FOUND", "errors.gameBooster.profileNotFound");
			const updated = GameProfileSchema.parse({
				...current,
				...draft,
				id: current.id,
				schemaVersion: 1,
				createdAt: current.createdAt,
				updatedAt: now
			});
			profiles[index] = updated;
			await this.persistProfiles(profiles);
			return { ...updated };
		}
		if (profiles.some((profile) => profile.gameId === draft.gameId)) throw boosterError("CONFLICT", "errors.gameBooster.profileExists");
		const profile = GameProfileSchema.parse({
			...draft,
			id: (0, node_crypto.randomUUID)(),
			schemaVersion: 1,
			createdAt: now,
			updatedAt: now
		});
		profiles.push(profile);
		await this.persistProfiles(profiles);
		return { ...profile };
	}
	async deleteGameProfile(profileId) {
		const validId = UuidSchema.parse(profileId);
		const profiles = await this.getGameProfiles();
		const next = profiles.filter((profile) => profile.id !== validId);
		if (next.length === profiles.length) throw boosterError("NOT_FOUND", "errors.gameBooster.profileNotFound");
		if (this.session?.profile.id === validId) await this.stopSession("profile-deleted");
		await this.persistProfiles(next);
	}
	async getActiveSession() {
		return this.session ? {
			...this.session.state,
			appliedActions: [...this.session.state.appliedActions]
		} : null;
	}
	async getLatestOverlayMetrics() {
		if (!this.overlayMetrics) return null;
		try {
			return await this.overlayMetrics.collect();
		} catch {
			return null;
		}
	}
	isGameActive() {
		return this.session !== null;
	}
	isMaintenancePaused() {
		return this.session?.profile.pauseMaintenance === true;
	}
	areNotificationsMuted() {
		return this.session?.profile.muteNotifications === true;
	}
	/** Público para testes e para o timer do serviço. Nunca lança. */
	async poll() {
		if (this.inFlight) return;
		this.inFlight = true;
		try {
			await this.pollInternal();
		} catch {
			this.logger?.warn("game_booster.poll_failed");
		} finally {
			this.inFlight = false;
		}
	}
	async pollInternal() {
		if (this.disposed) return;
		const settings = await this.getSettings();
		if (this.disposed) return;
		if (!settings.enabled) {
			if (this.session) await this.stopSession("disabled");
			return;
		}
		const processes = await this.listRunningProcesses();
		if (processes === null) return;
		if (this.session) {
			const game = (await this.library.getLibrary()).find((entry) => entry.id === this.session?.state.gameId);
			const profile = (await this.getGameProfiles()).find((entry) => entry.id === this.session?.profile.id);
			if (!(Boolean(game) && Boolean(profile?.enabled) && processes.some((process) => game && isProcessForGame(process, game)))) await this.stopSession("game-exited");
			return;
		}
		const [library, profiles] = await Promise.all([this.library.getLibrary(), this.getGameProfiles()]);
		const profileByGame = new Map(profiles.filter((profile) => profile.enabled).map((profile) => [profile.gameId, profile]));
		for (const game of library) {
			if (!game.installed) continue;
			const profile = profileByGame.get(game.id);
			if (!profile) continue;
			if (!processes.some((process) => isProcessForGame(process, game))) continue;
			await this.startSession(game, profile);
			return;
		}
	}
	async startSession(game, profile) {
		if (this.disposed) return;
		const appliedActions = [];
		let previousPowerScheme = null;
		let previousOverlayEnabled = null;
		if (profile.powerScheme !== "no-change") {
			const targetGuid = POWER_SCHEME_GUIDS[profile.powerScheme];
			if (targetGuid) {
				const previous = await this.getActivePowerScheme();
				if (await this.setPowerScheme(targetGuid)) {
					previousPowerScheme = previous;
					appliedActions.push(`power:${profile.powerScheme}`);
				}
			}
		}
		for (const processName of profile.closeProcessNames) {
			if (PROTECTED_CLOSE_NAMES.has(normalizeProcessName(processName))) continue;
			if (await this.closeProcess(processName)) appliedActions.push(`close:${processName.slice(0, 80)}`);
		}
		if (profile.overlayEnabled && this.overlay) try {
			const current = this.overlay.getSettings();
			if (current.acknowledgedAntiCheatNotice) {
				previousOverlayEnabled = current.enabled;
				this.overlay.updateSettings({
					...current,
					enabled: true
				});
				appliedActions.push("overlay:on");
			}
		} catch {
			this.logger?.warn("game_booster.overlay_apply_failed");
		}
		const state = {
			gameId: game.id,
			gameName: game.name,
			profileId: profile.id,
			startedAt: this.clock.now().toISOString(),
			active: true,
			appliedActions
		};
		this.session = {
			state,
			profile,
			previousPowerScheme,
			previousOverlayEnabled
		};
		this.logger?.info("game_booster.session_started", { actions: appliedActions.length });
	}
	async stopSession(reason) {
		const session = this.session;
		if (!session) return;
		if (session.previousPowerScheme) await this.setPowerScheme(session.previousPowerScheme);
		if (session.previousOverlayEnabled !== null && this.overlay) try {
			const current = this.overlay.getSettings();
			this.overlay.updateSettings({
				...current,
				enabled: session.previousOverlayEnabled
			});
		} catch {
			this.logger?.warn("game_booster.overlay_restore_failed");
		}
		this.session = null;
		this.logger?.info("game_booster.session_ended", { reason });
	}
	async listRunningProcesses() {
		if (this.ports.listRunningProcesses) return this.ports.listRunningProcesses();
		const raw = await runPowerShellJson(this.executor, RUNNING_PROCESSES_SCRIPT, "game-booster.processes", { timeoutMs: 3e4 }).catch(() => null);
		if (raw === null) return null;
		const snapshots = [];
		for (const record of asRecordArray(raw)) {
			const name = textValue(record["ProcessName"], 160);
			if (!name) continue;
			const processPath = textValue(record["Path"], 4096);
			snapshots.push({
				name,
				path: processPath
			});
		}
		return snapshots;
	}
	async getActivePowerScheme() {
		if (this.ports.getActivePowerScheme) return this.ports.getActivePowerScheme();
		try {
			return (await this.executor.run({
				executable: "powercfg.exe",
				args: ["/getactivescheme"],
				purpose: "game-booster.power-read",
				requiresElevation: false,
				timeoutMs: 15e3,
				sensitiveOutput: false,
				env: {}
			})).stdout.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/)?.[0] ?? null;
		} catch {
			return null;
		}
	}
	async setPowerScheme(guid) {
		if (!/^[0-9a-fA-F-]{36}$/.test(guid)) return false;
		if (this.ports.setPowerScheme) return this.ports.setPowerScheme(guid);
		try {
			return (await this.executor.run({
				executable: "powercfg.exe",
				args: ["/setactive", guid],
				purpose: "game-booster.power-apply",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: false,
				env: {}
			})).exitCode === 0;
		} catch {
			return false;
		}
	}
	async closeProcess(name) {
		if (this.ports.closeProcess) return this.ports.closeProcess(name);
		try {
			return (await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					CLOSE_PROCESS_SCRIPT.join("; ")
				],
				purpose: "game-booster.close-process",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: true,
				env: { PF_NAME: name.replace(/\.exe$/i, "") }
			})).exitCode === 0;
		} catch {
			return false;
		}
	}
	async persistProfiles(profiles) {
		const file = {
			schemaVersion: 1,
			profiles: [...profiles]
		};
		await writeJsonAtomic(this.profilesPath, file, this.directory);
		this.profilesCache = [...profiles];
	}
};
// src/main/games/launchers.ts
var MAX_STEAM_MANIFESTS = 2e3;
var MAX_EPIC_MANIFESTS = 1e3;
var MAX_METADATA_BYTES = 1048576;
function sanitizeGameId(prefix, raw) {
	let candidate = `${prefix}-${raw.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || (0, node_crypto.createHash)("sha256").update(raw).digest("hex").slice(0, 16)}`;
	candidate = candidate.slice(0, 240);
	if (GameSchema.shape.id.safeParse(candidate).success) return candidate;
	return `${prefix}-${(0, node_crypto.createHash)("sha256").update(raw).digest("hex").slice(0, 24)}`;
}
async function pathExists(targetPath) {
	try {
		return (await (0, node_fs_promises.lstat)(targetPath)).isDirectory();
	} catch {
		return false;
	}
}
async function readText(filePath) {
	try {
		const info = await (0, node_fs_promises.lstat)(filePath);
		if (!info.isFile() || info.size > MAX_METADATA_BYTES) return null;
		return await (0, node_fs_promises.readFile)(filePath, "utf8");
	} catch {
		return null;
	}
}
async function findSteamRoot(executor) {
	try {
		const result = await executor.run({
			executable: "reg.exe",
			args: [
				"query",
				"HKCU\\Software\\Valve\\Steam",
				"/v",
				"SteamPath"
			],
			purpose: "games.steam.path",
			requiresElevation: false,
			timeoutMs: 15e3,
			sensitiveOutput: true,
			env: {}
		});
		if (result.exitCode === 0) {
			const candidate = /SteamPath\s+REG_SZ\s+(.+)\s*$/im.exec(result.stdout)?.[1]?.trim().replace(/\//g, "\\");
			if (candidate && await pathExists(candidate)) return candidate;
		}
	} catch {}
	const fallbacks = [
		"C:\\Program Files (x86)\\Steam",
		"C:\\Program Files\\Steam",
		process.env["LOCALAPPDATA"] ? node_path.default.join(process.env["LOCALAPPDATA"], "Steam") : null
	].filter((value) => Boolean(value));
	for (const candidate of fallbacks) if (await pathExists(candidate)) return candidate;
	return null;
}
function parseSteamLibraryPaths(vdf, steamRoot) {
	const paths = /* @__PURE__ */ new Set([steamRoot]);
	const matches = vdf.matchAll(/"path"\s+"([^"]+)"/gi);
	for (const match of matches) {
		const raw = match[1]?.replace(/\\\\/g, "\\");
		if (raw) paths.add(raw);
	}
	return [...paths];
}
function parseAcf(content) {
	const values = {};
	const matches = content.matchAll(/"([^"]+)"\s+"([^"]*)"/g);
	for (const match of matches) {
		const key = match[1];
		const value = match[2];
		if (key && value !== void 0) values[key] = value;
	}
	return values;
}
async function scanSteam(context) {
	const root = await findSteamRoot(context.executor);
	if (!root) return {
		games: [],
		detected: false,
		warnings: []
	};
	const warnings = [];
	const libraryText = await readText(node_path.default.join(root, "steamapps", "libraryfolders.vdf"));
	const libraries = libraryText ? parseSteamLibraryPaths(libraryText, root) : [root];
	const games = [];
	for (const library of libraries) {
		const steamApps = node_path.default.join(library, "steamapps");
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(steamApps, { withFileTypes: true });
		} catch {
			continue;
		}
		const manifests = entries.filter((entry) => entry.isFile() && /^appmanifest_\d+\.acf$/i.test(entry.name)).slice(0, MAX_STEAM_MANIFESTS);
		for (const manifest of manifests) {
			const content = await readText(node_path.default.join(steamApps, manifest.name));
			if (!content) continue;
			const values = parseAcf(content);
			const appId = values["appid"];
			const name = values["name"]?.trim();
			const installDir = values["installdir"];
			if (!appId || !/^\d{1,12}$/.test(appId) || !name || !installDir) continue;
			const installPath = node_path.default.join(steamApps, "common", installDir);
			if (!await pathExists(installPath)) continue;
			const lastPlayedSeconds = Number(values["LastPlayed"]);
			const parsed = GameSchema.safeParse({
				id: sanitizeGameId("steam", appId),
				name,
				launcher: "steam",
				installed: true,
				installPath,
				...Number.isFinite(lastPlayedSeconds) && lastPlayedSeconds > 0 ? { lastPlayedAt: (/* @__PURE__ */ new Date(lastPlayedSeconds * 1e3)).toISOString() } : {},
				profileId: null
			});
			if (parsed.success) games.push(parsed.data);
		}
	}
	if (games.length === 0) warnings.push("Steam encontrado, mas nenhum jogo instalado foi lido.");
	return {
		games,
		detected: true,
		warnings
	};
}
async function scanEpic(_context) {
	const programData = process.env["PROGRAMDATA"];
	if (!programData) return {
		games: [],
		detected: false,
		warnings: []
	};
	const manifestsDir = node_path.default.join(programData, "Epic", "EpicGamesLauncher", "Data", "Manifests");
	let entries;
	try {
		entries = await (0, node_fs_promises.readdir)(manifestsDir, { withFileTypes: true });
	} catch {
		return {
			games: [],
			detected: false,
			warnings: []
		};
	}
	const warnings = [];
	const games = [];
	for (const entry of entries.filter((item) => item.isFile() && item.name.toLowerCase().endsWith(".item")).slice(0, MAX_EPIC_MANIFESTS)) {
		const content = await readText(node_path.default.join(manifestsDir, entry.name));
		if (!content) continue;
		let manifest;
		try {
			manifest = JSON.parse(content);
		} catch {
			continue;
		}
		const name = typeof manifest.DisplayName === "string" ? manifest.DisplayName.trim() : "";
		const installLocation = typeof manifest.InstallLocation === "string" ? manifest.InstallLocation.trim() : "";
		if (!name || !installLocation) continue;
		if (!await pathExists(installLocation)) continue;
		const rawId = typeof manifest.AppName === "string" && manifest.AppName ? manifest.AppName : typeof manifest.CatalogItemId === "string" && manifest.CatalogItemId ? manifest.CatalogItemId : entry.name;
		const parsed = GameSchema.safeParse({
			id: sanitizeGameId("epic", rawId),
			name,
			launcher: "epic",
			installed: true,
			installPath: installLocation,
			profileId: null
		});
		if (parsed.success) games.push(parsed.data);
	}
	if (games.length === 0) warnings.push("Epic Games Launcher encontrado, mas nenhum jogo instalado foi lido.");
	return {
		games,
		detected: true,
		warnings
	};
}
async function scanLaunchers(context) {
	const [steam, epic] = await Promise.all([scanSteam(context), scanEpic(context)]);
	return {
		games: [...steam.games, ...epic.games],
		launchers: [
			LauncherAvailabilitySchema.parse({
				launcher: "steam",
				detected: steam.detected,
				gamesFound: steam.games.length
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "epic",
				detected: epic.detected,
				gamesFound: epic.games.length
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "gog",
				detected: false,
				gamesFound: 0
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "battlenet",
				detected: false,
				gamesFound: 0
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "xbox",
				detected: false,
				gamesFound: 0
			})
		],
		warnings: [
			...steam.warnings,
			...epic.warnings,
			...!steam.detected ? ["Steam não encontrado."] : [],
			...!epic.detected ? ["Epic Games Launcher não encontrado."] : [],
			"GOG, Battle.net e Xbox ainda não têm leitura de biblioteca nesta fase."
		].slice(0, 10)
	};
}
// src/main/games/gameLibrary.ts
var LIBRARY_FILE = "library.json";
var LIBRARY_MAX_BYTES = 4194304;
var LibraryFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	scannedAt: zod.z.string().optional(),
	games: zod.z.array(GameSchema).max(2e3)
}).strict();
var DefaultGameLibrary = class {
	directory;
	filePath;
	context;
	clock;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "games");
		this.filePath = node_path.default.join(this.directory, LIBRARY_FILE);
		this.context = {
			executor: options.executor,
			...options.logger ? { logger: options.logger } : {}
		};
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async scan() {
		const manual = (await this.readLibrary()).games.filter((game) => game.launcher === "manual");
		const scanned = await scanLaunchers(this.context);
		const byId = /* @__PURE__ */ new Map();
		for (const game of manual) byId.set(game.id, game);
		for (const game of scanned.games) byId.set(game.id, game);
		const games = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
		const launchers = [...scanned.launchers, LauncherAvailabilitySchema.parse({
			launcher: "manual",
			detected: manual.length > 0,
			gamesFound: manual.length
		})];
		await this.writeLibrary({
			schemaVersion: 1,
			scannedAt: this.clock.now().toISOString(),
			games
		});
		return GameLibraryScanResultSchema.parse({
			games,
			launchers,
			scannedAt: this.clock.now().toISOString(),
			warnings: scanned.warnings
		});
	}
	async getLibrary() {
		return (await this.readLibrary()).games;
	}
	async addManual(rawInput) {
		const input = ManualGameInputSchema.parse(rawInput);
		const library = await this.readLibrary();
		const game = GameSchema.parse({
			id: `manual-${(0, node_crypto.randomUUID)()}`,
			name: input.name,
			launcher: "manual",
			installed: true,
			...input.installPath ? { installPath: input.installPath } : {},
			executableName: input.executableName,
			...input.coverUrl ? { coverUrl: input.coverUrl } : {},
			profileId: null
		});
		await this.writeLibrary({
			...library,
			games: [...library.games, game]
		});
		return game;
	}
	async removeGame(gameId) {
		const library = await this.readLibrary();
		const next = library.games.filter((game) => game.id !== gameId);
		if (next.length === library.games.length) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.games.notFound",
			retryable: false
		}));
		await this.writeLibrary({
			...library,
			games: next
		});
	}
	async readLibrary() {
		try {
			const raw = await readJsonFile(this.filePath, LIBRARY_MAX_BYTES);
			if (raw === null) return {
				schemaVersion: 1,
				games: []
			};
			const parsed = LibraryFileSchema.safeParse(raw);
			return parsed.success ? parsed.data : {
				schemaVersion: 1,
				games: []
			};
		} catch {
			return {
				schemaVersion: 1,
				games: []
			};
		}
	}
	async writeLibrary(library) {
		await writeJsonAtomic(this.filePath, LibraryFileSchema.parse(library), this.directory);
	}
};
var BUILT_IN_SAVE_GAMES = Object.freeze([
	{
		gameId: "steam-1091500",
		steamAppId: "1091500",
		name: "Cyberpunk 2077",
		locations: [{
			pathTemplate: "%USERPROFILE%/Saved Games/CD Projekt Red/Cyberpunk 2077",
			kind: "save"
		}, {
			pathTemplate: "%LOCALAPPDATA%/CD Projekt Red/Cyberpunk 2077",
			kind: "config"
		}]
	},
	{
		gameId: "steam-1245620",
		steamAppId: "1245620",
		name: "Elden Ring",
		locations: [{
			pathTemplate: "%APPDATA%/EldenRing",
			kind: "save"
		}]
	},
	{
		gameId: "steam-413150",
		steamAppId: "413150",
		name: "Stardew Valley",
		locations: [{
			pathTemplate: "%APPDATA%/StardewValley/Saves",
			kind: "save"
		}]
	},
	{
		gameId: "steam-489830",
		steamAppId: "489830",
		name: "The Elder Scrolls V: Skyrim Special Edition",
		locations: [{
			pathTemplate: "%DOCUMENTS%/My Games/Skyrim Special Edition",
			kind: "save"
		}]
	},
	{
		gameId: "steam-377160",
		steamAppId: "377160",
		name: "Fallout 4",
		locations: [{
			pathTemplate: "%DOCUMENTS%/My Games/Fallout4",
			kind: "save"
		}]
	},
	{
		gameId: "steam-292030",
		steamAppId: "292030",
		name: "The Witcher 3: Wild Hunt",
		locations: [{
			pathTemplate: "%DOCUMENTS%/The Witcher 3",
			kind: "save"
		}]
	},
	{
		gameId: "steam-1086940",
		steamAppId: "1086940",
		name: "Baldur's Gate 3",
		locations: [{
			pathTemplate: "%LOCALAPPDATA%/Larian Studios/Baldur's Gate 3",
			kind: "save"
		}]
	},
	{
		gameId: "steam-271590",
		steamAppId: "271590",
		name: "Grand Theft Auto V",
		locations: [{
			pathTemplate: "%DOCUMENTS%/Rockstar Games/GTA V",
			kind: "save"
		}]
	},
	{
		gameId: "steam-1145360",
		steamAppId: "1145360",
		name: "Hades",
		locations: [{
			pathTemplate: "%USERPROFILE%/Saved Games/Hades",
			kind: "save"
		}]
	},
	{
		gameId: "steam-367520",
		steamAppId: "367520",
		name: "Hollow Knight",
		locations: [{
			pathTemplate: "%USERPROFILE%/AppData/LocalLow/Team Cherry/Hollow Knight",
			kind: "save"
		}]
	},
	{
		gameId: "steam-105600",
		steamAppId: "105600",
		name: "Terraria",
		locations: [{
			pathTemplate: "%DOCUMENTS%/My Games/Terraria",
			kind: "save"
		}]
	},
	{
		gameId: "steam-1174180",
		steamAppId: "1174180",
		name: "Red Dead Redemption 2",
		locations: [{
			pathTemplate: "%DOCUMENTS%/Rockstar Games/Red Dead Redemption 2",
			kind: "save"
		}]
	}
].map((game) => SaveManifestGameSchema.parse({
	gameId: game.gameId,
	name: game.name,
	steamAppId: game.steamAppId,
	locations: game.locations.map((location) => ({ ...location }))
})));
function buildSaveManifest(now) {
	return SaveManifestSchema.parse({
		schemaVersion: 1,
		source: "ludusavi",
		sourceVersion: "subset-2026-10",
		fetchedAt: now.toISOString(),
		games: BUILT_IN_SAVE_GAMES
	});
}
function findSaveGameBySteamAppId(steamAppId) {
	return BUILT_IN_SAVE_GAMES.find((game) => game.steamAppId === steamAppId) ?? null;
}
// src/main/games/savesService.ts
var LAST_SCAN_FILE = "last-scan.json";
var LAST_SCAN_MAX_BYTES = 4194304;
var MAX_SCAN_FILES = 5e4;
var MAX_SCAN_DEPTH = 32;
var LastScanSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	capturedAt: zod.z.string(),
	saves: zod.z.array(DiscoveredSaveSchema).max(5e3)
}).strict();
function expandTemplate(template, documentsPath) {
	const home = node_os.default.homedir();
	const replacements = {
		"%USERPROFILE%": home,
		"%APPDATA%": process.env["APPDATA"] ?? node_path.default.join(home, "AppData", "Roaming"),
		"%LOCALAPPDATA%": process.env["LOCALAPPDATA"] ?? node_path.default.join(home, "AppData", "Local"),
		"%DOCUMENTS%": documentsPath,
		"%SAVEDGAMES%": node_path.default.join(home, "Saved Games")
	};
	let expanded = template;
	for (const [token, value] of Object.entries(replacements)) expanded = expanded.replace(new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), value);
	expanded = expanded.replace(/\//g, node_path.default.sep);
	const normalized = node_path.default.win32.normalize(expanded);
	if (!WindowsAbsolutePathSchema.safeParse(normalized).success) return null;
	return normalized;
}
async function directorySize(targetPath) {
	let total = 0;
	let visited = 0;
	const walk = async (current, depth) => {
		if (visited >= MAX_SCAN_FILES || depth > MAX_SCAN_DEPTH) return;
		let info;
		try {
			info = await (0, node_fs_promises.lstat)(current);
		} catch {
			return;
		}
		if (info.isSymbolicLink()) return;
		if (info.isFile()) {
			visited += 1;
			total += info.size;
			return;
		}
		if (!info.isDirectory()) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(current, { withFileTypes: true });
		} catch {
			return;
		}
		for (const entry of entries) {
			if (visited >= MAX_SCAN_FILES) return;
			if (entry.isSymbolicLink()) continue;
			await walk(node_path.default.join(current, entry.name), depth + 1);
		}
	};
	try {
		await walk(targetPath, 0);
		return total;
	} catch {
		return null;
	}
}
var DefaultSavesService = class {
	directory;
	filePath;
	documentsPath;
	games;
	clock;
	logger;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "saves");
		this.filePath = node_path.default.join(this.directory, LAST_SCAN_FILE);
		this.documentsPath = options.documentsPath;
		this.games = options.games;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async getManifest(_forceRefresh = false) {
		return buildSaveManifest(this.clock.now());
	}
	async detectForGames(gameIds) {
		const selected = new Set(gameIds);
		const library = await this.games.getLibrary();
		const saves = [];
		const seen = /* @__PURE__ */ new Set();
		for (const game of library) {
			if (!selected.has(game.id)) continue;
			const match = /^steam-(\d{1,12})$/.exec(game.id);
			if (!match?.[1]) continue;
			const manifestGame = findSaveGameBySteamAppId(match[1]);
			if (!manifestGame || seen.has(manifestGame.gameId)) continue;
			seen.add(manifestGame.gameId);
			const locations = [];
			for (const location of manifestGame.locations) {
				const expanded = expandTemplate(location.pathTemplate, this.documentsPath);
				if (!expanded) continue;
				let exists = false;
				try {
					const info = await (0, node_fs_promises.lstat)(expanded);
					exists = info.isDirectory() || info.isFile();
				} catch {
					exists = false;
				}
				locations.push({
					path: expanded,
					kind: location.kind,
					exists,
					totalBytes: exists ? await directorySize(expanded) : null
				});
			}
			const parsed = DiscoveredSaveSchema.safeParse({
				gameId: manifestGame.gameId,
				gameName: manifestGame.name,
				locations,
				selectedByDefault: locations.some((location) => location.exists)
			});
			if (parsed.success) saves.push(parsed.data);
		}
		await this.writeLastScan(saves);
		return saves;
	}
	async getLastDetected() {
		try {
			const raw = await readJsonFile(this.filePath, LAST_SCAN_MAX_BYTES);
			if (raw === null) return [];
			const parsed = LastScanSchema.safeParse(raw);
			return parsed.success ? parsed.data.saves : [];
		} catch {
			return [];
		}
	}
	async writeLastScan(saves) {
		const value = {
			schemaVersion: 1,
			capturedAt: this.clock.now().toISOString(),
			saves
		};
		try {
			await writeJsonAtomic(this.filePath, value, this.directory);
		} catch {
			this.logger?.warn("saves.last_scan_write_failed");
		}
	}
};
// src/shared/hardware.ts
/**
* PERFIL DE HARDWARE
* -----------------------------------------------------------------------------
* Somente informações técnicas. NÃO guardamos número de série, nome do PC,
* usuário, endereço MAC, IP local ou identificadores únicos de hardware.
* A detecção é feita por CIM/WMI/PowerShell, com sensores opcionais.
*/
var HardwareDetectionSourceSchema = zod.z.enum([
	"cim",
	"wmi",
	"powershell",
	"libre-hardware-monitor"
]);
var CpuInfoSchema = zod.z.object({
	name: zod.z.string().min(1).max(200),
	manufacturer: zod.z.string().min(1).max(100),
	physicalCores: zod.z.number().int().min(1).max(256),
	logicalThreads: zod.z.number().int().min(1).max(512),
	baseClockMhz: zod.z.number().int().min(100).max(1e4).optional(),
	maxClockMhz: zod.z.number().int().min(100).max(1e4).optional()
}).strict();
var GpuInfoSchema = zod.z.object({
	name: zod.z.string().min(1).max(200),
	vendor: GpuVendorSchema,
	dedicated: zod.z.boolean(),
	vramMb: zod.z.number().int().positive().max(1e6).optional(),
	driverVersion: zod.z.string().max(64).optional(),
	driverDate: zod.z.string().max(40).optional()
}).strict();
var RamTypeSchema = zod.z.enum([
	"ddr3",
	"ddr4",
	"ddr5",
	"lpddr4",
	"lpddr5",
	"unknown"
]);
var RamModuleInfoSchema = zod.z.object({
	capacityMb: zod.z.number().int().positive().max(1e6),
	speedMhz: zod.z.number().int().positive().max(2e4).optional(),
	manufacturer: zod.z.string().max(100).optional()
}).strict();
var MemoryInfoSchema = zod.z.object({
	totalMb: zod.z.number().int().positive().max(8e6),
	type: RamTypeSchema.prefault("unknown"),
	speedMhz: zod.z.number().int().positive().max(2e4).optional(),
	modules: zod.z.array(RamModuleInfoSchema).max(16).prefault([])
}).strict();
var MotherboardInfoSchema = zod.z.object({
	manufacturer: zod.z.string().max(120),
	product: zod.z.string().max(160),
	biosVersion: zod.z.string().max(80).optional()
}).strict();
var SystemDiskInfoSchema = zod.z.object({
	kind: DiskKindSchema,
	model: zod.z.string().max(200).optional(),
	sizeGb: zod.z.number().positive().max(1e5),
	volumeMount: zod.z.string().regex(/^[A-Za-z]:$/).optional()
}).strict();
var StorageVolumeInfoSchema = zod.z.object({
	mount: zod.z.string().regex(/^[A-Za-z]:$/),
	totalGb: zod.z.number().nonnegative().max(1e5),
	freeGb: zod.z.number().nonnegative().max(1e5),
	kind: DiskKindSchema
}).strict();
var MonitorInfoSchema = zod.z.object({
	name: zod.z.string().max(160).optional(),
	widthPx: zod.z.number().int().positive().max(1e5),
	heightPx: zod.z.number().int().positive().max(1e5),
	refreshHz: zod.z.number().positive().max(1e3),
	primary: zod.z.boolean()
}).strict();
var OsArchitectureSchema = zod.z.enum([
	"x64",
	"arm64",
	"x86"
]);
var OsInfoSchema = zod.z.object({
	version: WindowsVersionSchema,
	build: zod.z.number().int().positive(),
	ubr: zod.z.number().int().nonnegative().optional(),
	edition: WindowsEditionSchema,
	architecture: OsArchitectureSchema,
	displayVersion: zod.z.string().max(40).optional(),
	/** Locale do Windows, ex.: pt-BR, en-US, es-ES. */
	locale: zod.z.string().max(20).regex(/^[a-z]{2,3}-[A-Z]{2}$/).optional()
}).strict();
var HardwareCapabilitiesSchema = zod.z.object({
	hagsSupported: zod.z.boolean().nullable().prefault(null),
	batteryPresent: zod.z.boolean().prefault(false),
	/** null quando não foi possível determinar; nunca presumimos bateria. */
	onAcPower: zod.z.boolean().nullable().prefault(null),
	ethernetAdapters: zod.z.number().int().nonnegative().prefault(0),
	wifiAdapters: zod.z.number().int().nonnegative().prefault(0),
	multipleMonitors: zod.z.boolean().prefault(false),
	/** Apenas leitura/informação; o PostFormat nunca altera Secure Boot. */
	secureBootEnabled: zod.z.boolean().nullable().prefault(null)
}).strict();
var HardwareWarningSchema = zod.z.object({
	code: zod.z.string().min(2).max(80).regex(/^[a-z0-9][a-z0-9._-]*$/),
	messageKey: I18nKeySchema,
	params: zod.z.record(zod.z.string(), zod.z.union([
		zod.z.string().max(200),
		zod.z.number(),
		zod.z.boolean()
	])).prefault({})
}).strict();
var HardwareProfileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	cpu: CpuInfoSchema,
	gpus: zod.z.array(GpuInfoSchema).min(1).max(4),
	memory: MemoryInfoSchema,
	motherboard: MotherboardInfoSchema,
	systemDisk: SystemDiskInfoSchema,
	volumes: zod.z.array(StorageVolumeInfoSchema).max(32).prefault([]),
	monitors: zod.z.array(MonitorInfoSchema).min(1).max(8),
	deviceType: DeviceTypeSchema,
	os: OsInfoSchema,
	capabilities: HardwareCapabilitiesSchema.prefault({}),
	sources: zod.z.array(HardwareDetectionSourceSchema).max(4).prefault([]),
	warnings: zod.z.array(HardwareWarningSchema).max(20).prefault([]),
	capturedAt: IsoDateTimeSchema
}).strict();
// src/main/hardware/hardwareCache.ts
var CACHE_MAX_BYTES = 1048576;
/** Cache local do perfil; não sai do userData e não contém segredos. */
var FileHardwareCache = class {
	directory;
	filePath;
	constructor(directory) {
		this.directory = directory;
		this.filePath = node_path.default.join(directory, "profile.json");
	}
	async read() {
		try {
			const raw = await readJsonFile(this.filePath, CACHE_MAX_BYTES);
			if (raw === null) return null;
			const parsed = HardwareProfileSchema.safeParse(raw);
			return parsed.success ? parsed.data : null;
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.hardware.cacheReadFailed");
		}
	}
	async write(rawProfile) {
		try {
			const profile = HardwareProfileSchema.parse(rawProfile);
			await writeJsonAtomic(this.filePath, profile, this.directory);
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.hardware.cacheWriteFailed");
		}
	}
};
// src/main/hardware/powershellQueries.ts
/**
* Consultas PowerShell fixas de hardware.
*
* Regras:
* - nenhuma entrada do usuário/renderer entra nos scripts;
* - nada é escrito; somente CIM, registro e APIs de leitura;
* - não coletamos serial, UUID, hostname, MAC, IP, nomes de usuário ou caminhos;
* - comandos ficam em uma linha porque o executor não aceita CR/LF.
*/
function oneLine(parts) {
	const script = parts.join("; ");
	if (script.includes("\n") || script.includes("\r")) throw new Error("Script de hardware não pode conter quebra de linha.");
	if (script.length >= 8e3) throw new Error("Script de hardware excede o limite seguro de argumento.");
	return script;
}
var POWERSHELL_PREFIX$3 = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference=\"SilentlyContinue\""
];
var HARDWARE_SYSTEM_SCRIPT = oneLine([
	...POWERSHELL_PREFIX$3,
	"$cpuList=@(Get-CimInstance -ClassName Win32_Processor)",
	"$cpu=$cpuList|Select-Object -First 1",
	"$cores=($cpuList|Measure-Object -Property NumberOfCores -Sum).Sum",
	"$threads=($cpuList|Measure-Object -Property NumberOfLogicalProcessors -Sum).Sum",
	"$os=Get-CimInstance -ClassName Win32_OperatingSystem",
	"$cv=Get-ItemProperty -LiteralPath \"HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\"",
	"$memory=@(Get-CimInstance -ClassName Win32_PhysicalMemory)",
	"$system=Get-CimInstance -ClassName Win32_ComputerSystem",
	"$board=Get-CimInstance -ClassName Win32_BaseBoard",
	"$bios=Get-CimInstance -ClassName Win32_BIOS",
	"$gpus=@(Get-CimInstance -ClassName Win32_VideoController)",
	"$batteryOk=$true",
	"try { $batteries=@(Get-CimInstance -ClassName Win32_Battery -ErrorAction Stop) } catch { $batteryOk=$false; $batteries=@() }",
	"$enclosures=@(Get-CimInstance -ClassName Win32_SystemEnclosure)",
	"$nics=@(Get-CimInstance -ClassName Win32_NetworkAdapter|Where-Object { $_.PhysicalAdapter -and $_.NetConnectionID })",
	"$secure=Get-ItemProperty -LiteralPath \"HKLM:\\SYSTEM\\CurrentControlSet\\Control\\SecureBoot\\State\"",
	"$graphics=Get-ItemProperty -LiteralPath \"HKLM:\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers\"",
	"$logical=@(Get-CimInstance -ClassName Win32_LogicalDisk|Where-Object { $_.DeviceID -eq $env:SystemDrive })|Select-Object -First 1",
	"$modules=@($memory|ForEach-Object { [ordered]@{capacityMb=[int64][math]::Round($_.Capacity/1MB);speed=[int]$_.Speed;type=[int]$_.SMBIOSMemoryType;manufacturer=[string]$_.Manufacturer} })",
	"$gpuOut=@($gpus|ForEach-Object { [ordered]@{name=[string]$_.Name;vendor=[string]$_.AdapterCompatibility;driverVersion=[string]$_.DriverVersion;driverDate=$(if ($null -ne $_.DriverDate) { $_.DriverDate.ToString(\"yyyy-MM-dd\") } else { \"\" });vram=[int64]$_.AdapterRAM;width=[int]$_.CurrentHorizontalResolution;height=[int]$_.CurrentVerticalResolution;refresh=[int]$_.CurrentRefreshRate} })",
	"$batteryStatuses=@($batteries|ForEach-Object { [int]$_.BatteryStatus })",
	"$ethernetCount=@($nics|Where-Object { $_.AdapterTypeID -eq 0 -or $_.AdapterTypeID -eq 5 }).Count",
	"$wifiCount=@($nics|Where-Object { $_.AdapterTypeID -eq 9 }).Count",
	"$chassisTypes=@($enclosures|ForEach-Object { @($_.ChassisTypes) })",
	"$systemSizeGb=0",
	"$systemFreeGb=0",
	"if ($null -ne $logical) { $systemSizeGb=[math]::Round($logical.Size/1GB,1); $systemFreeGb=[math]::Round($logical.FreeSpace/1GB,1) }",
	"$out=[ordered]@{}",
	"$out[\"cpu\"]=[ordered]@{name=[string]$cpu.Name;manufacturer=[string]$cpu.Manufacturer;cores=[int]$cores;threads=[int]$threads;maxClock=[int]$cpu.MaxClockSpeed}",
	"$out[\"os\"]=[ordered]@{caption=[string]$os.Caption;build=[int]$os.BuildNumber;version=[string]$os.Version;arch=[string]$env:PROCESSOR_ARCHITECTURE;editionId=[string]$cv.EditionID;productName=[string]$cv.ProductName;displayVersion=[string]$cv.DisplayVersion;ubr=[int]$cv.UBR;locale=(Get-Culture).Name}",
	"$out[\"motherboard\"]=[ordered]@{manufacturer=[string]$board.Manufacturer;product=[string]$board.Product;bios=[string]$bios.SMBIOSBIOSVersion}",
	"$out[\"memory\"]=[ordered]@{totalBytes=[int64]$system.TotalPhysicalMemory;visibleKb=[int64]$os.TotalVisibleMemorySize;freeKb=[int64]$os.FreePhysicalMemory;modules=$modules}",
	"$out[\"gpus\"]=$gpuOut",
	"$out[\"battery\"]=[ordered]@{ok=$batteryOk;count=$batteries.Count;statuses=$batteryStatuses}",
	"$out[\"systemType\"]=[int]$system.PCSystemType",
	"$out[\"chassisTypes\"]=$chassisTypes",
	"$out[\"network\"]=[ordered]@{ethernet=[int]$ethernetCount;wifi=[int]$wifiCount}",
	"$out[\"secureBoot\"]=$secure.UEFISecureBootEnabled",
	"$out[\"hags\"]=$graphics.HwSchMode",
	"$out[\"systemDrive\"]=[ordered]@{mount=[string]$env:SystemDrive;sizeGb=$systemSizeGb;freeGb=$systemFreeGb}",
	"$out|ConvertTo-Json -Compress -Depth 6"
]);
var HARDWARE_STORAGE_SCRIPT = oneLine([
	...POWERSHELL_PREFIX$3,
	"$drive=$env:SystemDrive.Substring(0,1)",
	"$partition=Get-Partition -DriveLetter $drive",
	"$disk=Get-Disk -Number $partition.DiskNumber",
	"$physical=Get-PhysicalDisk -DeviceNumber $partition.DiskNumber",
	"$systemKind=\"unknown\"",
	"if ($physical.BusType -eq \"NVMe\") { $systemKind=\"nvme\" } elseif ($physical.MediaType -eq \"SSD\") { $systemKind=\"ssd\" } elseif ($physical.MediaType -eq \"HDD\") { $systemKind=\"hdd\" }",
	"$volumes=@()",
	"foreach ($v in @(Get-Volume|Where-Object { $_.DriveType -eq \"Fixed\" -and $_.DriveLetter })) { $kind=\"unknown\"; try { $p=Get-Partition -DriveLetter ([string]$v.DriveLetter); $d=Get-PhysicalDisk -DeviceNumber $p.DiskNumber; if ($d.BusType -eq \"NVMe\") { $kind=\"nvme\" } elseif ($d.MediaType -eq \"SSD\") { $kind=\"ssd\" } elseif ($d.MediaType -eq \"HDD\") { $kind=\"hdd\" } } catch {}; $volumes += [ordered]@{mount=([string]$v.DriveLetter)+\":\";totalGb=[math]::Round($v.Size/1GB,1);freeGb=[math]::Round($v.SizeRemaining/1GB,1);kind=$kind} }",
	"[ordered]@{system=[ordered]@{model=[string]$physical.FriendlyName;bus=[string]$physical.BusType;media=[string]$physical.MediaType;kind=$systemKind;sizeGb=[math]::Round($disk.Size/1GB,1);mount=[string]$env:SystemDrive};volumes=$volumes}|ConvertTo-Json -Compress -Depth 5"
]);
var HARDWARE_DISPLAYS_SCRIPT = oneLine([
	...POWERSHELL_PREFIX$3,
	"$refresh=60",
	"$width=0",
	"$height=0",
	"$controllers=@(Get-CimInstance -ClassName Win32_VideoController)",
	"if ($controllers.Count -gt 0) { if ([int]$controllers[0].CurrentRefreshRate -gt 0) { $refresh=[int]$controllers[0].CurrentRefreshRate }; $width=[int]$controllers[0].CurrentHorizontalResolution; $height=[int]$controllers[0].CurrentVerticalResolution }",
	"$screens=@()",
	"try { Add-Type -AssemblyName System.Windows.Forms -ErrorAction Stop; foreach ($screen in [System.Windows.Forms.Screen]::AllScreens) { $screens += [ordered]@{width=[int]$screen.Bounds.Width;height=[int]$screen.Bounds.Height;primary=[bool]$screen.Primary;refresh=$refresh} } } catch {}",
	"if ($screens.Count -eq 0 -and $width -gt 0 -and $height -gt 0) { $screens += [ordered]@{width=$width;height=$height;primary=$true;refresh=$refresh} }",
	"[ordered]@{screens=$screens}|ConvertTo-Json -Compress -Depth 4"
]);
function parseJsonObject(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		const value = JSON.parse(trimmed);
		return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
	} catch {
		return null;
	}
}
function readRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
}
function readArray(value) {
	if (Array.isArray(value)) return value;
	if (value === null || value === void 0) return [];
	return [value];
}
function readString(value, maxLength = 300) {
	if (typeof value !== "string" && typeof value !== "number") return "";
	return String(value).trim().slice(0, maxLength);
}
function readNumber(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim() !== "") {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : null;
	}
	return null;
}
function readBooleanish(value) {
	if (typeof value === "boolean") return value;
	if (value === 1 || value === "1" || value === "true" || value === "True") return true;
	if (value === 0 || value === "0" || value === "false" || value === "False") return false;
	return null;
}
// src/main/hardware/hardwareDetector.ts
var PORTABLE_CHASSIS_TYPES = /* @__PURE__ */ new Set([
	8,
	9,
	10,
	11,
	12,
	14,
	21,
	30,
	31,
	32
]);
var AC_BATTERY_STATES = /* @__PURE__ */ new Set([
	2,
	3,
	6,
	7,
	8,
	9,
	11
]);
var BATTERY_STATES = /* @__PURE__ */ new Set([
	1,
	4,
	5
]);
var VALID_DISK_KINDS = /* @__PURE__ */ new Set([
	"ssd",
	"nvme",
	"hdd",
	"unknown"
]);
function hardwareError() {
	return new AppErrorException(createAppError({
		code: "IO",
		messageKey: "errors.hardware.detectFailed",
		retryable: true
	}));
}
function warning$1(code, messageKey, params = {}) {
	return {
		code,
		messageKey,
		params
	};
}
function clampInt(value, min, max, fallback) {
	if (value === null || !Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, Math.trunc(value)));
}
function clampNumber(value, min, max, fallback) {
	if (value === null || !Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, value));
}
function round1(value) {
	return Math.round(value * 10) / 10;
}
function mapEdition(editionId, productName, caption) {
	const text = `${editionId} ${productName} ${caption}`.toLowerCase();
	if (text.includes("iot")) return "iot";
	if (text.includes("enterprise")) return "enterprise";
	if (text.includes("education")) return "education";
	if (text.includes("professional") || /\bpro\b/.test(text)) return "pro";
	if (text.includes("home") || text.includes("core")) return "home";
	return "unknown";
}
function mapArchitecture(raw) {
	const value = raw.toLowerCase();
	if (value.includes("arm64") || value === "arm64") return "arm64";
	if (value.includes("64") || value === "amd64" || value === "x64") return "x64";
	if (value.includes("86") || value === "x86") return "x86";
	return process.arch === "arm64" ? "arm64" : process.arch === "x64" ? "x64" : "x86";
}
function inferBuildFromNode() {
	const parts = (0, node_os.release)().split(".");
	const build = Number(parts[2]);
	return Number.isFinite(build) && build > 0 ? Math.trunc(build) : 10240;
}
function mapRamType(smbiosType) {
	switch (smbiosType) {
		case 24: return "ddr3";
		case 26: return "ddr4";
		case 34: return "ddr5";
		case 30: return "lpddr4";
		case 35: return "lpddr5";
		default: return "unknown";
	}
}
function gpuVendor(name, manufacturer) {
	const text = `${name} ${manufacturer}`.toLowerCase();
	if (text.includes("nvidia")) return "nvidia";
	if (text.includes("advanced micro devices") || text.includes("amd") || text.includes("ati")) return "amd";
	if (text.includes("intel")) return "intel";
	if (text.trim() === "") return "unknown";
	return "other";
}
function isDedicatedGpu(vendor, name) {
	const normalized = name.toLowerCase().replace(/\(tm\)/g, "").replace(/\(r\)/g, "");
	if (vendor === "nvidia") return true;
	if (vendor === "intel") return /\barc\b.*\b[ab]\d{3}\b/.test(normalized);
	if (vendor === "amd") return !(/radeon\s+(vega\s+)?graphics/.test(normalized) || /\bradeon\s+\d{3}[mg]\b/.test(normalized) || /\bvega\s+\d+\b/.test(normalized) || /\b(renoir|cezanne|rembrandt|phoenix|apu)\b/.test(normalized));
	return false;
}
function normalizeGpu(raw, warnings) {
	const record = readRecord(raw);
	if (!record) return null;
	const name = readString(record.name, 200);
	if (!name) return null;
	const vendor = gpuVendor(name, readString(record.vendor, 120));
	const vramBytes = readNumber(record.vram);
	const reportedVramMb = vramBytes !== null && vramBytes > 0 ? clampInt(Math.round(vramBytes / 1048576), 1, 1e6, 1) : void 0;
	/**
	* AdapterRAM é 32-bit no WMI: 4095 MB significa "pelo menos ~4 GB", não a
	* VRAM real. Nesse caso omitimos o número e avisamos em vez de mentir.
	*/
	const vramMb = reportedVramMb !== void 0 && reportedVramMb < 4095 ? reportedVramMb : void 0;
	if (reportedVramMb !== void 0 && reportedVramMb >= 4095) warnings.push(warning$1("gpu-vram-capped", "hardware.warning.gpuVramCapped", { reportedMb: reportedVramMb }));
	const driverVersion = readString(record.driverVersion, 64);
	const driverDate = readString(record.driverDate, 40);
	return {
		name,
		vendor,
		dedicated: isDedicatedGpu(vendor, name),
		...vramMb ? { vramMb } : {},
		...driverVersion ? { driverVersion } : {},
		...driverDate ? { driverDate } : {}
	};
}
function normalizeCpu(raw, warnings) {
	const record = readRecord(raw) ?? {};
	const fallbackThreads = Math.max(1, (0, node_os.cpus)().length || Number(process.env["NUMBER_OF_PROCESSORS"]) || 1);
	const name = readString(record.name, 200) || "Processador não identificado";
	const manufacturer = readString(record.manufacturer, 100) || "Não identificado";
	const cores = clampInt(readNumber(record.cores), 1, 256, Math.max(1, Math.ceil(fallbackThreads / 2)));
	const threads = clampInt(readNumber(record.threads), 1, 512, fallbackThreads);
	const maxClock = readNumber(record.maxClock);
	const maxClockMhz = maxClock !== null && maxClock >= 100 && maxClock <= 1e4 ? Math.trunc(maxClock) : void 0;
	if (name === "Processador não identificado") warnings.push(warning$1("cpu-fallback", "hardware.warning.processorFallback"));
	return {
		name,
		manufacturer,
		physicalCores: Math.min(cores, threads),
		logicalThreads: Math.max(threads, cores),
		...maxClockMhz ? { maxClockMhz } : {}
	};
}
function normalizeMemory(raw, visibleKb, warnings) {
	const record = readRecord(raw) ?? {};
	const modules = readArray(record.modules).slice(0, 16).map((entry) => readRecord(entry)).filter((entry) => entry !== null).map((entry) => {
		const capacityMb = clampInt(readNumber(entry.capacityMb), 1, 1e6, 0);
		const speed = readNumber(entry.speed);
		const manufacturer = readString(entry.manufacturer, 100);
		return {
			capacityMb,
			...speed !== null && speed >= 100 && speed <= 2e4 ? { speedMhz: Math.trunc(speed) } : {},
			...manufacturer && manufacturer.toLowerCase() !== "unknown" ? { manufacturer } : {},
			smbiosType: readNumber(entry.type)
		};
	}).filter((entry) => entry.capacityMb > 0);
	const moduleTotal = modules.reduce((total, entry) => total + entry.capacityMb, 0);
	const totalBytes = readNumber(record.totalBytes);
	const totalMb = clampInt(totalBytes !== null && totalBytes > 0 ? Math.round(totalBytes / 1048576) : visibleKb !== null && visibleKb > 0 ? Math.round(visibleKb / 1024) : moduleTotal, 1, 8e6, 1024);
	if (totalMb === 1024 && moduleTotal === 0) warnings.push(warning$1("memory-fallback", "hardware.warning.memoryFallback"));
	const firstType = modules.find((entry) => typeof entry.smbiosType === "number")?.smbiosType ?? 0;
	const speeds = modules.map((entry) => entry.speedMhz).filter((speed) => speed !== void 0);
	const speedMhz = speeds.length > 0 ? Math.min(2e4, Math.max(...speeds)) : void 0;
	return {
		totalMb,
		type: mapRamType(firstType),
		...speedMhz ? { speedMhz } : {},
		modules: modules.map(({ smbiosType: _ignored, ...entry }) => entry)
	};
}
function normalizeOs(raw, warnings) {
	const record = readRecord(raw) ?? {};
	const rawBuild = readNumber(record.build);
	const build = rawBuild !== null && rawBuild >= 10240 ? clampInt(rawBuild, 10240, 99999, inferBuildFromNode()) : clampInt(inferBuildFromNode(), 10240, 99999, 10240);
	if (rawBuild === null || rawBuild < 10240) warnings.push(warning$1("build-fallback", "hardware.warning.buildFallback"));
	const displayVersion = readString(record.displayVersion, 40);
	const locale = readString(record.locale, 20);
	const ubr = readNumber(record.ubr);
	return {
		version: build >= 22e3 ? "11" : "10",
		build,
		...ubr !== null && ubr > 0 ? { ubr: clampInt(ubr, 0, 99999999, 0) } : {},
		edition: mapEdition(readString(record.editionId, 80), readString(record.productName, 160), readString(record.caption, 200)),
		architecture: mapArchitecture(readString(record.arch, 40)),
		...displayVersion ? { displayVersion } : {},
		.../^[a-z]{2,3}-[A-Z]{2}$/.test(locale) ? { locale } : {}
	};
}
function normalizeMotherboard(raw) {
	const record = readRecord(raw) ?? {};
	const bios = readString(record.bios, 80);
	return {
		manufacturer: readString(record.manufacturer, 120),
		product: readString(record.product, 160),
		...bios ? { biosVersion: bios } : {}
	};
}
function normalizeDiskKind(raw, bus, media) {
	const explicit = raw.toLowerCase();
	if (VALID_DISK_KINDS.has(explicit)) return explicit;
	if (bus.toLowerCase().includes("nvme")) return "nvme";
	if (media.toLowerCase() === "ssd") return "ssd";
	if (media.toLowerCase() === "hdd") return "hdd";
	return "unknown";
}
function normalizeSystemDisk(storageRaw, fallbackRaw, warnings) {
	const storage = readRecord(storageRaw) ?? {};
	const system = readRecord(storage.system) ?? {};
	const fallback = readRecord(fallbackRaw) ?? {};
	const fallbackMountRaw = readString(fallback.mount, 20) || process.env["SystemDrive"] || "C:";
	const fallbackMount = /^[A-Za-z]:$/.test(fallbackMountRaw) ? fallbackMountRaw : "C:";
	const mountRaw = readString(system.mount, 20) || fallbackMount;
	const mount = /^[A-Za-z]:$/.test(mountRaw) ? mountRaw : fallbackMount;
	const kind = normalizeDiskKind(readString(system.kind, 20), readString(system.bus, 40), readString(system.media, 40));
	const sizeGb = round1(clampNumber(readNumber(system.sizeGb) ?? readNumber(fallback.sizeGb), 1, 1e5, 1));
	const model = readString(system.model, 200);
	const fallbackFreeGb = round1(clampNumber(readNumber(fallback.freeGb), 0, sizeGb, 0));
	if (kind === "unknown") warnings.push(warning$1("disk-kind-unknown", "hardware.warning.diskKindUnknown"));
	if (readNumber(system.sizeGb) === null) warnings.push(warning$1("disk-fallback", "hardware.warning.diskFallback"));
	const mappedVolumes = readArray(storage.volumes).slice(0, 32).map((entry) => readRecord(entry)).filter((entry) => entry !== null).map((entry) => {
		const volumeMount = readString(entry.mount, 4);
		if (!/^[A-Za-z]:$/.test(volumeMount)) return null;
		const totalGb = round1(clampNumber(readNumber(entry.totalGb), 0, 1e5, 0));
		return {
			mount: volumeMount,
			totalGb,
			freeGb: round1(clampNumber(readNumber(entry.freeGb), 0, Math.max(totalGb, 0), 0)),
			kind: normalizeDiskKind(readString(entry.kind, 20), "", "")
		};
	}).filter((entry) => entry !== null);
	const volumes = mappedVolumes.length > 0 ? mappedVolumes : [{
		mount,
		totalGb: sizeGb,
		freeGb: Math.min(fallbackFreeGb, sizeGb),
		kind
	}];
	return {
		systemDisk: {
			kind,
			...model ? { model } : {},
			sizeGb,
			volumeMount: mount
		},
		volumes
	};
}
function normalizeMonitors(raw, gpuRaw, warnings) {
	const screens = readArray((readRecord(raw) ?? {}).screens).slice(0, 8).map((entry) => readRecord(entry)).filter((entry) => entry !== null).map((entry) => ({
		widthPx: clampInt(readNumber(entry.width), 1, 1e5, 1920),
		heightPx: clampInt(readNumber(entry.height), 1, 1e5, 1080),
		refreshHz: clampNumber(readNumber(entry.refresh), 1, 1e3, 60),
		primary: readBooleanish(entry.primary) === true
	}));
	if (screens.length > 0) return screens;
	warnings.push(warning$1("monitor-fallback", "hardware.warning.monitorFallback"));
	const gpu = readArray(gpuRaw).map((entry) => readRecord(entry)).find((entry) => entry !== null);
	return [{
		widthPx: clampInt(readNumber(gpu?.width), 1, 1e5, 1920),
		heightPx: clampInt(readNumber(gpu?.height), 1, 1e5, 1080),
		refreshHz: clampNumber(readNumber(gpu?.refresh), 1, 1e3, 60),
		primary: true
	}];
}
function normalizeDeviceType(systemPayload, batteryPresent) {
	const batteryOk = readBooleanish((readRecord(systemPayload.battery) ?? {}).ok) === true;
	const systemType = readNumber(systemPayload.systemType);
	const chassisTypes = readArray(systemPayload.chassisTypes).map((entry) => readNumber(entry)).filter((entry) => entry !== null);
	if (systemType === 2) return "laptop";
	if (systemType !== null && [
		1,
		3,
		4,
		5,
		6,
		7,
		8
	].includes(systemType)) return "desktop";
	if (batteryOk) return batteryPresent ? "laptop" : "desktop";
	return chassisTypes.some((type) => PORTABLE_CHASSIS_TYPES.has(type)) ? "laptop" : "desktop";
}
function determinePowerSource(batteryRaw, batteryPresent) {
	const record = readRecord(batteryRaw) ?? {};
	if (!(readBooleanish(record.ok) === true)) return null;
	if (!batteryPresent) return true;
	const statuses = readArray(record.statuses).map((entry) => readNumber(entry)).filter((entry) => entry !== null);
	if (statuses.some((status) => AC_BATTERY_STATES.has(status))) return true;
	if (statuses.some((status) => BATTERY_STATES.has(status))) return false;
	return null;
}
var WindowsHardwareDetector = class {
	executor;
	clock;
	constructor(options) {
		this.executor = options.executor;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async detect() {
		const [systemResult, storageResult, displaysResult] = await Promise.all([
			this.runScript(HARDWARE_SYSTEM_SCRIPT, "hardware.detect.system"),
			this.runScript(HARDWARE_STORAGE_SCRIPT, "hardware.detect.storage"),
			this.runScript(HARDWARE_DISPLAYS_SCRIPT, "hardware.detect.displays")
		]);
		if (!systemResult || systemResult.exitCode !== 0) throw hardwareError();
		const systemPayload = parseJsonObject(systemResult.stdout);
		if (!systemPayload) throw hardwareError();
		const storagePayload = storageResult && storageResult.exitCode === 0 ? parseJsonObject(storageResult.stdout) : null;
		const displaysPayload = displaysResult && displaysResult.exitCode === 0 ? parseJsonObject(displaysResult.stdout) : null;
		const warnings = [];
		const cpu = normalizeCpu(systemPayload.cpu, warnings);
		const os = normalizeOs(systemPayload.os, warnings);
		const motherboard = normalizeMotherboard(systemPayload.motherboard);
		const visibleKb = readNumber(readRecord(systemPayload.memory)?.visibleKb);
		const memory = normalizeMemory(systemPayload.memory, visibleKb, warnings);
		const gpuPayloads = readArray(systemPayload.gpus);
		const gpus = gpuPayloads.map((gpu) => normalizeGpu(gpu, warnings)).filter((gpu) => gpu !== null).slice(0, 4);
		if (gpus.length === 0) {
			warnings.push(warning$1("gpu-fallback", "hardware.warning.gpuFallback"));
			gpus.push({
				name: "Adaptador de vídeo não identificado",
				vendor: "unknown",
				dedicated: false
			});
		} else if (gpus.some((gpu) => /basic display/i.test(gpu.name))) warnings.push(warning$1("gpu-basic-driver", "hardware.warning.gpuBasicDriver"));
		const batteryRaw = readRecord(systemPayload.battery);
		const batteryOk = readBooleanish(batteryRaw?.ok) === true;
		const batteryPresent = clampInt(readNumber(batteryRaw?.count), 0, 16, 0) > 0;
		if (!batteryOk) warnings.push(warning$1("battery-unavailable", "hardware.warning.batteryUnavailable"));
		const deviceType = normalizeDeviceType(systemPayload, batteryPresent);
		const network = readRecord(systemPayload.network);
		const monitors = normalizeMonitors(displaysPayload ?? {}, gpuPayloads, warnings);
		const { systemDisk, volumes } = normalizeSystemDisk(storagePayload, systemPayload.systemDrive, warnings);
		const secureBootEnabled = readBooleanish(systemPayload.secureBoot);
		if (secureBootEnabled === null) warnings.push(warning$1("secure-boot-unknown", "hardware.warning.secureBootUnknown"));
		const hagsRaw = readNumber(systemPayload.hags);
		const capabilities = {
			hagsSupported: hagsRaw === 1 || hagsRaw === 2 ? true : hagsRaw === 0 ? false : null,
			batteryPresent,
			onAcPower: determinePowerSource(systemPayload.battery, batteryPresent),
			ethernetAdapters: clampInt(readNumber(network?.ethernet), 0, 64, 0),
			wifiAdapters: clampInt(readNumber(network?.wifi), 0, 64, 0),
			multipleMonitors: monitors.length > 1,
			secureBootEnabled
		};
		return HardwareProfileSchema.parse({
			schemaVersion: 1,
			cpu,
			gpus,
			memory,
			motherboard,
			systemDisk,
			volumes,
			monitors,
			deviceType,
			os,
			capabilities,
			sources: ["powershell", "cim"],
			warnings: warnings.slice(0, 20),
			capturedAt: this.clock.now().toISOString()
		});
	}
	async runScript(script, purpose) {
		try {
			return await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					script
				],
				purpose,
				requiresElevation: false,
				timeoutMs: 6e4,
				sensitiveOutput: true,
				env: {}
			});
		} catch {
			return null;
		}
	}
};
// src/main/hardware/hardwareService.ts
var DEFAULT_MAX_AGE_MS = 6e5;
/**
* Detecta hardware no máximo uma vez por vez, reutiliza o cache recente e só
* devolve perfil antigo quando uma nova detecção falha. Nunca inventa dados.
*/
var CachedHardwareService = class {
	detector;
	cache;
	clock;
	logger;
	maxAgeMs;
	inFlight = null;
	constructor(options) {
		if (options.maxAgeMs !== void 0 && (!Number.isFinite(options.maxAgeMs) || options.maxAgeMs <= 0)) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.hardware.invalidCacheAge",
			retryable: false
		}));
		this.detector = options.detector;
		this.cache = options.cache;
		this.clock = options.clock;
		this.logger = options.logger;
		this.maxAgeMs = options.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
	}
	detect(force = false) {
		if (this.inFlight) return this.inFlight;
		const task = this.detectInternal(force);
		this.inFlight = task;
		const clear = () => {
			if (this.inFlight === task) this.inFlight = null;
		};
		task.then(clear, clear);
		return task;
	}
	async getCached() {
		try {
			return await this.cache.read();
		} catch {
			this.logger?.warn("hardware.cache_read_failed");
			return null;
		}
	}
	async detectInternal(force) {
		let cached = null;
		try {
			cached = await this.cache.read();
		} catch {
			this.logger?.warn("hardware.cache_read_failed");
		}
		if (!force && cached && this.isFresh(cached)) return cached;
		try {
			const profile = await this.detector.detect();
			try {
				await this.cache.write(profile);
			} catch {
				this.logger?.warn("hardware.cache_write_failed");
			}
			this.logger?.info("hardware.detected", {
				gpuCount: profile.gpus.length,
				monitorCount: profile.monitors.length,
				warningCount: profile.warnings.length
			});
			return profile;
		} catch (cause) {
			if (cached && !force) {
				this.logger?.warn("hardware.detect_failed_cached");
				return cached;
			}
			this.logger?.warn("hardware.detect_failed");
			throw new AppErrorException(toAppError(cause, "errors.hardware.detectFailed"));
		}
	}
	isFresh(profile) {
		const capturedAt = new Date(profile.capturedAt).getTime();
		if (!Number.isFinite(capturedAt)) return false;
		const age = this.clock.now().getTime() - capturedAt;
		return age >= 0 && age <= this.maxAgeMs;
	}
};
// src/main/hardware/compatibility.ts
function issue(code, messageKey, params) {
	return {
		code,
		messageKey,
		params
	};
}
function hasCompatibilityConstraints(definition) {
	const compatibility = definition.compatibility;
	return compatibility.windowsVersions.length > 0 || compatibility.minBuild !== void 0 || compatibility.maxBuild !== void 0 || compatibility.editions.length > 0 || compatibility.deviceTypes.length > 0 || compatibility.diskTypes.length > 0 || compatibility.gpuVendors.length > 0 || compatibility.requirements.length > 0;
}
function requirementSatisfied(requirement, hardware) {
	switch (requirement) {
		case "hags": return hardware.capabilities.hagsSupported === true;
		case "battery-present": return hardware.capabilities.batteryPresent;
		case "ac-power": return hardware.capabilities.onAcPower === true;
		case "wifi-adapter": return hardware.capabilities.wifiAdapters > 0;
		case "ethernet-adapter": return hardware.capabilities.ethernetAdapters > 0;
		case "dedicated-gpu": return hardware.gpus.some((gpu) => gpu.dedicated);
		case "integrated-gpu": return hardware.gpus.some((gpu) => !gpu.dedicated);
		case "multiple-gpus": return hardware.gpus.length >= 2;
		default: return requirement;
	}
}
/**
* Avalia o tweak contra o perfil real. Tweaks sem nenhuma restrição não
* disparam detecção de hardware. Se a detecção falhar, um tweak restrito é
* recusado em vez de ser liberado no escuro.
*/
var HardwareCompatibilityEvaluator = class {
	hardware;
	constructor(options) {
		this.hardware = options.hardware;
	}
	async evaluate(definition) {
		const compatibility = definition.compatibility;
		if (!hasCompatibilityConstraints(definition)) return {
			supported: true,
			issues: []
		};
		let hardware;
		try {
			hardware = await this.hardware.detect(false);
		} catch {
			return {
				supported: false,
				issues: [issue("state-unknown", "tweaks.compatibility.hardwareUnavailable", {})]
			};
		}
		const issues = [];
		if (compatibility.windowsVersions.length > 0 && !compatibility.windowsVersions.includes(hardware.os.version)) issues.push(issue("windows-version", "tweaks.compatibility.windowsVersion", {
			required: compatibility.windowsVersions.join(", "),
			actual: hardware.os.version
		}));
		if (compatibility.minBuild !== void 0 && hardware.os.build < compatibility.minBuild) issues.push(issue("build", "tweaks.compatibility.build", {
			required: `>= ${compatibility.minBuild}`,
			actual: hardware.os.build
		}));
		if (compatibility.maxBuild !== void 0 && hardware.os.build > compatibility.maxBuild) issues.push(issue("build", "tweaks.compatibility.build", {
			required: `<= ${compatibility.maxBuild}`,
			actual: hardware.os.build
		}));
		if (compatibility.editions.length > 0 && !compatibility.editions.includes(hardware.os.edition)) issues.push(issue("edition", "tweaks.compatibility.edition", {
			required: compatibility.editions.join(", "),
			actual: hardware.os.edition
		}));
		if (compatibility.deviceTypes.length > 0 && !compatibility.deviceTypes.includes(hardware.deviceType)) issues.push(issue("device-type", "tweaks.compatibility.deviceType", {
			required: compatibility.deviceTypes.join(", "),
			actual: hardware.deviceType
		}));
		if (compatibility.diskTypes.length > 0 && !compatibility.diskTypes.includes(hardware.systemDisk.kind)) issues.push(issue("disk-type", "tweaks.compatibility.diskType", {
			required: compatibility.diskTypes.join(", "),
			actual: hardware.systemDisk.kind
		}));
		if (compatibility.gpuVendors.length > 0 && !hardware.gpus.some((gpu) => compatibility.gpuVendors.includes(gpu.vendor))) issues.push(issue("gpu-vendor", "tweaks.compatibility.gpuVendor", {
			required: compatibility.gpuVendors.join(", "),
			actual: hardware.gpus.map((gpu) => gpu.vendor).join(", ")
		}));
		for (const requirement of compatibility.requirements) if (!requirementSatisfied(requirement, hardware)) issues.push(issue("requirement", "tweaks.compatibility.requirementMissing", { requirement }));
		return {
			supported: issues.length === 0,
			issues
		};
	}
};
// src/main/hardware/index.ts
function createHardwareService(options) {
	const clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	return new CachedHardwareService({
		detector: new WindowsHardwareDetector({
			executor: options.executor,
			clock
		}),
		cache: new FileHardwareCache(node_path.default.join(options.userDataPath, "hardware")),
		clock,
		...options.logger ? { logger: options.logger } : {},
		...options.maxAgeMs !== void 0 ? { maxAgeMs: options.maxAgeMs } : {}
	});
}
// src/main/health/healthParsers.ts
var BUGCHECK_NAMES = {
	"0X0000000A": "IRQL_NOT_LESS_OR_EQUAL",
	"0X0000001A": "MEMORY_MANAGEMENT",
	"0X0000001E": "KMODE_EXCEPTION_NOT_HANDLED",
	"0X0000003B": "SYSTEM_SERVICE_EXCEPTION",
	"0X00000050": "PAGE_FAULT_IN_NONPAGED_AREA",
	"0X0000007E": "SYSTEM_THREAD_EXCEPTION_NOT_HANDLED",
	"0X0000009F": "DRIVER_POWER_STATE_FAILURE",
	"0X000000D1": "DRIVER_IRQL_NOT_LESS_OR_EQUAL",
	"0X000000EF": "CRITICAL_PROCESS_DIED",
	"0X00000101": "CLOCK_WATCHDOG_TIMEOUT",
	"0X00000124": "WHEA_UNCORRECTABLE_ERROR",
	"0X00000133": "DPC_WATCHDOG_VIOLATION",
	"0X00000139": "KERNEL_SECURITY_CHECK_FAILURE",
	"0X00000154": "UNEXPECTED_STORE_EXCEPTION",
	"0X000001D1": "DRIVER_IRQL_NOT_LESS_OR_EQUAL"
};
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
function round(value, decimals = 1) {
	const factor = 10 ** decimals;
	return Math.round(value * factor) / factor;
}
function parseSmartDiskHealth(raw) {
	const disks = [];
	for (const record of asRecordArray(raw).slice(0, 16)) {
		const diskName = textValue(record["name"], 200);
		if (!diskName) continue;
		const media = (textValue(record["media"], 40) ?? "").toLowerCase();
		const kind = (textValue(record["bus"], 40) ?? "").toLowerCase().includes("nvme") ? "nvme" : media.includes("ssd") ? "ssd" : media.includes("hdd") || media.includes("fixed hard disk") ? "hdd" : "unknown";
		const wear = finiteNumber(record["wear"]);
		const healthPercent = wear === null ? null : clamp(round(100 - clamp(wear, 0, 100), 0), 0, 100);
		const poweredOnHours = finiteNumber(record["hours"]);
		const temperature = finiteNumber(record["temp"]);
		const healthStatus = (textValue(record["health"], 40) ?? "").toLowerCase();
		const operational = (textValue(record["operational"], 120) ?? "").toLowerCase();
		let status = "unknown";
		if (healthStatus === "healthy") status = "healthy";
		else if (healthStatus === "warning") status = "warning";
		else if (healthStatus === "unhealthy") status = "critical";
		if (healthPercent !== null) {
			if (healthPercent <= 10) status = "critical";
			else if (healthPercent < 30 && status !== "critical") status = "warning";
		}
		if (operational && !operational.includes("ok") && status === "unknown") status = "warning";
		disks.push({
			diskName,
			kind,
			healthPercent,
			poweredOnHours: poweredOnHours !== null && poweredOnHours >= 0 ? Math.round(poweredOnHours) : null,
			reallocatedSectors: null,
			temperatureC: temperature !== null && temperature >= -20 && temperature <= 150 && temperature !== 0 ? round(temperature, 1) : null,
			status
		});
	}
	return disks;
}
function parseAcpiTemperatures(raw) {
	const readings = [];
	for (const record of asRecordArray(raw).slice(0, 32)) {
		const deciKelvin = finiteNumber(record["temperature"]);
		if (deciKelvin === null) continue;
		const celsius = round(deciKelvin / 10 - 273.15, 1);
		if (celsius < -20 || celsius > 150) continue;
		const label = textValue(record["name"], 120) ?? `Zona térmica ${readings.length + 1}`;
		readings.push({
			label,
			kind: "other",
			celsius,
			source: "acpi"
		});
	}
	return readings;
}
function parseBatteryHealth(raw) {
	const record = asRecordArray(raw)[0];
	if (!record) return null;
	const presentValue = record["present"];
	if (!(presentValue === true || presentValue === 1 || presentValue === "true" || finiteNumber(presentValue) === 1)) return {
		present: false,
		designCapacityMwh: null,
		fullChargeCapacityMwh: null,
		cycleCount: null,
		healthPercent: null,
		status: "unknown"
	};
	const design = finiteNumber(record["design"]);
	const full = finiteNumber(record["full"]);
	const cycles = finiteNumber(record["cycles"]);
	const healthPercent = design !== null && full !== null && design > 0 ? clamp(round(full / design * 100, 1), 0, 100) : null;
	return {
		present: true,
		designCapacityMwh: design !== null ? Math.max(0, Math.round(design)) : null,
		fullChargeCapacityMwh: full !== null ? Math.max(0, Math.round(full)) : null,
		cycleCount: cycles !== null ? Math.max(0, Math.round(cycles)) : null,
		healthPercent,
		status: healthPercent === null ? "unknown" : healthPercent >= 80 ? "good" : healthPercent >= 60 ? "fair" : "poor"
	};
}
function parseSystemUsage(raw, fallbackRamMb) {
	const record = asRecordArray(raw)[0] ?? {};
	const totalKb = finiteNumber(record["totalKb"]);
	const freeKb = finiteNumber(record["freeKb"]);
	const diskFree = finiteNumber(record["diskFree"]);
	const ramTotalMb = totalKb !== null && totalKb > 0 ? totalKb / 1024 : Math.max(1, fallbackRamMb);
	const ramUsedMb = totalKb !== null && freeKb !== null && totalKb > 0 ? Math.max(0, (totalKb - freeKb) / 1024) : 0;
	return {
		cpuPercent: clamp(round(finiteNumber(record["cpu"]) ?? 0, 1), 0, 100),
		ramUsedMb: Math.min(round(ramUsedMb, 0), round(ramTotalMb, 0)),
		ramTotalMb: round(ramTotalMb, 0),
		systemDiskFreeGb: diskFree !== null && diskFree >= 0 ? round(diskFree / 1024 ** 3, 1) : null
	};
}
function parseUptimeSeconds(raw) {
	const record = asRecordArray(raw)[0];
	if (!record) return 0;
	const lastBoot = Date.parse(textValue(record["lastBoot"], 64) ?? "");
	const now = Date.parse(textValue(record["now"], 64) ?? "");
	if (!Number.isFinite(lastBoot) || !Number.isFinite(now) || now < lastBoot) return 0;
	return Math.max(0, Math.round((now - lastBoot) / 1e3));
}
function parseBootHistory(raw) {
	const records = [];
	for (const entry of asRecordArray(raw).slice(0, 30)) {
		const time = textValue(entry["time"], 64);
		const bootMs = finiteNumber(entry["bootMs"]);
		if (!time || bootMs === null) continue;
		const timestamp = Date.parse(time);
		if (!Number.isFinite(timestamp)) continue;
		const seconds = clamp(bootMs / 1e3, 0, 3600);
		if (seconds <= 0) continue;
		records.push({
			recordedAt: new Date(timestamp).toISOString(),
			bootTimeSeconds: round(seconds, 1),
			source: "event-log"
		});
	}
	return records.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}
function causeKeysForBugCheck(code) {
	if (!code) return ["health.bluescreen.cause.unknown"];
	const normalized = code.toUpperCase();
	const name = BUGCHECK_NAMES[normalized] ?? "";
	if (name.includes("WHEA") || normalized === "0X00000124") return ["health.bluescreen.cause.hardware", "health.bluescreen.cause.thermal"];
	if (name.includes("POWER")) return ["health.bluescreen.cause.power", "health.bluescreen.cause.driver"];
	if (name.includes("MEMORY") || name.includes("PAGE_FAULT")) return ["health.bluescreen.cause.memory", "health.bluescreen.cause.driver"];
	if (name.includes("DRIVER") || name.includes("DPC") || name.includes("CLOCK")) return ["health.bluescreen.cause.driver", "health.bluescreen.cause.hardware"];
	if (name.includes("STORE") || name.includes("FILE_SYSTEM")) return ["health.bluescreen.cause.storage", "health.bluescreen.cause.driver"];
	return ["health.bluescreen.cause.driver"];
}
function parseBluescreenEvents(raw) {
	const events = [];
	for (const entry of asRecordArray(raw).slice(0, 20)) {
		const timestampRaw = textValue(entry["time"], 64);
		const message = textValue(entry["message"], 4e3) ?? "";
		if (!timestampRaw) continue;
		const timestamp = Date.parse(timestampRaw);
		if (!Number.isFinite(timestamp)) continue;
		const codeMatch = message.match(/0x[0-9A-Fa-f]{1,16}/);
		const code = codeMatch ? codeMatch[0].toUpperCase() : null;
		const dumpName = textValue(entry["dump"], 260);
		events.push({
			timestamp: new Date(timestamp).toISOString(),
			bugCheckCode: code,
			bugCheckName: code ? BUGCHECK_NAMES[code] ?? null : null,
			likelyCauseKeys: causeKeysForBugCheck(code),
			dumpFileName: dumpName,
			source: "event-log"
		});
	}
	return events.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}
function addMinidumpEvents(events, dumps) {
	const result = [...events];
	for (const dump of dumps.slice(0, 20)) {
		const fileName = stripControlCharacters(dump.fileName).slice(0, 260);
		if (!fileName.toLowerCase().endsWith(".dmp")) continue;
		const timestamp = dump.modifiedAt.toISOString();
		if (result.some((event) => Math.abs(Date.parse(event.timestamp) - dump.modifiedAt.getTime()) < 18e5)) continue;
		result.push({
			timestamp,
			bugCheckCode: null,
			bugCheckName: null,
			likelyCauseKeys: ["health.bluescreen.cause.unknown"],
			dumpFileName: fileName,
			source: "minidump"
		});
	}
	return result.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 30);
}
// src/main/health/healthService.ts
var SMART_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"Get-PhysicalDisk -ErrorAction SilentlyContinue | ForEach-Object { $disk=$_; $rel=$disk | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue; [pscustomobject]@{ name=$disk.FriendlyName; media=\"$($disk.MediaType)\"; bus=\"$($disk.BusType)\"; health=\"$($disk.HealthStatus)\"; operational=(@($disk.OperationalStatus) -join \",\"); wear=$(if($rel){$rel.Wear}else{$null}); hours=$(if($rel){$rel.PowerOnHours}else{$null}); temp=$(if($rel){$rel.Temperature}else{$null}) } } | ConvertTo-Json -Compress -Depth 3"
];
var TEMPERATURE_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { Get-CimInstance -Namespace 'root/wmi' -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction Stop | Select-Object InstanceName,CurrentTemperature | ConvertTo-Json -Compress -Depth 3 } catch { '[]' }"
];
var BATTERY_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { $battery=Get-CimInstance Win32_Battery -ErrorAction Stop | Select-Object -First 1; if(-not $battery){ [pscustomobject]@{present=$false} | ConvertTo-Json -Compress } else { $full=Get-CimInstance -Namespace 'root/wmi' -ClassName BatteryFullChargedCapacity -ErrorAction SilentlyContinue | Select-Object -First 1; $static=Get-CimInstance -Namespace 'root/wmi' -ClassName BatteryStaticData -ErrorAction SilentlyContinue | Select-Object -First 1; [pscustomobject]@{present=$true; design=$(if($static){$static.DesignedCapacity}else{$null}); full=$(if($full){$full.FullChargedCapacity}else{$null}); cycles=$(if($static -and $static.PSObject.Properties['CycleCount']){$static.CycleCount}else{$null})} | ConvertTo-Json -Compress } } catch { [pscustomobject]@{present=$false} | ConvertTo-Json -Compress }"
];
var USAGE_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$os=Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue",
	"$cpu=(Get-CimInstance Win32_Processor -ErrorAction SilentlyContinue | Measure-Object -Property LoadPercentage -Average).Average",
	"$disk=Get-CimInstance Win32_LogicalDisk -Filter \"DeviceID='$env:PF_MOUNT'\" -ErrorAction SilentlyContinue",
	"[pscustomobject]@{cpu=$cpu; totalKb=$os.TotalVisibleMemorySize; freeKb=$os.FreePhysicalMemory; diskFree=$disk.FreeSpace; lastBoot=$(if($os){$os.LastBootUpTime.ToString(\"o\")}else{$null}); now=(Get-Date).ToString(\"o\")} | ConvertTo-Json -Compress"
];
var BOOT_HISTORY_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Diagnostics-Performance/Operational'; Id=100} -MaxEvents 30 -ErrorAction Stop | ForEach-Object { [pscustomobject]@{time=$_.TimeCreated.ToString('o'); bootMs=$_.Properties[0].Value} } | ConvertTo-Json -Compress -Depth 3 } catch { '[]' }"
];
var BLUESCREEN_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"try { Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001; ProviderName='Microsoft-Windows-WER-SystemErrorReporting'} -MaxEvents 20 -ErrorAction Stop | ForEach-Object { [pscustomobject]@{time=$_.TimeCreated.ToString('o'); message=$_.Message} } | ConvertTo-Json -Compress -Depth 3 } catch { '[]' }"
];
var MINIDUMP_DIRECTORY = "C:\\Windows\\Minidump";
function safeMount(mount) {
	return mount && /^[A-Za-z]:$/.test(mount) ? mount : "C:";
}
function buildAlerts(overview) {
	const alerts = [];
	overview.disks.forEach((disk, index) => {
		if (disk.status === "critical") alerts.push({
			id: `health-disk-${index + 1}`,
			severity: "critical",
			code: "disk-health-critical",
			messageKey: "health.alert.diskCritical",
			params: {
				disk: disk.diskName,
				health: disk.healthPercent ?? 0
			},
			action: "open-smart"
		});
		else if (disk.status === "warning") alerts.push({
			id: `health-disk-${index + 1}`,
			severity: "warning",
			code: "disk-health-warning",
			messageKey: "health.alert.diskWarning",
			params: {
				disk: disk.diskName,
				health: disk.healthPercent ?? 0
			},
			action: "open-smart"
		});
	});
	if (overview.usage.systemDiskFreeGb !== null) {
		if (overview.usage.systemDiskFreeGb < 5) alerts.push({
			id: "health-disk-free",
			severity: "critical",
			code: "disk-free-critical",
			messageKey: "health.alert.diskFreeCritical",
			params: { freeGb: overview.usage.systemDiskFreeGb },
			action: "open-cleanup"
		});
		else if (overview.usage.systemDiskFreeGb < 10) alerts.push({
			id: "health-disk-free",
			severity: "warning",
			code: "disk-free-warning",
			messageKey: "health.alert.diskFreeWarning",
			params: { freeGb: overview.usage.systemDiskFreeGb },
			action: "open-cleanup"
		});
	}
	const ramPercent = overview.usage.ramTotalMb > 0 ? overview.usage.ramUsedMb / overview.usage.ramTotalMb * 100 : 0;
	if (ramPercent >= 92) alerts.push({
		id: "health-ram-pressure",
		severity: "warning",
		code: "ram-pressure",
		messageKey: "health.alert.ramPressure",
		params: { percent: Math.round(ramPercent) },
		action: "open-health"
	});
	if (overview.battery && overview.battery.healthPercent !== null) {
		if (overview.battery.healthPercent < 40) alerts.push({
			id: "health-battery-poor",
			severity: "warning",
			code: "battery-health-poor",
			messageKey: "health.alert.batteryPoor",
			params: { percent: overview.battery.healthPercent },
			action: "open-battery"
		});
		else if (overview.battery.healthPercent < 60) alerts.push({
			id: "health-battery-fair",
			severity: "info",
			code: "battery-health-fair",
			messageKey: "health.alert.batteryFair",
			params: { percent: overview.battery.healthPercent },
			action: "open-battery"
		});
	}
	if (overview.bootTimeSeconds !== null && overview.bootTimeSeconds > 120) alerts.push({
		id: "health-boot-slow",
		severity: "info",
		code: "boot-slow",
		messageKey: "health.alert.bootSlow",
		params: { seconds: overview.bootTimeSeconds },
		action: "open-health"
	});
	return alerts.slice(0, 30);
}
var DefaultHealthService = class {
	executor;
	hardware;
	documentsPath;
	clock;
	listProcesses;
	logger;
	constructor(options) {
		this.executor = options.executor;
		this.hardware = options.hardware;
		this.documentsPath = options.documentsPath;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.listProcesses) this.listProcesses = options.listProcesses;
		if (options.logger) this.logger = options.logger;
	}
	async getDiskHealth() {
		return parseSmartDiskHealth(await this.safeJson(SMART_SCRIPT, "health.smart"));
	}
	async getTemperatures() {
		const [acpiRaw, disks] = await Promise.all([this.safeJson(TEMPERATURE_SCRIPT, "health.temperatures"), this.getDiskHealth()]);
		const readings = parseAcpiTemperatures(acpiRaw);
		for (const disk of disks) {
			if (disk.temperatureC === null) continue;
			readings.push({
				label: disk.diskName,
				kind: "disk",
				celsius: disk.temperatureC,
				source: "wmi"
			});
		}
		return readings.slice(0, 32);
	}
	async getBatteryHealth() {
		const battery = parseBatteryHealth(await this.safeJson(BATTERY_SCRIPT, "health.battery"));
		return battery?.present ? battery : null;
	}
	async getBootHistory() {
		return parseBootHistory(await this.safeJson(BOOT_HISTORY_SCRIPT, "health.boot-history"));
	}
	async getBluescreens() {
		const [raw, dumps] = await Promise.all([this.safeJson(BLUESCREEN_SCRIPT, "health.bluescreens"), this.readMinidumps()]);
		return addMinidumpEvents(parseBluescreenEvents(raw), dumps);
	}
	async getOverview() {
		const cached = await this.hardware.getCached().catch(() => null);
		const mount = safeMount(cached?.systemDisk.volumeMount);
		const fallbackRamMb = cached?.memory.totalMb ?? 1;
		const [usageRaw, disks, temperatures, battery, bootHistory] = await Promise.all([
			runPowerShellJson(this.executor, USAGE_SCRIPT, "health.usage", {
				environment: { PF_MOUNT: mount },
				timeoutMs: 45e3
			}),
			this.getDiskHealth(),
			this.getTemperatures(),
			this.getBatteryHealth(),
			this.getBootHistory()
		]);
		const usage = parseSystemUsage(usageRaw, fallbackRamMb);
		const latestBoot = bootHistory[0]?.bootTimeSeconds ?? null;
		const uptimeSeconds = parseUptimeSeconds(usageRaw);
		const base = {
			schemaVersion: 1,
			capturedAt: this.clock.now().toISOString(),
			usage,
			disks,
			temperatures,
			battery,
			bootTimeSeconds: latestBoot,
			uptimeSeconds
		};
		return HealthOverviewSchema.parse({
			...base,
			alerts: buildAlerts(base)
		});
	}
	async generateReport(rawOptions) {
		const options = HealthReportOptionsSchema.parse(rawOptions ?? {});
		if (options.format === "pdf") throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.health.pdfUnsupported",
			retryable: false
		}));
		const [overview, bluescreens, processes] = await Promise.all([
			this.getOverview(),
			options.includeBluescreens ? this.getBluescreens() : Promise.resolve([]),
			options.includeProcessSummary && this.listProcesses ? this.listProcesses().catch(() => []) : Promise.resolve([])
		]);
		const generatedAt = this.clock.now().toISOString();
		const stamp = generatedAt.replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
		const directory = node_path.default.join(this.documentsPath, "PostFormat", "Relatorios");
		const filePath = node_path.default.join(directory, `saude-${stamp}.html`);
		const html = this.buildReportHtml(overview, bluescreens, processes, options, generatedAt);
		await (0, node_fs_promises.mkdir)(directory, {
			recursive: true,
			mode: 448
		});
		await (0, node_fs_promises.writeFile)(filePath, html, {
			encoding: "utf8",
			mode: 384
		});
		const info = await (0, node_fs_promises.stat)(filePath);
		this.logger?.info("health.report_generated", { sizeBytes: info.size });
		return {
			filePath,
			format: "html",
			generatedAt,
			sizeBytes: info.size,
			redacted: true
		};
	}
	async safeJson(lines, purpose) {
		try {
			return await runPowerShellJson(this.executor, lines, purpose, { timeoutMs: 45e3 });
		} catch {
			this.logger?.warn(`${purpose}_failed`);
			return null;
		}
	}
	async readMinidumps() {
		try {
			const names = await (0, node_fs_promises.readdir)(MINIDUMP_DIRECTORY);
			const dumps = [];
			for (const fileName of names.slice(0, 50)) {
				if (!fileName.toLowerCase().endsWith(".dmp")) continue;
				try {
					const info = await (0, node_fs_promises.stat)(node_path.default.join(MINIDUMP_DIRECTORY, fileName));
					if (info.isFile()) dumps.push({
						fileName,
						modifiedAt: info.mtime
					});
				} catch {}
			}
			return dumps;
		} catch {
			return [];
		}
	}
	buildReportHtml(overview, bluescreens, processes, options, generatedAt) {
		const diskRows = overview.disks.map((disk) => `<tr><td>${escapeHtml(disk.diskName)}</td><td>${escapeHtml(disk.kind)}</td><td>${disk.healthPercent === null ? "não exposto" : `${disk.healthPercent}%`}</td><td>${disk.poweredOnHours ?? "não exposto"}</td><td>${disk.temperatureC === null ? "não exposto" : `${disk.temperatureC} °C`}</td><td>${escapeHtml(disk.status)}</td></tr>`).join("");
		const alerts = overview.alerts.map((alert) => `<li class="severity-${escapeHtml(alert.severity)}"><strong>${escapeHtml(alert.severity)}</strong> — ${escapeHtml(alert.messageKey)}</li>`).join("");
		const bluescreenRows = bluescreens.map((event) => `<tr><td>${escapeHtml(event.timestamp)}</td><td>${escapeHtml(event.bugCheckCode ?? "não exposto")}</td><td>${escapeHtml(event.bugCheckName ?? "desconhecido")}</td><td>${escapeHtml(event.dumpFileName ?? "—")}</td></tr>`).join("");
		const processRows = [...processes].sort((a, b) => b.ramMb - a.ramMb).slice(0, 15).map((process) => `<tr><td>${escapeHtml(process.name)}</td><td>${Math.round(process.ramMb)} MB</td><td>${escapeHtml(process.impact)}</td></tr>`).join("");
		const battery = overview.battery === null ? "<p>Bateria não detectada ou dados indisponíveis.</p>" : `<p>Saúde: ${overview.battery.healthPercent === null ? "não exposta" : `${overview.battery.healthPercent}%`}; ciclos: ${overview.battery.cycleCount ?? "não expostos"}; estado: ${escapeHtml(overview.battery.status)}.</p>`;
		const temperatures = overview.temperatures.length === 0 ? "<p>Nenhum sensor de temperatura acessível sem drivers adicionais. O PostFormat não instala drivers de sensor.</p>" : `<ul>${overview.temperatures.map((reading) => `<li>${escapeHtml(reading.label)}: ${reading.celsius} °C (${escapeHtml(reading.source)})</li>`).join("")}</ul>`;
		return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PostFormat — Relatório de saúde</title>
<style>
body{font-family:Segoe UI,system-ui,sans-serif;margin:32px;color:#18202b;background:#fff;line-height:1.5}
h1{font-size:24px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 8px;border-bottom:1px solid #d8dee8;padding-bottom:4px}
p,li,td,th{font-size:12px}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #e4e8ef;padding:6px 8px;vertical-align:top}
th{background:#f4f6f9}.muted{color:#667085}.severity-critical{color:#b42318}.severity-warning{color:#9a6700}.severity-info{color:#175cd3}
</style></head><body>
<h1>Relatório de saúde do PC</h1>
<p class="muted">Gerado em ${escapeHtml(generatedAt)}. Sem nome de usuário, e-mail, IP, hostname ou caminhos pessoais.</p>
<h2>Resumo</h2>
<p>CPU: ${overview.usage.cpuPercent}% · RAM: ${Math.round(overview.usage.ramUsedMb)} MB de ${Math.round(overview.usage.ramTotalMb)} MB · Disco do sistema livre: ${overview.usage.systemDiskFreeGb === null ? "não exposto" : `${overview.usage.systemDiskFreeGb} GB`}</p>
<p>Tempo ligado: ${Math.round(overview.uptimeSeconds / 3600)} h · Última inicialização medida: ${overview.bootTimeSeconds === null ? "não exposta" : `${overview.bootTimeSeconds} s`}</p>
<h2>Alertas</h2>${alerts ? `<ul>${alerts}</ul>` : "<p>Nenhum alerta no momento.</p>"}
<h2>Discos</h2>${diskRows ? `<table><thead><tr><th>Disco</th><th>Tipo</th><th>Saúde</th><th>Horas ligadas</th><th>Temperatura</th><th>Estado</th></tr></thead><tbody>${diskRows}</tbody></table>` : "<p>Nenhum disco SMART acessível.</p>"}
<h2>Bateria</h2>${battery}
<h2>Temperaturas</h2>${temperatures}
<h2>Telas azuis</h2>${options.includeBluescreens ? bluescreenRows ? `<table><thead><tr><th>Quando</th><th>Código</th><th>Nome</th><th>Dump</th></tr></thead><tbody>${bluescreenRows}</tbody></table>` : "<p>Nenhum evento de tela azul encontrado.</p>" : "<p>Não incluído por opção.</p>"}
<h2>Processos (resumo)</h2>${options.includeProcessSummary ? processRows ? `<table><thead><tr><th>Processo</th><th>RAM</th><th>Impacto</th></tr></thead><tbody>${processRows}</tbody></table>` : "<p>Resumo de processos não disponível.</p>" : "<p>Não incluído por opção.</p>"}
<h2>Inicialização</h2><p>${options.includeStartup ? "A lista de inicialização ainda não faz parte desta versão; nada foi alterado." : "Não incluída por opção."}</p>
<p class="muted">Relatório gerado localmente pelo PostFormat. Nenhum dado foi enviado para a internet.</p>
</body></html>`;
	}
};
// src/main/health/processKnowledge.ts
var entries = [
	{
		id: "windows-explorer",
		executableName: "explorer.exe",
		displayName: "Windows Explorer",
		description: { "pt-BR": "É a shell do Windows: área de trabalho, barra de tarefas e janelas do Explorador. Fechá-la reinicia a interface e pode interromper cópias abertas." },
		category: "system",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-svchost",
		executableName: "svchost.exe",
		displayName: "Host de Serviço",
		description: { "pt-BR": "Processo genérico que hospeda serviços do Windows. Encerrar um deles pode derrubar rede, áudio, atualizações ou outros recursos do sistema." },
		category: "system",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-dwm",
		executableName: "dwm.exe",
		displayName: "Gerenciador de Janelas",
		description: { "pt-BR": "Compõe a área de trabalho e os efeitos visuais. O Windows o reinicia automaticamente se necessário." },
		category: "system",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-lsass",
		executableName: "lsass.exe",
		displayName: "Autoridade de Segurança Local",
		description: { "pt-BR": "Cuida de autenticação e políticas de segurança. Encerrá-lo pode causar reinício imediato do Windows." },
		category: "security",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-winlogon",
		executableName: "winlogon.exe",
		displayName: "Logon do Windows",
		description: { "pt-BR": "Gerencia sessões e bloqueio de tela. É protegido pelo sistema." },
		category: "security",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "defender-msmpeng",
		executableName: "msmpeng.exe",
		displayName: "Microsoft Defender Antivírus",
		description: { "pt-BR": "Motor de proteção em tempo real do Microsoft Defender. O PostFormat nunca orienta desativá-lo; pausas de proteção não fazem parte do catálogo." },
		category: "security",
		recommendation: "keep",
		developer: "Microsoft"
	},
	{
		id: "discord",
		executableName: "discord.exe",
		displayName: "Discord",
		description: { "pt-BR": "Cliente de voz e chat. Pode permanecer aberto em jogos; fechá-lo antes de jogar libera memória, mas interrompe chamadas." },
		category: "launcher",
		recommendation: "close-when-gaming",
		developer: "Discord Inc."
	},
	{
		id: "steam",
		executableName: "steam.exe",
		displayName: "Steam",
		description: { "pt-BR": "Cliente da Steam. Fechar durante uma sessão pode encerrar downloads e o rastreio de tempo de jogo." },
		category: "launcher",
		recommendation: "optional",
		developer: "Valve"
	},
	{
		id: "epic-games-launcher",
		executableName: "epicgameslauncher.exe",
		displayName: "Epic Games Launcher",
		description: { "pt-BR": "Launcher da Epic Games. Não é necessário durante a maior parte do jogo." },
		category: "launcher",
		recommendation: "close-when-gaming",
		developer: "Epic Games"
	},
	{
		id: "chrome",
		executableName: "chrome.exe",
		displayName: "Google Chrome",
		description: { "pt-BR": "Navegador com vários processos. Fechar pode perder abas abertas e downloads em andamento." },
		category: "utility",
		recommendation: "close-when-gaming",
		developer: "Google"
	},
	{
		id: "edge",
		executableName: "msedge.exe",
		displayName: "Microsoft Edge",
		description: { "pt-BR": "Navegador da Microsoft. Pode usar memória e rede em segundo plano." },
		category: "utility",
		recommendation: "close-when-gaming",
		developer: "Microsoft"
	},
	{
		id: "firefox",
		executableName: "firefox.exe",
		displayName: "Mozilla Firefox",
		description: { "pt-BR": "Navegador da Mozilla. Fechar interrompe abas e downloads abertos." },
		category: "utility",
		recommendation: "close-when-gaming",
		developer: "Mozilla"
	},
	{
		id: "spotify",
		executableName: "spotify.exe",
		displayName: "Spotify",
		description: { "pt-BR": "Cliente de música. Fechar interrompe a reprodução e downloads offline." },
		category: "utility",
		recommendation: "optional",
		developer: "Spotify"
	},
	{
		id: "obs-studio",
		executableName: "obs64.exe",
		displayName: "OBS Studio",
		description: { "pt-BR": "Gravação e transmissão. Consome GPU/CPU enquanto está capturando; fechar durante a transmissão encerra a saída." },
		category: "gaming",
		recommendation: "keep",
		developer: "OBS Project"
	},
	{
		id: "nvidia-overlay",
		executableName: "nvcontainer.exe",
		displayName: "NVIDIA Container",
		description: { "pt-BR": "Serviço de recursos do driver NVIDIA. Não recomendamos encerrar; pode afetar overlay e configurações gráficas." },
		category: "system",
		recommendation: "system",
		developer: "NVIDIA"
	},
	{
		id: "amd-adrenalin",
		executableName: "radeonsoftware.exe",
		displayName: "AMD Radeon Software",
		description: { "pt-BR": "Painel e recursos do driver AMD. Encerrar pode perder ajustes não salvos." },
		category: "utility",
		recommendation: "optional",
		developer: "AMD"
	}
];
var PROCESS_KNOWLEDGE = Object.freeze(entries.map((entry) => Object.freeze(entry)));
var BY_EXECUTABLE = new Map(entries.map((entry) => [entry.executableName.toLowerCase(), entry]));
function findProcessKnowledge(executableName) {
	const normalized = executableName.toLowerCase();
	return BY_EXECUTABLE.get(normalized) ?? BY_EXECUTABLE.get(`${normalized}.exe`) ?? null;
}
var PROTECTED_PROCESS_NAMES = /* @__PURE__ */ new Set([
	"system",
	"registry",
	"smss",
	"csrss",
	"wininit",
	"services",
	"lsass",
	"winlogon",
	"dwm",
	"svchost",
	"fontdrvhost",
	"sihost",
	"ctfmon",
	"explorer",
	"electron",
	"postformat"
]);
// src/main/health/processService.ts
var PROCESS_LIST_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"Get-Process -ErrorAction SilentlyContinue | Select-Object Id,ProcessName,WorkingSet64,Company,Product,Description | ConvertTo-Json -Compress -Depth 3"
];
var TERMINATE_SCRIPT = [
	"$ProgressPreference='SilentlyContinue'",
	"$target=Get-Process -Id ([int]$env:PF_PID) -ErrorAction SilentlyContinue",
	"if(-not $target){exit 2}",
	"$blocked=@('system','registry','smss','csrss','wininit','services','lsass','winlogon','dwm','svchost','fontdrvhost','sihost','ctfmon','explorer','electron','postformat')",
	"if($blocked -contains $target.ProcessName.ToLowerInvariant()){exit 3}",
	"Stop-Process -Id $target.Id -Force",
	"exit 0"
];
function processError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
var DefaultProcessService = class {
	executor;
	logger;
	constructor(options) {
		this.executor = options.executor;
		if (options.logger) this.logger = options.logger;
	}
	async list() {
		let raw;
		try {
			raw = await runPowerShellJson(this.executor, PROCESS_LIST_SCRIPT, "processes.list", { timeoutMs: 45e3 });
		} catch {
			this.logger?.warn("processes.list_failed");
			throw processError("IO", "errors.processes.listFailed");
		}
		const processes = [];
		for (const record of asRecordArray(raw).slice(0, 2e3)) {
			const pid = finiteNumber(record["Id"]);
			const nameRaw = textValue(record["ProcessName"], 160);
			if (pid === null || pid <= 0 || !Number.isInteger(pid) || !nameRaw) continue;
			const nameParsed = ProcessNameSchema.safeParse(nameRaw);
			if (!nameParsed.success) continue;
			const name = nameParsed.data;
			const knowledge = findProcessKnowledge(name);
			const ramBytes = finiteNumber(record["WorkingSet64"]);
			const ramMb = ramBytes !== null ? Math.max(0, ramBytes / 1024 ** 2) : 0;
			const protectedProcess = PROTECTED_PROCESS_NAMES.has(name.toLowerCase()) || knowledge?.recommendation === "system";
			const impact = protectedProcess ? "high" : ramMb >= 1500 ? "high" : ramMb >= 400 ? "medium" : ramMb > 0 ? "low" : "unknown";
			processes.push({
				pid: Math.round(pid),
				name,
				displayName: textValue(record["Product"], 160) ?? textValue(record["Description"], 160) ?? knowledge?.displayName ?? null,
				publisher: textValue(record["Company"], 160) ?? knowledge?.developer ?? null,
				descriptionKey: null,
				ramMb: Math.round(ramMb * 10) / 10,
				cpuPercent: null,
				impact,
				protected: protectedProcess,
				knowledgeId: knowledge?.id ?? null
			});
		}
		return processes.sort((a, b) => b.ramMb - a.ramMb || a.name.localeCompare(b.name));
	}
	async terminate(rawRequest) {
		const request = TerminateProcessRequestSchema.parse(rawRequest);
		const result = await this.executor.run({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				TERMINATE_SCRIPT.join("; ")
			],
			purpose: "processes.terminate",
			requiresElevation: false,
			timeoutMs: 2e4,
			sensitiveOutput: true,
			env: { PF_PID: String(request.pid) }
		});
		if (result.exitCode === 0) {
			this.logger?.warn("processes.terminated");
			return;
		}
		if (result.exitCode === 2) throw processError("NOT_FOUND", "errors.processes.notFound");
		if (result.exitCode === 3) throw processError("PERMISSION_DENIED", "errors.processes.protected");
		throw processError("IO", "errors.processes.terminateFailed");
	}
	async getKnowledgeBase() {
		return PROCESS_KNOWLEDGE.map((entry) => ({ ...entry }));
	}
};
// src/main/mascot/definitions.ts
/**
* Conteúdo cosmético local do PostFormat. Nada aqui executa comandos, instala
* arquivos, acessa a rede ou modifica o Windows.
*/
var MASCOT_ACCESSORIES = Object.freeze([
	{
		id: "glasses",
		name: {
			"pt-BR": "Óculos de circuito",
			en: "Circuit glasses"
		},
		description: {
			"pt-BR": "Uma lente para enxergar detalhes no estado do PC.",
			en: "A lens for spotting details in your PC state."
		},
		unlockAchievementId: "first-steps"
	},
	{
		id: "hat",
		name: {
			"pt-BR": "Chapéu de ajuste",
			en: "Tuning hat"
		},
		description: {
			"pt-BR": "Usado por quem já aplicou o primeiro ajuste reversível.",
			en: "Worn by those who applied their first reversible tweak."
		},
		unlockAchievementId: "optimizer"
	},
	{
		id: "scarf",
		name: {
			"pt-BR": "Cachecol do guardião",
			en: "Keeper scarf"
		},
		description: {
			"pt-BR": "Um lembrete de que dados importantes merecem backup.",
			en: "A reminder that important data deserves a backup."
		},
		unlockAchievementId: "backup-keeper"
	},
	{
		id: "headphones",
		name: {
			"pt-BR": "Fones de imersão",
			en: "Immersion headset"
		},
		description: {
			"pt-BR": "Para quem já entrou em uma sessão do Game Booster.",
			en: "For those who started a Game Booster session."
		},
		unlockAchievementId: "game-on"
	},
	{
		id: "visor",
		name: {
			"pt-BR": "Visor de rede",
			en: "Network visor"
		},
		description: {
			"pt-BR": "Mostra que você já mediu latência de verdade.",
			en: "Shows that you measured real latency."
		},
		unlockAchievementId: "network-check"
	},
	{
		id: "halo",
		name: {
			"pt-BR": "Auréola da saúde",
			en: "Health halo"
		},
		description: {
			"pt-BR": "Concedida a quem acompanha a Central de Saúde.",
			en: "Granted to those who check the Health Center."
		},
		unlockAchievementId: "health-guardian"
	},
	{
		id: "cape",
		name: {
			"pt-BR": "Capa colecionadora",
			en: "Collector cape"
		},
		description: {
			"pt-BR": "Conquistada ao reunir cinco conquistas.",
			en: "Earned by collecting five achievements."
		},
		unlockAchievementId: "collector"
	},
	{
		id: "crown",
		name: {
			"pt-BR": "Coroa da Faísca",
			en: "Spark crown"
		},
		description: {
			"pt-BR": "Uma coroa para quem completou todas as conquistas públicas.",
			en: "A crown for completing every public achievement."
		},
		unlockAchievementId: "completionist"
	}
]);
var ACHIEVEMENT_DEFINITIONS = Object.freeze([
	{
		id: "first-steps",
		name: {
			"pt-BR": "Primeiros passos",
			en: "First steps"
		},
		description: {
			"pt-BR": "Abriu o PostFormat e conheceu a Faísca.",
			en: "Opened PostFormat and met Spark."
		},
		xp: 20,
		icon: "sparkles",
		secret: false,
		cosmeticAccessoryId: "glasses"
	},
	{
		id: "optimizer",
		name: {
			"pt-BR": "Mão na massa",
			en: "Hands on"
		},
		description: {
			"pt-BR": "Aplicou um ajuste reversível pelo PostFormat.",
			en: "Applied a reversible tweak through PostFormat."
		},
		xp: 40,
		icon: "rocket",
		secret: false,
		cosmeticAccessoryId: "hat"
	},
	{
		id: "undo-master",
		name: {
			"pt-BR": "Caminho de volta",
			en: "Way back"
		},
		description: {
			"pt-BR": "Reverteu um ajuste ou lote usando os snapshots.",
			en: "Reverted a tweak or batch using snapshots."
		},
		xp: 40,
		icon: "shield",
		secret: false
	},
	{
		id: "backup-keeper",
		name: {
			"pt-BR": "Guardião dos dados",
			en: "Data keeper"
		},
		description: {
			"pt-BR": "Concluiu um backup local com verificação.",
			en: "Completed a local backup with verification."
		},
		xp: 60,
		icon: "backup",
		secret: false,
		cosmeticAccessoryId: "scarf"
	},
	{
		id: "health-guardian",
		name: {
			"pt-BR": "Olho na saúde",
			en: "Health watcher"
		},
		description: {
			"pt-BR": "Abriu a Central de Saúde para acompanhar o PC.",
			en: "Opened the Health Center to check the PC."
		},
		xp: 30,
		icon: "heart",
		secret: false,
		cosmeticAccessoryId: "halo"
	},
	{
		id: "cleaner",
		name: {
			"pt-BR": "Espaço limpo",
			en: "Clean space"
		},
		description: {
			"pt-BR": "Concluiu uma limpeza segura com prévia.",
			en: "Completed a safe cleanup with preview."
		},
		xp: 40,
		icon: "sparkles",
		secret: false
	},
	{
		id: "game-on",
		name: {
			"pt-BR": "Sessão iniciada",
			en: "Session started"
		},
		description: {
			"pt-BR": "Iniciou uma sessão do Game Booster.",
			en: "Started a Game Booster session."
		},
		xp: 50,
		icon: "gamepad",
		secret: false,
		cosmeticAccessoryId: "headphones"
	},
	{
		id: "network-check",
		name: {
			"pt-BR": "Radar de rede",
			en: "Network radar"
		},
		description: {
			"pt-BR": "Executou um teste real de latência.",
			en: "Ran a real latency test."
		},
		xp: 30,
		icon: "wifi",
		secret: false,
		cosmeticAccessoryId: "visor"
	},
	{
		id: "vault-keeper",
		name: {
			"pt-BR": "Cofre aberto",
			en: "Vault opened"
		},
		description: {
			"pt-BR": "Criou o cofre local protegido.",
			en: "Created the protected local vault."
		},
		xp: 50,
		icon: "shield",
		secret: false
	},
	{
		id: "customizer",
		name: {
			"pt-BR": "Do seu jeito",
			en: "Your way"
		},
		description: {
			"pt-BR": "Trocou o tema do aplicativo.",
			en: "Changed the app theme."
		},
		xp: 30,
		icon: "palette",
		secret: false
	},
	{
		id: "automator",
		name: {
			"pt-BR": "Piloto automático",
			en: "Autopilot"
		},
		description: {
			"pt-BR": "Criou uma regra condicional de automação.",
			en: "Created a conditional automation rule."
		},
		xp: 50,
		icon: "sparkles",
		secret: false
	},
	{
		id: "maintenance",
		name: {
			"pt-BR": "Em dia",
			en: "Up to date"
		},
		description: {
			"pt-BR": "Executou a manutenção agendada.",
			en: "Ran scheduled maintenance."
		},
		xp: 40,
		icon: "clock",
		secret: false
	},
	{
		id: "deduplicator",
		name: {
			"pt-BR": "Sem cópias",
			en: "No copies"
		},
		description: {
			"pt-BR": "Moveu arquivos duplicados para a Lixeira.",
			en: "Moved duplicate files to the Recycle Bin."
		},
		xp: 40,
		icon: "backup",
		secret: false
	},
	{
		id: "uninstaller",
		name: {
			"pt-BR": "Limpeza de verdade",
			en: "Real cleanup"
		},
		description: {
			"pt-BR": "Desinstalou um programa usando o winget.",
			en: "Uninstalled a program using winget."
		},
		xp: 40,
		icon: "star",
		secret: false
	},
	{
		id: "explorer",
		name: {
			"pt-BR": "Olho nas novidades",
			en: "News watcher"
		},
		description: {
			"pt-BR": "Abriu a tela de Novidades do PostFormat.",
			en: "Opened the PostFormat News screen."
		},
		xp: 20,
		icon: "star",
		secret: false
	},
	{
		id: "collector",
		name: {
			"pt-BR": "Colecionador",
			en: "Collector"
		},
		description: {
			"pt-BR": "Desbloqueou cinco conquistas.",
			en: "Unlocked five achievements."
		},
		xp: 80,
		icon: "trophy",
		secret: false,
		cosmeticAccessoryId: "cape"
	},
	{
		id: "night-owl",
		name: {
			"pt-BR": "Coruja da madrugada",
			en: "Night owl"
		},
		description: {
			"pt-BR": "Abriu o PostFormat entre 00:00 e 05:59.",
			en: "Opened PostFormat between 00:00 and 05:59."
		},
		xp: 30,
		icon: "clock",
		secret: true
	},
	{
		id: "completionist",
		name: {
			"pt-BR": "Faísca completa",
			en: "Complete Spark"
		},
		description: {
			"pt-BR": "Completou todas as conquistas públicas.",
			en: "Completed every public achievement."
		},
		xp: 300,
		icon: "trophy",
		secret: true,
		cosmeticAccessoryId: "crown"
	}
]);
var ACHIEVEMENT_TRIGGERS = {
	"app-open": ["first-steps"],
	"onboarding-completed": [],
	"health-viewed": ["health-guardian"],
	"tweak-applied": ["optimizer"],
	"tweak-reverted": ["undo-master"],
	"backup-completed": ["backup-keeper"],
	"cleanup-completed": ["cleaner"],
	"duplicates-recycled": ["deduplicator"],
	"game-session-started": ["game-on"],
	"latency-tested": ["network-check"],
	"vault-created": ["vault-keeper"],
	"theme-changed": ["customizer"],
	"automation-rule-created": ["automator"],
	"maintenance-run": ["maintenance"],
	"uninstall-completed": ["uninstaller"],
	"catalog-viewed": ["explorer"]
};
var MASCOT_TIPS = Object.freeze([
	{
		id: "tip-health-alert",
		state: "worried",
		messageKey: "mascot.tip.healthAlert",
		params: {},
		priority: 90,
		action: "open-health",
		condition: "health-alert"
	},
	{
		id: "tip-backup-missing",
		state: "thinking",
		messageKey: "mascot.tip.backupMissing",
		params: {},
		priority: 70,
		action: "open-backup",
		condition: "no-backup"
	},
	{
		id: "tip-optimize-first",
		state: "thinking",
		messageKey: "mascot.tip.optimizeFirst",
		params: {},
		priority: 50,
		action: "open-optimize",
		condition: "always"
	},
	{
		id: "tip-customize",
		state: "happy",
		messageKey: "mascot.tip.customize",
		params: {},
		priority: 30,
		action: "open-customize",
		condition: "always"
	}
]);
var REACTIONS = {
	"app-open": {
		state: "happy",
		messageKey: "mascot.reaction.appOpen"
	},
	onboarding: {
		state: "celebrating",
		messageKey: "mascot.reaction.onboarding"
	},
	thinking: {
		state: "thinking",
		messageKey: "mascot.reaction.thinking"
	},
	"tweak-applying": {
		state: "working",
		messageKey: "mascot.reaction.tweakApplying"
	},
	"tweak-success": {
		state: "celebrating",
		messageKey: "mascot.reaction.tweakSuccess"
	},
	"tweak-error": {
		state: "worried",
		messageKey: "mascot.reaction.tweakError"
	},
	"backup-started": {
		state: "working",
		messageKey: "mascot.reaction.backupStarted"
	},
	"backup-success": {
		state: "celebrating",
		messageKey: "mascot.reaction.backupSuccess"
	},
	"backup-error": {
		state: "worried",
		messageKey: "mascot.reaction.backupError"
	},
	"drift-detected": {
		state: "worried",
		messageKey: "mascot.reaction.driftDetected"
	},
	"health-alert": {
		state: "worried",
		messageKey: "mascot.reaction.healthAlert"
	},
	"achievement-unlocked": {
		state: "celebrating",
		messageKey: "mascot.reaction.achievementUnlocked"
	},
	idle: {
		state: "sleeping",
		messageKey: "mascot.reaction.idle"
	},
	"game-boost-started": {
		state: "happy",
		messageKey: "mascot.reaction.gameBoostStarted"
	},
	"game-boost-ended": {
		state: "neutral",
		messageKey: "mascot.reaction.gameBoostEnded"
	}
};
function reactionForEvent(event) {
	const reaction = REACTIONS[event];
	return MascotReactionSchema.parse({
		state: reaction.state,
		messageKey: reaction.messageKey,
		params: {},
		durationMs: event === "achievement-unlocked" ? 7e3 : event === "tweak-error" || event === "backup-error" ? 6e3 : 4500
	});
}
// src/main/mascot/achievementService.ts
var PROGRESS_FILE = "progress.json";
var MAX_PROGRESS_BYTES = 524288;
var DEFINITIONS = Object.freeze(ACHIEVEMENT_DEFINITIONS.map((definition) => AchievementDefinitionSchema.parse(definition)));
var DEFINITION_BY_ID = new Map(DEFINITIONS.map((definition) => [definition.id, definition]));
var PUBLIC_DEFINITIONS = DEFINITIONS.filter((definition) => !definition.secret);
function copyProgress(progress) {
	return AchievementProgressSchema.parse(progress);
}
function progressWithDefinitions(progress) {
	const unlocked = new Map(progress.unlocked.map((unlock) => [unlock.achievementId, unlock]));
	return DEFINITIONS.map((definition) => AchievementWithProgressSchema.parse({
		definition,
		progress: unlocked.get(definition.id) ?? null
	}));
}
var DefaultAchievementService = class {
	directory;
	filePath;
	mascot;
	clock;
	logger;
	progress = null;
	operation = Promise.resolve();
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "achievements");
		this.filePath = node_path.default.join(this.directory, PROGRESS_FILE);
		this.mascot = options.mascot;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
	}
	async list() {
		return progressWithDefinitions(await this.loadProgress());
	}
	/** Usado internamente por perfis/importação. */
	async getProgress() {
		return copyProgress(await this.loadProgress());
	}
	/** Usado internamente por perfis/importação; revalida e recalcula XP. */
	async replaceProgress(rawProgress) {
		const parsed = AchievementProgressSchema.parse(rawProgress);
		const seen = new Set(parsed.unlocked.map((entry) => entry.achievementId).filter((achievementId) => DEFINITION_BY_ID.has(achievementId)));
		const unlocked = parsed.unlocked.filter((entry) => seen.has(entry.achievementId)).sort((a, b) => a.unlockedAt.localeCompare(b.unlockedAt));
		const xp = DEFINITIONS.filter((definition) => seen.has(definition.id)).reduce((sum, definition) => sum + definition.xp, 0);
		const next = AchievementProgressSchema.parse({
			schemaVersion: 1,
			xp,
			level: levelForXp(xp),
			unlocked
		});
		await this.persist(next);
		return copyProgress(next);
	}
	async markSeen(rawAchievementId) {
		const achievementId = StableIdSchema.parse(rawAchievementId);
		return this.enqueue(async () => {
			const progress = await this.loadProgress();
			const unlock = progress.unlocked.find((entry) => entry.achievementId === achievementId);
			if (!unlock) throw new AppErrorException(createAppError({
				code: "NOT_FOUND",
				messageKey: "errors.achievements.notUnlocked",
				retryable: false
			}));
			if (unlock.seen) return;
			const next = AchievementProgressSchema.parse({
				...progress,
				unlocked: progress.unlocked.map((entry) => entry.achievementId === achievementId ? {
					...entry,
					seen: true
				} : entry)
			});
			await this.persist(next);
		});
	}
	async recordEvent(rawEvent) {
		const event = AchievementEventSchema.parse(rawEvent);
		return this.enqueue(() => this.recordEventInternal(event));
	}
	async recordEventInternal(event) {
		const progress = await this.loadProgress();
		const unlockedIds = new Set(progress.unlocked.map((unlock) => unlock.achievementId));
		const newIds = [];
		const now = this.clock.now();
		const unlock = (achievementId) => {
			if (!DEFINITION_BY_ID.has(achievementId) || unlockedIds.has(achievementId)) return;
			unlockedIds.add(achievementId);
			newIds.push(achievementId);
		};
		for (const achievementId of ACHIEVEMENT_TRIGGERS[event]) unlock(achievementId);
		if (event === "app-open" && now.getHours() < 6) unlock("night-owl");
		if (unlockedIds.size >= 5) unlock("collector");
		if (PUBLIC_DEFINITIONS.every((definition) => unlockedIds.has(definition.id))) unlock("completionist");
		if (newIds.length === 0) return AchievementEventResultSchema.parse({
			progress: copyProgress(progress),
			newlyUnlocked: []
		});
		const newUnlocks = newIds.map((achievementId) => ({
			achievementId,
			unlockedAt: now.toISOString(),
			seen: false
		}));
		const xp = DEFINITIONS.filter((definition) => unlockedIds.has(definition.id)).reduce((sum, definition) => sum + definition.xp, 0);
		const next = AchievementProgressSchema.parse({
			schemaVersion: 1,
			xp,
			level: levelForXp(xp),
			unlocked: [...progress.unlocked, ...newUnlocks]
		});
		await this.persist(next);
		const accessories = newIds.map((achievementId) => DEFINITION_BY_ID.get(achievementId)?.cosmeticAccessoryId).filter((accessoryId) => Boolean(accessoryId));
		if (accessories.length > 0) try {
			await this.mascot.grantAccessories(accessories);
		} catch {
			this.logger?.warn("achievements.accessory_grant_failed");
		}
		const unlockedMap = new Map(next.unlocked.map((entry) => [entry.achievementId, entry]));
		const newlyUnlocked = newIds.map((achievementId) => {
			const definition = DEFINITION_BY_ID.get(achievementId);
			const unlockRecord = unlockedMap.get(achievementId);
			if (!definition || !unlockRecord) throw new Error("conquista recém-desbloqueada sem definição");
			return AchievementWithProgressSchema.parse({
				definition,
				progress: unlockRecord
			});
		});
		this.logger?.info("achievements.unlocked", {
			count: newIds.length,
			level: next.level
		});
		return AchievementEventResultSchema.parse({
			progress: copyProgress(next),
			newlyUnlocked
		});
	}
	async loadProgress() {
		if (this.progress) return this.progress;
		const raw = await readJsonFile(this.filePath, MAX_PROGRESS_BYTES).catch(() => null);
		const parsed = AchievementProgressSchema.safeParse(raw);
		const source = parsed.success ? parsed.data : AchievementProgressSchema.parse({});
		const seen = /* @__PURE__ */ new Set();
		const unlocked = source.unlocked.filter((entry) => {
			if (!DEFINITION_BY_ID.has(entry.achievementId) || seen.has(entry.achievementId)) return false;
			seen.add(entry.achievementId);
			return true;
		}).sort((a, b) => a.unlockedAt.localeCompare(b.unlockedAt));
		const xp = DEFINITIONS.filter((definition) => seen.has(definition.id)).reduce((sum, definition) => sum + definition.xp, 0);
		const sanitized = AchievementProgressSchema.parse({
			schemaVersion: 1,
			xp,
			level: levelForXp(xp),
			unlocked
		});
		this.progress = sanitized;
		return sanitized;
	}
	async persist(progress) {
		const parsed = AchievementProgressSchema.parse(progress);
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		this.progress = parsed;
	}
	enqueue(task) {
		const next = this.operation.then(task, task);
		this.operation = next.then(() => void 0, () => void 0);
		return next;
	}
};
// src/main/mascot/mascotService.ts
var STATE_FILE$1 = "state.json";
var MAX_STATE_BYTES$1 = 262144;
var CONTEXT_CACHE_MS = 3e5;
function mascotError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function copyState(state) {
	return MascotProfileStateSchema.parse(state);
}
var DefaultMascotService = class {
	directory;
	filePath;
	clock;
	logger;
	getHealthAlertCount;
	getBackupCount;
	state = null;
	contextCache = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "mascot");
		this.filePath = node_path.default.join(this.directory, STATE_FILE$1);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.getHealthAlertCount) this.getHealthAlertCount = options.getHealthAlertCount;
		if (options.getBackupCount) this.getBackupCount = options.getBackupCount;
	}
	async getProfileState() {
		return copyState(await this.loadState());
	}
	async getAccessories() {
		return MASCOT_ACCESSORIES.map((accessory) => MascotAccessoryDefinitionSchema.parse(accessory));
	}
	async updateCustomization(rawCustomization) {
		const customization = MascotCustomizationSchema.parse(rawCustomization);
		const name = customization.name.trim();
		if (!name) throw mascotError("VALIDATION", "errors.mascot.invalidName");
		const state = await this.loadState();
		const unlocked = new Set(state.unlockedAccessoryIds);
		if (customization.equippedAccessories.some((accessory) => !unlocked.has(accessory))) throw mascotError("VALIDATION", "errors.mascot.accessoryLocked");
		const next = MascotProfileStateSchema.parse({
			...state,
			customization: {
				...customization,
				name,
				equippedAccessories: [...new Set(customization.equippedAccessories)]
			}
		});
		await this.persist(next);
		return copyState(next);
	}
	async reactTo(rawEvent) {
		return reactionForEvent(MascotEventTypeSchema.parse(rawEvent));
	}
	async getContextualTip() {
		const state = await this.loadState();
		if (!state.customization.tipsEnabled) return null;
		const context = await this.getContext();
		const seen = new Set(state.seenTipIds);
		const candidate = [...MASCOT_TIPS].filter((tip) => !seen.has(tip.id)).filter((tip) => {
			if (tip.condition === "health-alert") return context.healthAlert;
			if (tip.condition === "no-backup") return context.noBackup;
			return true;
		}).sort((a, b) => b.priority - a.priority)[0];
		if (!candidate) return null;
		return MascotTipSchema.parse({
			id: candidate.id,
			state: candidate.state,
			messageKey: candidate.messageKey,
			params: candidate.params,
			priority: candidate.priority,
			action: candidate.action
		});
	}
	async markTipSeen(rawTipId) {
		const tipId = StableIdSchema.parse(rawTipId);
		const state = await this.loadState();
		if (state.seenTipIds.includes(tipId)) return;
		const seenTipIds = [...state.seenTipIds, tipId].slice(-400);
		const next = MascotProfileStateSchema.parse({
			...state,
			seenTipIds
		});
		await this.persist(next);
	}
	/** Usado internamente por perfis/importação; revalida o estado inteiro. */
	async replaceProfileState(rawState) {
		const state = MascotProfileStateSchema.parse(rawState);
		const unlocked = new Set(state.unlockedAccessoryIds);
		const sanitized = MascotProfileStateSchema.parse({
			...state,
			customization: {
				...state.customization,
				name: state.customization.name.trim() || "Faísca",
				equippedAccessories: [...new Set(state.customization.equippedAccessories.filter((accessory) => unlocked.has(accessory)))]
			}
		});
		await this.persist(sanitized);
		return copyState(sanitized);
	}
	/** Usado internamente pelas conquistas para liberar cosméticos. */
	async grantAccessories(accessoryIds) {
		const state = await this.loadState();
		const valid = new Set(MASCOT_ACCESSORIES.map((accessory) => accessory.id));
		const unlocked = new Set(state.unlockedAccessoryIds);
		for (const accessoryId of accessoryIds) if (valid.has(accessoryId)) unlocked.add(accessoryId);
		const next = MascotProfileStateSchema.parse({
			...state,
			unlockedAccessoryIds: [...unlocked]
		});
		await this.persist(next);
		return copyState(next);
	}
	async loadState() {
		if (this.state) return this.state;
		const raw = await readJsonFile(this.filePath, MAX_STATE_BYTES$1).catch(() => null);
		const parsed = MascotProfileStateSchema.safeParse(raw);
		const state = parsed.success ? parsed.data : MascotProfileStateSchema.parse({});
		const unlocked = new Set(state.unlockedAccessoryIds);
		const sanitized = MascotProfileStateSchema.parse({
			...state,
			customization: {
				...state.customization,
				name: state.customization.name.trim() || "Faísca",
				equippedAccessories: [...new Set(state.customization.equippedAccessories.filter((accessory) => unlocked.has(accessory)))]
			}
		});
		this.state = sanitized;
		return sanitized;
	}
	async persist(state) {
		const parsed = MascotProfileStateSchema.parse(state);
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		this.state = parsed;
		this.logger?.info("mascot.state_saved", {
			visible: parsed.customization.visible,
			tips: parsed.seenTipIds.length
		});
	}
	async getContext() {
		if (this.contextCache && this.contextCache.expiresAt > this.clock.now().getTime()) return this.contextCache.value;
		const [healthAlerts, backups] = await Promise.all([this.getHealthAlertCount?.().catch(() => null) ?? Promise.resolve(null), this.getBackupCount?.().catch(() => null) ?? Promise.resolve(null)]);
		const value = {
			healthAlert: typeof healthAlerts === "number" && healthAlerts > 0,
			noBackup: typeof backups === "number" && backups === 0
		};
		this.contextCache = {
			value,
			expiresAt: this.clock.now().getTime() + CONTEXT_CACHE_MS
		};
		return value;
	}
};
// src/main/profile/profileService.ts
var INDEX_FILE = "index.json";
var INDEX_MAX_BYTES = 524288;
var PROFILE_MAX_BYTES = 8388608;
var EXPORT_MAX_BYTES = 16777216;
var AUTO_LOCK_CHECK_MS = 15e3;
var PAYLOAD_AAD_PREFIX = "postformat:profile:payload:v1";
var WRAPPED_KEY_AAD_PREFIX = "postformat:profile:key:v1";
var SUMMARY_AAD_PREFIX = "postformat:profile:summary:v1";
var ProfileSecurityMetaSchema = zod.z.object({
	profileId: UuidSchema,
	pinEnabled: zod.z.boolean(),
	autoLockMinutes: zod.z.number().int().min(1).max(120),
	lastUnlockedAt: zod.z.string().datetime().nullable()
}).strict();
var StoredProfileSchema = zod.z.object({
	profileId: UuidSchema,
	ownerProvider: zod.z.enum(["discord", "local"]),
	updatedAt: IsoDateTimeSchema,
	lastUsedAt: IsoDateTimeSchema.nullable(),
	/** Nome, tema e preferências do resumo ficam cifrados com a chave do perfil. */
	encryptedSummary: AesGcmPayloadSchema.nullable()
}).strict();
var ProfileIndexSchema = zod.z.object({
	schemaVersion: zod.z.literal(2),
	activeProfileId: UuidSchema.nullable(),
	profiles: zod.z.array(StoredProfileSchema).max(200),
	security: zod.z.array(ProfileSecurityMetaSchema).max(200),
	updatedAt: IsoDateTimeSchema
}).strict();
var LegacyProfileIndexSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	activeProfileId: UuidSchema.nullable(),
	summaries: zod.z.array(ProfileSummarySchema).max(200),
	security: zod.z.array(ProfileSecurityMetaSchema).max(200),
	updatedAt: IsoDateTimeSchema
}).strict();
var ProtectedKeyFileSchema = zod.z.object({
	format: zod.z.literal("postformat-profile-key"),
	version: zod.z.literal(1),
	keyId: zod.z.string().min(1).max(120),
	protectedKey: zod.z.string().min(16).max(4096)
}).strict();
function profileError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function payloadAad(profileId) {
	return `${PAYLOAD_AAD_PREFIX}:${profileId}`;
}
function wrappedKeyAad(profileId) {
	return `${WRAPPED_KEY_AAD_PREFIX}:${profileId}`;
}
function summaryAad(profileId) {
	return `${SUMMARY_AAD_PREFIX}:${profileId}`;
}
function safeFileName(value) {
	return value.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "perfil";
}
var DefaultProfileService = class {
	directory;
	indexPath;
	profilesDirectory;
	keysDirectory;
	appVersion;
	safeStorage;
	auth;
	clock;
	logger;
	mascot;
	achievements;
	pickProfileFile;
	saveProfileFile;
	dataKeys = /* @__PURE__ */ new Map();
	lastActivity = /* @__PURE__ */ new Map();
	pendingImports = /* @__PURE__ */ new Map();
	index = null;
	indexLoad = null;
	ensurePromise = null;
	timer;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "profiles");
		this.indexPath = node_path.default.join(this.directory, INDEX_FILE);
		this.profilesDirectory = node_path.default.join(this.directory, "data");
		this.keysDirectory = node_path.default.join(this.directory, "keys");
		this.appVersion = options.appVersion;
		this.safeStorage = options.safeStorage;
		this.auth = options.auth;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.mascot) this.mascot = options.mascot;
		if (options.achievements) this.achievements = options.achievements;
		if (options.pickProfileFile) this.pickProfileFile = options.pickProfileFile;
		if (options.saveProfileFile) this.saveProfileFile = options.saveProfileFile;
		this.timer = setInterval(() => this.enforceAutoLock(), AUTO_LOCK_CHECK_MS);
		this.timer.unref?.();
	}
	dispose() {
		clearInterval(this.timer);
	}
	async listProfiles() {
		const index = await this.ensureIndex();
		const summaries = [];
		let indexChanged = false;
		for (const stored of index.profiles) {
			const decoded = await this.decodeStoredSummary(stored);
			indexChanged = indexChanged || decoded.indexChanged;
			summaries.push(ProfileSummarySchema.parse({
				...decoded.summary,
				updatedAt: stored.updatedAt,
				lastUsedAt: stored.lastUsedAt,
				active: stored.profileId === index.activeProfileId
			}));
		}
		if (indexChanged) await this.persistIndex(index);
		return summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	}
	async getActiveProfile() {
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const profile = await this.decryptProfile(activeId);
		this.touch(activeId);
		return this.withLiveState(profile);
	}
	async createProfile(rawRequest) {
		const request = ProfileCreateRequestSchema.parse(rawRequest);
		await this.ensureIndex();
		const now = this.clock.now().toISOString();
		const profile = ProfileSchema.parse({
			schemaVersion: 1,
			id: (0, node_crypto.randomUUID)(),
			owner: await this.currentOwner(),
			name: request.name.trim(),
			...request.description ? { description: request.description.trim() } : {},
			createdAt: now,
			updatedAt: now,
			lastUsedAt: now,
			onboardingCompleted: false,
			optimizationProfileId: "balanced",
			...request.appearance ? { appearance: request.appearance } : {},
			mascot: await this.liveMascotState() ?? void 0,
			achievements: await this.liveAchievementProgress() ?? void 0,
			history: []
		});
		await this.createEncryptedProfile(profile);
		return this.withLiveState(profile);
	}
	async switchProfile(rawProfileId) {
		const profileId = UuidSchema.parse(rawProfileId);
		const index = await this.ensureIndex();
		if (!index.profiles.some((entry) => entry.profileId === profileId)) throw profileError("NOT_FOUND", "errors.profile.notFound");
		if (index.activeProfileId && index.activeProfileId !== profileId) await this.saveCurrentLiveState().catch(() => void 0);
		const lastUsedAt = this.clock.now().toISOString();
		index.activeProfileId = profileId;
		index.updatedAt = lastUsedAt;
		index.profiles = index.profiles.map((entry) => entry.profileId === profileId ? {
			...entry,
			lastUsedAt
		} : entry);
		await this.persistIndex(index);
		if ((await this.readProfileEnvelope(profileId)).keyProtection.mode === "passphrase" && !this.dataKeys.has(profileId)) throw profileError("PROFILE_LOCKED", "errors.profile.locked");
		const profile = await this.decryptProfile(profileId);
		await this.applyLiveState(profile);
		this.touch(profileId);
		return this.withLiveState(profile);
	}
	async updateProfile(rawProfile) {
		const incoming = ProfileSchema.parse(rawProfile);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		if (incoming.id !== activeId) throw profileError("VALIDATION", "errors.profile.notActive");
		const existing = await this.decryptProfile(activeId);
		const now = this.clock.now().toISOString();
		const updated = ProfileSchema.parse({
			...existing,
			...incoming,
			id: existing.id,
			owner: existing.owner,
			createdAt: existing.createdAt,
			updatedAt: now,
			mascot: await this.liveMascotState() ?? incoming.mascot,
			achievements: await this.liveAchievementProgress() ?? incoming.achievements
		});
		await this.saveProfileWithExistingProtection(updated);
		await this.updateSummary(updated, index);
		this.touch(activeId);
		this.logger?.info("profile.updated");
		return this.withLiveState(updated);
	}
	async completeOnboarding() {
		const profile = await this.getActiveProfile();
		const updated = ProfileSchema.parse({
			...profile,
			onboardingCompleted: true,
			updatedAt: this.clock.now().toISOString()
		});
		await this.saveProfileWithExistingProtection(updated);
		await this.updateSummary(updated, await this.ensureIndex());
		return this.withLiveState(updated);
	}
	async deleteProfile(rawRequest) {
		const request = ProfileDeleteRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		if (!index.profiles.find((entry) => entry.profileId === request.profileId)) throw profileError("NOT_FOUND", "errors.profile.notFound");
		if (index.profiles.length <= 1) throw profileError("VALIDATION", "errors.profile.cannotDeleteLast");
		let targetName;
		try {
			targetName = (await this.decryptProfile(request.profileId)).name;
		} catch (cause) {
			if (cause instanceof AppErrorException && cause.appError.code === "PROFILE_LOCKED") throw profileError("PROFILE_LOCKED", "errors.profile.unlockToDelete");
			throw cause;
		}
		if (targetName.trim() !== request.confirmationName.trim()) throw profileError("VALIDATION", "errors.profile.confirmationMismatch");
		await (0, node_fs_promises.rm)(this.profilePath(request.profileId), { force: true }).catch(() => void 0);
		await (0, node_fs_promises.rm)(this.keyPath(request.profileId), { force: true }).catch(() => void 0);
		this.dataKeys.delete(request.profileId);
		this.lastActivity.delete(request.profileId);
		index.profiles = index.profiles.filter((entry) => entry.profileId !== request.profileId);
		index.security = index.security.filter((entry) => entry.profileId !== request.profileId);
		if (index.activeProfileId === request.profileId) index.activeProfileId = index.profiles[0]?.profileId ?? null;
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
		this.logger?.info("profile.deleted");
	}
	async getSecurityState() {
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const meta = this.securityMeta(index, activeId);
		const envelope = await this.readProfileEnvelope(activeId).catch(() => null);
		const pinEnabled = meta.pinEnabled || envelope?.keyProtection.mode === "passphrase";
		return ProfileSecurityStateSchema.parse({
			locked: pinEnabled && !this.dataKeys.has(activeId),
			pinEnabled,
			autoLockMinutes: meta.autoLockMinutes,
			lastUnlockedAt: meta.lastUnlockedAt
		});
	}
	async setLock(rawRequest) {
		const request = ProfileLockSetupRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		const dataKey = await this.getDataKey(activeId, envelope.keyProtection);
		await this.replaceProtectionWithPassphrase(activeId, dataKey, request.secret.value);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: true,
			autoLockMinutes: request.settings.autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		this.logger?.info("profile.lock_enabled");
		return this.getSecurityState();
	}
	async removeLock(rawRequest) {
		const request = ProfileUnlockRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		if (envelope.keyProtection.mode !== "passphrase") {
			await this.setSecurityMeta(index, activeId, {
				pinEnabled: false,
				autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
				lastUnlockedAt: this.clock.now().toISOString()
			});
			return this.getSecurityState();
		}
		const dataKey = await this.unwrapWithSecret(envelope, request.secret.value);
		const keyId = `profile-key-${activeId}`;
		await this.writeKeyFile(activeId, keyId, dataKey);
		const osProtection = {
			mode: "os-key",
			keyId
		};
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		await this.writeEncryptedProfile(profile, dataKey, osProtection, envelope.createdAt);
		this.dataKeys.set(activeId, dataKey);
		this.touch(activeId);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: false,
			autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		this.logger?.info("profile.lock_removed");
		return this.getSecurityState();
	}
	async changeSecret(rawRequest) {
		const request = ProfileChangeSecretRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		if (envelope.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.lockNotConfigured");
		const dataKey = await this.unwrapWithSecret(envelope, request.currentSecret.value);
		const kdf = createKdf();
		const protection = {
			mode: "passphrase",
			kdf,
			wrappedKey: wrapDataKey(await deriveKey(request.nextSecret.value, kdf), dataKey, wrappedKeyAad(activeId))
		};
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		await this.writeEncryptedProfile(profile, dataKey, protection, envelope.createdAt);
		this.dataKeys.set(activeId, dataKey);
		this.touch(activeId);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: true,
			autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		this.logger?.info("profile.secret_changed");
	}
	async lockProfile() {
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const meta = this.securityMeta(index, activeId);
		const envelope = await this.readProfileEnvelope(activeId);
		if (!meta.pinEnabled && envelope.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.lockNotConfigured");
		this.dataKeys.delete(activeId);
		this.lastActivity.delete(activeId);
	}
	async unlockProfile(rawRequest) {
		const request = ProfileUnlockRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		const dataKey = await this.unwrapWithSecret(envelope, request.secret.value);
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		this.dataKeys.set(activeId, dataKey);
		this.touch(activeId);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: true,
			autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		await this.applyLiveState(profile);
		return this.withLiveState(profile);
	}
	async exportProfile(rawRequest) {
		const request = ProfileExportRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		if (request.profileId !== activeId) throw profileError("NOT_FOUND", "errors.profile.exportActiveOnly");
		const profile = await this.getActiveProfile();
		const envelope = await this.readProfileEnvelope(activeId);
		const dataKey = await this.getDataKey(activeId, envelope.keyProtection);
		const kdf = createKdf();
		const protection = {
			mode: "passphrase",
			kdf,
			wrappedKey: wrapDataKey(await deriveKey(request.passphrase, kdf), dataKey, wrappedKeyAad(activeId))
		};
		const payload = encryptAesGcm(dataKey, JSON.stringify(profile), payloadAad(activeId));
		const now = this.clock.now().toISOString();
		const encryptedProfile = ProfileExportEnvelopeSchema.parse({
			format: "postformat-profile-export",
			version: 1,
			exportedAt: now,
			appVersion: this.appVersion,
			encryptedProfile: {
				format: "postformat-profile",
				version: 1,
				profileId: activeId,
				createdAt: envelope.createdAt,
				updatedAt: now,
				keyProtection: protection,
				payload
			}
		});
		if (!this.saveProfileFile) throw profileError("IO", "errors.profile.saveDialogUnavailable");
		const filePath = await this.saveProfileFile(`${safeFileName(profile.name)}-${now.slice(0, 10)}.postformat-profile.json`);
		if (!filePath) throw profileError("CANCELLED", "errors.profile.exportCancelled");
		const serialized = JSON.stringify(encryptedProfile, null, 2);
		await (0, node_fs_promises.writeFile)(filePath, serialized, {
			encoding: "utf8",
			mode: 384
		});
		const info = await (0, node_fs_promises.stat)(filePath);
		this.logger?.info("profile.exported", { sizeBytes: info.size });
		return {
			filePath,
			exportedAt: now,
			sizeBytes: info.size,
			encrypted: true
		};
	}
	async inspectImport(rawRequest) {
		ProfileImportInspectRequestSchema.parse(rawRequest);
		if (!this.pickProfileFile) throw profileError("IO", "errors.profile.openDialogUnavailable");
		const filePath = await this.pickProfileFile();
		if (!filePath) return null;
		let raw;
		try {
			const info = await (0, node_fs_promises.stat)(filePath);
			if (!info.isFile() || info.size > EXPORT_MAX_BYTES) throw new Error("invalid import size");
			raw = JSON.parse(await (0, node_fs_promises.readFile)(filePath, "utf8"));
		} catch {
			throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		}
		const envelope = ProfileExportEnvelopeSchema.safeParse(raw);
		if (!envelope.success) throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		const encrypted = envelope.data.encryptedProfile;
		if (encrypted.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		const dataKey = await this.unwrapWithSecret({
			payload: encrypted.payload,
			keyProtection: encrypted.keyProtection
		}, rawRequest.passphrase);
		let imported;
		try {
			imported = ProfileSchema.parse(JSON.parse(decryptAesGcm(dataKey, encrypted.payload).toString("utf8")));
		} catch {
			throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		}
		if (encrypted.profileId !== imported.id) throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		const owner = await this.currentOwner();
		const warnings = [];
		if (imported.owner.provider !== owner.provider || (imported.owner.subjectId ?? "") !== (owner.subjectId ?? "")) warnings.push("profile.import.warnings.differentAccount");
		const sanitized = this.sanitizeImportedProfile(imported);
		if (this.hadLocalPaths(imported)) warnings.push("profile.import.warnings.localPathsRemoved");
		if (imported.history.length > 0 || imported.tweaks.applied.length > 0) warnings.push("profile.import.warnings.volatileStateCleared");
		const previewId = (0, node_crypto.randomUUID)();
		const warningsSchema = ProfileImportPreviewSchema.shape.warnings;
		const preview = ProfileImportPreviewSchema.parse({
			previewId,
			sourceFileName: node_path.default.basename(filePath).slice(0, 260),
			profileId: imported.id,
			name: imported.name,
			ownerProvider: imported.owner.provider,
			updatedAt: imported.updatedAt,
			themePresetId: imported.appearance.theme.presetId,
			optimizationProfileId: imported.optimizationProfileId,
			appliedTweaksCount: imported.tweaks.applied.length,
			programsCount: imported.programs.selectedPackageIds.length + imported.programs.customPrograms.length,
			gameProfilesCount: imported.games.gameProfiles.length,
			automationRulesCount: imported.automationRules.length,
			warnings: warningsSchema.parse(warnings)
		});
		const now = Date.now();
		for (const [id, pending] of this.pendingImports) if (now - pending.createdAt > 18e5) this.pendingImports.delete(id);
		while (this.pendingImports.size >= 5) {
			const oldest = this.pendingImports.keys().next().value;
			if (typeof oldest !== "string") break;
			this.pendingImports.delete(oldest);
		}
		this.pendingImports.set(previewId, {
			createdAt: now,
			sourceFileName: preview.sourceFileName,
			profile: sanitized
		});
		return preview;
	}
	async applyImport(rawRequest) {
		const request = ProfileImportApplyRequestSchema.parse(rawRequest);
		await this.ensureIndex();
		const pending = this.pendingImports.get(request.previewId);
		if (!pending || Date.now() - pending.createdAt > 18e5) {
			this.pendingImports.delete(request.previewId);
			throw profileError("NOT_FOUND", "errors.profile.importExpired");
		}
		const owner = await this.currentOwner();
		const now = this.clock.now().toISOString();
		let profile;
		if (request.importAsNew) {
			profile = ProfileSchema.parse({
				...pending.profile,
				id: (0, node_crypto.randomUUID)(),
				owner,
				createdAt: now,
				updatedAt: now,
				lastUsedAt: now,
				history: [],
				tweaks: { applied: [] }
			});
			await this.createEncryptedProfile(profile);
		} else {
			const index = await this.ensureIndex();
			const activeId = await this.ensureActiveId(index);
			const existing = await this.decryptProfile(activeId);
			profile = ProfileSchema.parse({
				...pending.profile,
				id: existing.id,
				owner,
				createdAt: existing.createdAt,
				updatedAt: now,
				lastUsedAt: now,
				history: [],
				tweaks: { applied: [] }
			});
			await this.saveProfileWithExistingProtection(profile);
			await this.updateSummary(profile, index);
		}
		await this.applyLiveState(profile);
		this.pendingImports.delete(request.previewId);
		this.logger?.info("profile.imported", { asNew: request.importAsNew });
		return this.withLiveState(profile);
	}
	/** Cópia sem caminhos desta máquina e sem estado operacional local. */
	sanitizeForTransfer(rawProfile) {
		return this.sanitizeImportedProfile(ProfileSchema.parse(rawProfile));
	}
	/** Porta interna usada pelo serviço de nuvem. */
	async importRemoteProfile(rawProfile, mode) {
		const imported = ProfileSchema.parse(rawProfile);
		await this.ensureIndex();
		const owner = await this.currentOwner();
		const now = this.clock.now().toISOString();
		if (mode === "replace") {
			const index = await this.ensureIndex();
			const activeId = await this.ensureActiveId(index);
			const existing = await this.decryptProfile(activeId);
			const profile = ProfileSchema.parse({
				...this.sanitizeImportedProfile(imported),
				id: existing.id,
				owner,
				createdAt: existing.createdAt,
				updatedAt: imported.updatedAt,
				lastUsedAt: now,
				history: [],
				tweaks: { applied: [] }
			});
			await this.saveProfileWithExistingProtection(profile);
			await this.updateSummary(profile, index);
			await this.applyLiveState(profile);
			return this.withLiveState(profile);
		}
		const profile = ProfileSchema.parse({
			...this.sanitizeImportedProfile(imported),
			id: (0, node_crypto.randomUUID)(),
			name: `${imported.name.slice(0, 52)} (remoto)`,
			owner,
			createdAt: now,
			updatedAt: now,
			lastUsedAt: now,
			history: [],
			tweaks: { applied: [] }
		});
		await this.createEncryptedProfile(profile);
		return this.withLiveState(profile);
	}
	/** Usado pelo serviço de conta para exportação LGPD; nunca atravessa o IPC diretamente. */
	async exportAccountData() {
		const index = await this.ensureIndex();
		const profiles = [];
		const lockedProfileNames = [];
		for (const stored of index.profiles) try {
			const envelope = await this.readProfileEnvelope(stored.profileId);
			const dataKey = await this.getDataKey(stored.profileId, envelope.keyProtection);
			profiles.push(this.decryptWithKey(envelope.payload, dataKey));
		} catch {
			lockedProfileNames.push("Perfil bloqueado");
		}
		return {
			exportedAt: this.clock.now().toISOString(),
			profiles,
			lockedProfileNames
		};
	}
	/** Remoção local confirmada pelo serviço de conta. */
	async deleteAllLocalData() {
		await (0, node_fs_promises.rm)(this.directory, {
			recursive: true,
			force: true
		});
		this.index = null;
		this.dataKeys.clear();
		this.lastActivity.clear();
		this.pendingImports.clear();
		this.logger?.warn("profile.all_local_data_deleted");
	}
	async ensureIndex() {
		if (this.index && this.index.profiles.length > 0) {
			if (this.index.activeProfileId !== null && this.index.profiles.some((entry) => entry.profileId === this.index?.activeProfileId)) return this.index;
		}
		if (!this.ensurePromise) this.ensurePromise = this.initializeIndex().finally(() => {
			this.ensurePromise = null;
		});
		return this.ensurePromise;
	}
	async initializeIndex() {
		const index = await this.loadIndex();
		if (index.profiles.length === 0) await this.createDefaultProfile();
		else if (!(index.activeProfileId !== null && index.profiles.some((entry) => entry.profileId === index.activeProfileId))) {
			index.activeProfileId = index.profiles[0]?.profileId ?? null;
			index.updatedAt = this.clock.now().toISOString();
			await this.persistIndex(index);
		}
		if (!this.index) throw profileError("IO", "errors.profile.initializeFailed");
		return this.index;
	}
	async loadIndex() {
		if (this.index) return this.index;
		if (!this.indexLoad) this.indexLoad = this.readIndexFromDisk().then((loaded) => {
			this.index = loaded;
			return loaded;
		}).finally(() => {
			this.indexLoad = null;
		});
		return this.indexLoad;
	}
	async ensureActiveId(index) {
		if (index.activeProfileId) {
			if (index.profiles.some((entry) => entry.profileId === index.activeProfileId)) return index.activeProfileId;
		}
		const first = index.profiles[0]?.profileId;
		if (!first) {
			await this.createDefaultProfile();
			if (!this.index?.activeProfileId) throw profileError("IO", "errors.profile.initializeFailed");
			return this.index.activeProfileId;
		}
		index.activeProfileId = first;
		await this.persistIndex(index);
		return first;
	}
	async createDefaultProfile() {
		if (!this.index) return;
		const owner = await this.currentOwner();
		const now = this.clock.now().toISOString();
		const profile = ProfileSchema.parse({
			schemaVersion: 1,
			id: (0, node_crypto.randomUUID)(),
			owner,
			name: "Meu PC",
			createdAt: now,
			updatedAt: now,
			lastUsedAt: now,
			onboardingCompleted: false,
			optimizationProfileId: "balanced",
			mascot: await this.liveMascotState() ?? void 0,
			achievements: await this.liveAchievementProgress() ?? void 0,
			history: []
		});
		await this.createEncryptedProfile(profile);
		this.logger?.info("profile.default_created");
	}
	async createEncryptedProfile(profile) {
		if (!this.safeStorage.isAvailable()) throw profileError("PERMISSION_DENIED", "errors.profile.safeStorageUnavailable");
		const index = await this.ensureIndexWithoutDefault();
		if (!index.profiles.some((entry) => entry.profileId === profile.id) && index.profiles.length >= 200) throw profileError("VALIDATION", "errors.profile.limitReached");
		const dataKey = createDataKey();
		const keyId = `profile-key-${profile.id}`;
		await this.writeKeyFile(profile.id, keyId, dataKey);
		const protection = {
			mode: "os-key",
			keyId
		};
		await this.writeEncryptedProfile(profile, dataKey, protection, profile.createdAt);
		this.dataKeys.set(profile.id, dataKey);
		this.touch(profile.id);
		index.profiles = [...index.profiles.filter((entry) => entry.profileId !== profile.id), this.storedSummaryFor(profile, dataKey)];
		index.security = [...index.security.filter((entry) => entry.profileId !== profile.id), {
			profileId: profile.id,
			pinEnabled: false,
			autoLockMinutes: 10,
			lastUnlockedAt: this.clock.now().toISOString()
		}];
		index.activeProfileId = profile.id;
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
	}
	async ensureIndexWithoutDefault() {
		return this.loadIndex();
	}
	async readIndexFromDisk() {
		const raw = await readJsonFile(this.indexPath, INDEX_MAX_BYTES).catch(() => null);
		const current = ProfileIndexSchema.safeParse(raw);
		if (current.success) return current.data;
		const legacy = LegacyProfileIndexSchema.safeParse(raw);
		if (legacy.success) {
			const migrated = await this.migrateLegacyIndex(legacy.data);
			await this.persistIndex(migrated);
			this.logger?.info("profile.index_migrated");
			return migrated;
		}
		return {
			schemaVersion: 2,
			activeProfileId: null,
			profiles: [],
			security: [],
			updatedAt: this.clock.now().toISOString()
		};
	}
	async migrateLegacyIndex(legacy) {
		const index = {
			schemaVersion: 2,
			activeProfileId: legacy.activeProfileId,
			profiles: [],
			security: legacy.security,
			updatedAt: legacy.updatedAt
		};
		for (const summary of legacy.summaries) {
			let encryptedSummary = null;
			try {
				const envelope = await this.readProfileEnvelope(summary.id);
				const dataKey = await this.getDataKey(summary.id, envelope.keyProtection);
				const profile = this.decryptWithKey(envelope.payload, dataKey);
				encryptedSummary = this.encryptSummary(this.summaryFor(profile), dataKey);
			} catch {}
			index.profiles.push({
				profileId: summary.id,
				ownerProvider: summary.ownerProvider,
				updatedAt: summary.updatedAt,
				lastUsedAt: summary.lastUsedAt,
				encryptedSummary
			});
		}
		return index;
	}
	async readProfileEnvelope(profileId) {
		const raw = await readJsonFile(this.profilePath(profileId), PROFILE_MAX_BYTES).catch(() => null);
		if (raw === null) throw profileError("NOT_FOUND", "errors.profile.notFound");
		const envelope = EncryptedProfileSchema.safeParse(raw);
		if (!envelope.success || envelope.data.profileId !== profileId) throw profileError("PROFILE_INVALID", "errors.profile.invalidFile");
		return envelope.data;
	}
	async decryptProfile(profileId) {
		const envelope = await this.readProfileEnvelope(profileId);
		const dataKey = await this.getDataKey(profileId, envelope.keyProtection);
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		if (profile.id !== profileId) throw profileError("PROFILE_INVALID", "errors.profile.invalidFile");
		return profile;
	}
	decryptWithKey(payload, dataKey) {
		const raw = decryptAesGcm(dataKey, payload).toString("utf8");
		const profile = ProfileSchema.safeParse(JSON.parse(raw));
		if (!profile.success) throw profileError("PROFILE_INVALID", "errors.profile.invalidFile");
		return profile.data;
	}
	async getDataKey(profileId, protection) {
		const cached = this.dataKeys.get(profileId);
		if (cached) return cached;
		if (protection.mode === "passphrase") throw profileError("PROFILE_LOCKED", "errors.profile.locked");
		const raw = await readJsonFile(this.keyPath(profileId), 8192).catch(() => null);
		const parsed = ProtectedKeyFileSchema.safeParse(raw);
		if (!parsed.success || parsed.data.keyId !== protection.keyId) throw profileError("PROFILE_INVALID", "errors.profile.keyMissing");
		try {
			const decoded = this.safeStorage.decryptString(parsed.data.protectedKey);
			const key = Buffer.from(decoded, "base64");
			if (key.length !== 32) throw new Error("invalid key");
			this.dataKeys.set(profileId, key);
			this.touch(profileId);
			return key;
		} catch {
			throw profileError("PROFILE_INVALID", "errors.profile.keyMissing");
		}
	}
	async unwrapWithSecret(envelope, secret) {
		if (envelope.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.lockNotConfigured");
		try {
			return unwrapDataKey(await deriveKey(secret, envelope.keyProtection.kdf), envelope.keyProtection.wrappedKey);
		} catch {
			throw profileError("PROFILE_INVALID", "errors.profile.invalidSecret");
		}
	}
	async writeEncryptedProfile(profile, dataKey, protection, createdAt) {
		const payload = encryptAesGcm(dataKey, JSON.stringify(profile), payloadAad(profile.id));
		const envelope = {
			format: "postformat-profile",
			version: 1,
			profileId: profile.id,
			createdAt,
			updatedAt: profile.updatedAt,
			keyProtection: protection,
			payload
		};
		await writeJsonAtomic(this.profilePath(profile.id), envelope, this.profilesDirectory);
	}
	async saveProfileWithExistingProtection(profile) {
		const envelope = await this.readProfileEnvelope(profile.id);
		const dataKey = await this.getDataKey(profile.id, envelope.keyProtection);
		await this.writeEncryptedProfile(profile, dataKey, envelope.keyProtection, envelope.createdAt);
	}
	async replaceProtectionWithPassphrase(profileId, dataKey, secret) {
		const envelope = await this.readProfileEnvelope(profileId);
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		const kdf = createKdf();
		const protection = {
			mode: "passphrase",
			kdf,
			wrappedKey: wrapDataKey(await deriveKey(secret, kdf), dataKey, wrappedKeyAad(profileId))
		};
		await this.writeEncryptedProfile(profile, dataKey, protection, envelope.createdAt);
		await (0, node_fs_promises.rm)(this.keyPath(profileId), { force: true }).catch(() => void 0);
		this.dataKeys.set(profileId, dataKey);
	}
	async writeKeyFile(profileId, keyId, dataKey) {
		if (!this.safeStorage.isAvailable()) throw profileError("PERMISSION_DENIED", "errors.profile.safeStorageUnavailable");
		const protectedKey = this.safeStorage.encryptString(dataKey.toString("base64"));
		await writeJsonAtomic(this.keyPath(profileId), ProtectedKeyFileSchema.parse({
			format: "postformat-profile-key",
			version: 1,
			keyId,
			protectedKey
		}), this.keysDirectory);
	}
	async persistIndex(index) {
		const parsed = ProfileIndexSchema.parse(index);
		await writeJsonAtomic(this.indexPath, parsed, this.directory);
		this.index = parsed;
	}
	async updateSummary(profile, index) {
		const dataKey = this.dataKeys.get(profile.id);
		if (!dataKey) throw profileError("PROFILE_LOCKED", "errors.profile.locked");
		index.profiles = [...index.profiles.filter((entry) => entry.profileId !== profile.id), this.storedSummaryFor(profile, dataKey)];
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
	}
	summaryFor(profile) {
		return ProfileSummarySchema.parse({
			id: profile.id,
			name: profile.name,
			ownerProvider: profile.owner.provider,
			optimizationProfileId: profile.optimizationProfileId,
			themePresetId: profile.appearance.theme.presetId,
			updatedAt: profile.updatedAt,
			lastUsedAt: profile.lastUsedAt ?? null
		});
	}
	storedSummaryFor(profile, dataKey) {
		const summary = this.summaryFor(profile);
		return {
			profileId: profile.id,
			ownerProvider: profile.owner.provider,
			updatedAt: summary.updatedAt,
			lastUsedAt: summary.lastUsedAt,
			encryptedSummary: this.encryptSummary(summary, dataKey)
		};
	}
	encryptSummary(summary, dataKey) {
		return encryptAesGcm(dataKey, JSON.stringify({
			...summary,
			active: false,
			locked: false
		}), summaryAad(summary.id));
	}
	async decodeStoredSummary(stored) {
		try {
			const envelope = await this.readProfileEnvelope(stored.profileId);
			const dataKey = await this.getDataKey(stored.profileId, envelope.keyProtection);
			if (stored.encryptedSummary && stored.updatedAt === envelope.updatedAt) try {
				const decoded = JSON.parse(decryptAesGcm(dataKey, stored.encryptedSummary).toString("utf8"));
				const summary = ProfileSummarySchema.safeParse(decoded);
				if (summary.success && summary.data.id === stored.profileId) return {
					summary: summary.data,
					indexChanged: false
				};
			} catch {}
			const profile = this.decryptWithKey(envelope.payload, dataKey);
			const summary = this.summaryFor(profile);
			stored.encryptedSummary = this.encryptSummary(summary, dataKey);
			stored.ownerProvider = summary.ownerProvider;
			stored.updatedAt = summary.updatedAt;
			stored.lastUsedAt = summary.lastUsedAt;
			return {
				summary,
				indexChanged: true
			};
		} catch {
			return {
				summary: this.placeholderSummary(stored),
				indexChanged: false
			};
		}
	}
	placeholderSummary(stored) {
		return ProfileSummarySchema.parse({
			id: stored.profileId,
			name: "Perfil bloqueado",
			ownerProvider: stored.ownerProvider,
			optimizationProfileId: "balanced",
			updatedAt: stored.updatedAt,
			lastUsedAt: stored.lastUsedAt,
			locked: true
		});
	}
	securityMeta(index, profileId) {
		return index.security.find((entry) => entry.profileId === profileId) ?? {
			profileId,
			pinEnabled: false,
			autoLockMinutes: 10,
			lastUnlockedAt: null
		};
	}
	async setSecurityMeta(index, profileId, meta) {
		index.security = [...index.security.filter((entry) => entry.profileId !== profileId), {
			profileId,
			...meta
		}];
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
	}
	async currentOwner() {
		try {
			return await this.auth.getOwner();
		} catch {
			return { provider: "local" };
		}
	}
	async liveMascotState() {
		if (!this.mascot) return null;
		try {
			return await this.mascot.getState();
		} catch {
			return null;
		}
	}
	async liveAchievementProgress() {
		if (!this.achievements) return null;
		try {
			return await this.achievements.getProgress();
		} catch {
			return null;
		}
	}
	async withLiveState(profile) {
		const mascot = await this.liveMascotState();
		const achievements = await this.liveAchievementProgress();
		return ProfileSchema.parse({
			...profile,
			...mascot ? { mascot } : {},
			...achievements ? { achievements } : {}
		});
	}
	async applyLiveState(profile) {
		if (this.mascot) await this.mascot.replaceState(profile.mascot).catch(() => this.logger?.warn("profile.mascot_apply_failed"));
		if (this.achievements) await this.achievements.replaceProgress(profile.achievements).catch(() => this.logger?.warn("profile.achievements_apply_failed"));
	}
	async saveCurrentLiveState() {
		const index = await this.ensureIndex();
		const activeId = index.activeProfileId;
		if (!activeId || !this.dataKeys.has(activeId)) return;
		const current = await this.decryptProfile(activeId);
		const mascot = await this.liveMascotState();
		const achievements = await this.liveAchievementProgress();
		const updated = ProfileSchema.parse({
			...current,
			...mascot ? { mascot } : {},
			...achievements ? { achievements } : {},
			updatedAt: this.clock.now().toISOString()
		});
		await this.saveProfileWithExistingProtection(updated);
		await this.updateSummary(updated, index);
	}
	hadLocalPaths(profile) {
		return Boolean(profile.appearance.background.imagePath || profile.appearance.identity.avatar.localPath || profile.appearance.identity.banner.localPath || profile.backup.destination || profile.backup.selection.includePaths.length > 0);
	}
	sanitizeImportedProfile(profile) {
		const avatar = profile.appearance.identity.avatar.source === "local" ? {
			...profile.appearance.identity.avatar,
			source: "initials",
			localPath: null
		} : {
			...profile.appearance.identity.avatar,
			localPath: null
		};
		const banner = profile.appearance.identity.banner.source === "local" ? {
			...profile.appearance.identity.banner,
			source: "gradient",
			localPath: null
		} : {
			...profile.appearance.identity.banner,
			localPath: null
		};
		const background = profile.appearance.background.kind === "image" ? {
			...profile.appearance.background,
			kind: "gradient",
			imagePath: null
		} : {
			...profile.appearance.background,
			imagePath: null
		};
		return ProfileSchema.parse({
			...profile,
			appearance: {
				...profile.appearance,
				background,
				identity: {
					...profile.appearance.identity,
					avatar,
					banner
				}
			},
			backup: {
				...profile.backup,
				destination: null,
				selection: {
					...profile.backup.selection,
					includePaths: []
				}
			},
			history: [],
			tweaks: { applied: [] }
		});
	}
	touch(profileId) {
		this.lastActivity.set(profileId, this.clock.now().getTime());
	}
	enforceAutoLock() {
		if (!this.index) return;
		const activeId = this.index.activeProfileId;
		if (!activeId || !this.dataKeys.has(activeId)) return;
		const meta = this.securityMeta(this.index, activeId);
		if (!meta.pinEnabled) return;
		const last = this.lastActivity.get(activeId) ?? 0;
		if (this.clock.now().getTime() - last > meta.autoLockMinutes * 6e4) {
			this.dataKeys.delete(activeId);
			this.lastActivity.delete(activeId);
			this.logger?.info("profile.auto_locked");
		}
	}
	profilePath(profileId) {
		return node_path.default.join(this.profilesDirectory, `${profileId}.json`);
	}
	keyPath(profileId) {
		return node_path.default.join(this.keysDirectory, `${profileId}.json`);
	}
};
var HELPER_PIPE_PREFIX = "\\\\.\\pipe\\postformat-helper-";
var HELPER_SESSION_DIRECTORY_NAME = "helper-sessions";
var HelperTokenSchema = zod.z.string().length(43).regex(/^[A-Za-z0-9_-]{43}$/, "Token de sessão inválido");
var HelperPipeNameSchema = zod.z.string().max(128).regex(/^\\\\\.\\pipe\\postformat-helper-[a-f0-9]{32}$/, "Nome de pipe do helper inválido");
var HelperSessionSchema = zod.z.object({
	version: zod.z.literal(1),
	protocol: zod.z.literal(1),
	pipeName: HelperPipeNameSchema,
	token: HelperTokenSchema,
	createdAt: IsoDateTimeSchema,
	expiresAt: IsoDateTimeSchema,
	appVersion: SemverSchema
}).strict();
var HelperHelloRequestSchema = zod.z.object({
	type: zod.z.literal("hello"),
	protocol: zod.z.literal(1),
	token: HelperTokenSchema
}).strict();
var HelperExecuteRequestSchema = zod.z.object({
	type: zod.z.literal("execute"),
	requestId: UuidSchema,
	operation: TweakOperationSchema,
	dryRun: zod.z.boolean().prefault(false)
}).strict();
var HelperPingRequestSchema = zod.z.object({
	type: zod.z.literal("ping"),
	requestId: UuidSchema
}).strict();
/**
* Ação privilegiada fixa: não recebe descrição, namespace, caminho nem
* qualquer texto do renderer/catálogo. O helper define o comando internamente.
*/
var HelperCreateRestorePointRequestSchema = zod.z.object({
	type: zod.z.literal("create-restore-point"),
	requestId: UuidSchema,
	dryRun: zod.z.boolean().prefault(false)
}).strict();
var HelperShutdownRequestSchema = zod.z.object({
	type: zod.z.literal("shutdown"),
	requestId: UuidSchema
}).strict();
var HelperRequestSchema = zod.z.discriminatedUnion("type", [
	HelperHelloRequestSchema,
	HelperExecuteRequestSchema,
	HelperPingRequestSchema,
	HelperCreateRestorePointRequestSchema,
	HelperShutdownRequestSchema
]);
var HelperHelloResponseSchema = zod.z.object({
	type: zod.z.literal("hello-ok"),
	protocol: zod.z.literal(1),
	helperPid: zod.z.number().int().positive(),
	startedAt: IsoDateTimeSchema,
	inactivityMs: zod.z.number().int().positive()
}).strict();
var HelperCommandReportSchema = zod.z.object({
	purpose: zod.z.string().min(1).max(160),
	executable: AllowedExecutableSchema,
	requiresElevation: zod.z.boolean(),
	planned: zod.z.boolean(),
	exitCode: zod.z.number().int().nullable()
}).strict();
var HelperExecuteResultSchema = zod.z.object({
	type: zod.z.literal("execute-result"),
	requestId: UuidSchema,
	success: zod.z.boolean(),
	dryRun: zod.z.boolean(),
	commands: zod.z.array(HelperCommandReportSchema).max(64),
	error: AppErrorSchema.nullable(),
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema
}).strict();
var HelperPongSchema = zod.z.object({
	type: zod.z.literal("pong"),
	requestId: UuidSchema,
	helperPid: zod.z.number().int().positive()
}).strict();
var HelperRestorePointResultSchema = zod.z.object({
	type: zod.z.literal("restore-point-result"),
	requestId: UuidSchema,
	success: zod.z.boolean(),
	dryRun: zod.z.boolean(),
	error: AppErrorSchema.nullable(),
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema
}).strict();
var HelperShutdownAckSchema = zod.z.object({
	type: zod.z.literal("shutdown-ok"),
	requestId: UuidSchema
}).strict();
var HelperResponseSchema = zod.z.union([
	HelperHelloResponseSchema,
	HelperExecuteResultSchema,
	HelperPongSchema,
	HelperRestorePointResultSchema,
	HelperShutdownAckSchema
]);
var HelperStatusStateSchema = zod.z.enum([
	"not-started",
	"starting",
	"ready",
	"error",
	"stopped"
]);
var HelperStatusSchema = zod.z.object({
	state: HelperStatusStateSchema,
	protocolVersion: zod.z.number().int().positive(),
	helperPid: zod.z.number().int().positive().nullable(),
	startedAt: IsoDateTimeSchema.nullable(),
	lastError: AppErrorSchema.nullable()
}).strict();
// src/main/helper/helperConnection.ts
var MAX_QUEUED_RESPONSES = 16;
function connectionClosedError() {
	return new AppErrorException(createAppError({
		code: "HELPER_UNAVAILABLE",
		messageKey: "errors.helper.connectionClosed",
		retryable: true
	}));
}
/**
* Framing JSON-lines do lado do main. As requisições são serializadas pelo
* HelperClient; ainda assim, o leitor mantém uma fila pequena de respostas.
*/
var HelperConnection = class {
	socket;
	onClosed;
	buffer = "";
	pending = null;
	queued = [];
	closed = false;
	closeNotified = false;
	constructor(socket, onClosed) {
		this.socket = socket;
		this.onClosed = onClosed;
		socket.setEncoding("utf8");
		socket.setNoDelay(true);
		socket.on("data", (chunk) => this.handleData(chunk));
		socket.on("error", () => this.close());
		socket.on("close", () => this.close());
	}
	isOpen() {
		return !this.closed && !this.socket.destroyed && this.socket.writable;
	}
	async send(request) {
		const parsed = HelperRequestSchema.safeParse(request);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "INTERNAL",
			messageKey: "errors.helper.invalidProtocolMessage",
			retryable: false
		}));
		if (!this.isOpen()) throw connectionClosedError();
		const payload = `${JSON.stringify(parsed.data)}\n`;
		await new Promise((resolve, reject) => {
			this.socket.write(payload, (error) => {
				if (error) {
					reject(connectionClosedError());
					return;
				}
				resolve();
			});
		});
	}
	nextResponse(timeoutMs) {
		if (this.queued.length > 0) {
			const response = this.queued.shift();
			if (response) return Promise.resolve(response);
		}
		if (this.closed || !this.isOpen()) return Promise.reject(connectionClosedError());
		if (this.pending) return Promise.reject(connectionClosedError());
		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				if (this.pending?.timer !== timer) return;
				this.pending = null;
				reject(new AppErrorException(createAppError({
					code: "TIMEOUT",
					messageKey: "errors.helper.responseTimeout",
					retryable: true
				})));
				this.close();
			}, timeoutMs);
			this.pending = {
				resolve,
				reject,
				timer
			};
		});
	}
	close() {
		if (this.closed && this.closeNotified) return;
		this.closed = true;
		if (this.pending) {
			clearTimeout(this.pending.timer);
			this.pending.reject(connectionClosedError());
			this.pending = null;
		}
		this.queued = [];
		if (!this.socket.destroyed) this.socket.destroy();
		if (!this.closeNotified) {
			this.closeNotified = true;
			this.onClosed?.();
		}
	}
	handleData(chunk) {
		if (this.closed) return;
		this.buffer += chunk;
		if (Buffer.byteLength(this.buffer, "utf8") > 1048576) {
			this.close();
			return;
		}
		let newlineIndex = this.buffer.indexOf("\n");
		while (newlineIndex >= 0) {
			const line = this.buffer.slice(0, newlineIndex).replace(/\r$/, "");
			this.buffer = this.buffer.slice(newlineIndex + 1);
			if (line.trim().length > 0) this.handleLine(line);
			newlineIndex = this.buffer.indexOf("\n");
		}
	}
	handleLine(line) {
		let json;
		try {
			json = JSON.parse(line);
		} catch {
			this.close();
			return;
		}
		const parsed = HelperResponseSchema.safeParse(json);
		if (!parsed.success) {
			this.close();
			return;
		}
		if (this.pending) {
			const pending = this.pending;
			this.pending = null;
			clearTimeout(pending.timer);
			pending.resolve(parsed.data);
			return;
		}
		if (this.queued.length >= MAX_QUEUED_RESPONSES) {
			this.close();
			return;
		}
		this.queued.push(parsed.data);
	}
};
// src/main/helper/helperSession.ts
function resolveHelperRuntimePaths(options) {
	if (options.isPackaged) return {
		helperScriptPath: node_path.default.join(options.resourcesPath, "helper", "helper.cjs"),
		launcherScriptPath: node_path.default.join(options.resourcesPath, "scripts", "launch-helper.ps1")
	};
	return {
		helperScriptPath: node_path.default.join(options.appPath, "dist", "helper", "helper.cjs"),
		launcherScriptPath: node_path.default.join(options.appPath, "dist", "scripts", "launch-helper.ps1")
	};
}
async function assertHelperRuntimeFiles(paths) {
	for (const filePath of [paths.helperScriptPath, paths.launcherScriptPath]) {
		if (!node_path.default.isAbsolute(filePath)) throw helperFileError();
		try {
			await (0, node_fs_promises.access)(filePath);
		} catch {
			throw helperFileError();
		}
	}
}
function helperFileError() {
	return new AppErrorException(createAppError({
		code: "HELPER_UNAVAILABLE",
		messageKey: "errors.helper.filesMissing",
		retryable: false
	}));
}
async function createHelperSession(userDataPath, appVersion) {
	const sessionDirectory = node_path.default.join(userDataPath, HELPER_SESSION_DIRECTORY_NAME);
	await (0, node_fs_promises.mkdir)(sessionDirectory, {
		recursive: true,
		mode: 448
	});
	const token = (0, node_crypto.randomBytes)(32).toString("base64url");
	const pipeName = `${HELPER_PIPE_PREFIX}${(0, node_crypto.randomBytes)(16).toString("hex")}`;
	const fileName = `session-${(0, node_crypto.randomBytes)(16).toString("hex")}.json`;
	const filePath = node_path.default.join(sessionDirectory, fileName);
	const createdAt = /* @__PURE__ */ new Date();
	const expiresAt = new Date(createdAt.getTime() + 3e5);
	const session = HelperSessionSchema.parse({
		version: 1,
		protocol: 1,
		pipeName,
		token,
		createdAt: createdAt.toISOString(),
		expiresAt: expiresAt.toISOString(),
		appVersion
	});
	await (0, node_fs_promises.writeFile)(filePath, JSON.stringify(session), {
		encoding: "utf8",
		mode: 384,
		flag: "wx"
	});
	return {
		session,
		filePath
	};
}
async function removeHelperSessionFile(filePath) {
	await (0, node_fs_promises.rm)(filePath, { force: true }).catch(() => void 0);
}
/**
* A execução externa usa `execFile` com array de argumentos; o único ponto de
* elevação é o script fixo launch-helper.ps1. Nenhum dado do usuário entra nele.
*/
function resolveWindowsPowerShell() {
	return node_path.default.join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
}
async function launchElevatedHelper(options) {
	await new Promise((resolve, reject) => {
		(0, node_child_process.execFile)(resolveWindowsPowerShell(), [
			"-NoProfile",
			"-NonInteractive",
			"-ExecutionPolicy",
			"Bypass",
			"-File",
			options.launcherScriptPath,
			"-HelperExe",
			options.helperExecutablePath,
			"-HelperScript",
			options.helperScriptPath,
			"-SessionFile",
			options.sessionFilePath
		], {
			windowsHide: true,
			timeout: 12e4,
			maxBuffer: 65536,
			encoding: "utf8"
		}, (error) => {
			if (!error) {
				resolve();
				return;
			}
			if (error.killed) {
				reject(new AppErrorException(createAppError({
					code: "HELPER_UNAVAILABLE",
					messageKey: "errors.helper.launchTimedOut",
					retryable: true
				})));
				return;
			}
			if (error.code === 5) {
				reject(new AppErrorException(createAppError({
					code: "UAC_CANCELLED",
					messageKey: "errors.helper.uacCancelled",
					retryable: true
				})));
				return;
			}
			reject(new AppErrorException(createAppError({
				code: "HELPER_UNAVAILABLE",
				messageKey: "errors.helper.launchFailed",
				retryable: true
			})));
		});
	});
}
// src/main/helper/helperClient.ts
var CONNECT_TIMEOUT_MS = 3e4;
var HANDSHAKE_TIMEOUT_MS = 15e3;
var REQUEST_TIMEOUT_MS = 3e5;
var RESTORE_POINT_TIMEOUT_MS = 6e5;
var SHUTDOWN_TIMEOUT_MS = 1500;
function delay(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
function helperError(messageKey, retryable = true) {
	return new AppErrorException(createAppError({
		code: "HELPER_UNAVAILABLE",
		messageKey,
		retryable
	}));
}
/**
* Cliente do helper elevado. Ele NÃO inicia o helper no boot: só em
* `executeOperation`, quando houver uma operação privilegiada real.
* O renderer não tem acesso a este método na Fase 1.
*/
var HelperClient = class {
	options;
	runtimePaths;
	status = {
		state: "not-started",
		protocolVersion: 1,
		helperPid: null,
		startedAt: null,
		lastError: null
	};
	connection = null;
	starting = null;
	requestChain = Promise.resolve();
	shuttingDown = false;
	constructor(options) {
		this.options = options;
		this.runtimePaths = resolveHelperRuntimePaths({
			isPackaged: options.isPackaged,
			resourcesPath: options.resourcesPath,
			appPath: options.appPath
		});
	}
	getStatus() {
		const status = HelperStatusSchema.parse(this.status);
		return {
			...status,
			lastError: status.lastError ? {
				...status.lastError,
				params: { ...status.lastError.params }
			} : null
		};
	}
	async ensureStarted() {
		if (this.status.state === "ready" && this.connection?.isOpen()) return this.getStatus();
		if (this.starting) {
			await this.starting;
			return this.getStatus();
		}
		this.starting = this.startInternal();
		try {
			await this.starting;
		} finally {
			this.starting = null;
		}
		return this.getStatus();
	}
	executeOperation(operation, options = {}) {
		const task = this.requestChain.then(() => this.executeOperationInternal(operation, options));
		this.requestChain = task.then(() => void 0, () => void 0);
		return task;
	}
	/**
	* Ação fixa do helper, sem dados controlados pelo catálogo. Só deve ser
	* chamada pelo serviço de ponto de restauração antes de um apply real.
	*/
	createRestorePoint() {
		const task = this.requestChain.then(() => this.createRestorePointInternal());
		this.requestChain = task.then(() => void 0, () => void 0);
		return task;
	}
	async shutdown(timeoutMs = SHUTDOWN_TIMEOUT_MS) {
		this.shuttingDown = true;
		if (this.starting) await Promise.race([this.starting.catch(() => void 0), delay(timeoutMs)]);
		const connection = this.connection;
		this.connection = null;
		if (connection?.isOpen()) try {
			const requestId = (0, node_crypto.randomUUID)();
			await connection.send({
				type: "shutdown",
				requestId
			});
			const response = await connection.nextResponse(timeoutMs);
			if (response.type !== "shutdown-ok" || response.requestId !== requestId) connection.close();
		} catch {
			connection.close();
		}
		if (this.status.state !== "not-started") this.setStatus({
			...this.status,
			state: "stopped",
			helperPid: null,
			startedAt: null
		});
	}
	async startInternal() {
		if (this.shuttingDown) throw helperError("errors.helper.shuttingDown", false);
		this.setStatus({
			state: "starting",
			protocolVersion: 1,
			helperPid: null,
			startedAt: null,
			lastError: null
		});
		let connection = null;
		try {
			await assertHelperRuntimeFiles(this.runtimePaths);
			const created = await createHelperSession(this.options.userDataPath, this.options.appVersion);
			try {
				await launchElevatedHelper({
					launcherScriptPath: this.runtimePaths.launcherScriptPath,
					helperExecutablePath: process.execPath,
					helperScriptPath: this.runtimePaths.helperScriptPath,
					sessionFilePath: created.filePath
				});
				connection = new HelperConnection(await this.connectWithRetry(created.session.pipeName), () => this.handleConnectionClosed(connection));
				this.connection = connection;
				await connection.send({
					type: "hello",
					protocol: 1,
					token: created.session.token
				});
				const helloResponse = await connection.nextResponse(HANDSHAKE_TIMEOUT_MS);
				const hello = HelperHelloResponseSchema.safeParse(helloResponse);
				if (!hello.success || hello.data.type !== "hello-ok") throw helperError("errors.helper.handshakeFailed");
				if (!connection.isOpen()) throw helperError("errors.helper.handshakeFailed");
				this.applyHello(hello.data);
				this.options.logger.info("helper.start_ready");
			} finally {
				await removeHelperSessionFile(created.filePath);
			}
		} catch (cause) {
			connection?.close();
			this.connection = null;
			const appError = toAppError(cause, "errors.helper.startFailed");
			this.setStatus({
				state: "error",
				protocolVersion: 1,
				helperPid: null,
				startedAt: null,
				lastError: appError
			});
			this.options.logger.warn("helper.start_failed", { errorCode: appError.code });
			throw new AppErrorException(appError);
		}
	}
	applyHello(hello) {
		this.status = {
			state: "ready",
			protocolVersion: hello.protocol,
			helperPid: hello.helperPid,
			startedAt: hello.startedAt,
			lastError: null
		};
	}
	async executeOperationInternal(operation, options) {
		const security = validateOperationSecurity(operation);
		if (!security.allowed) throw new AppErrorException(createAppError({
			code: "BLOCKED",
			messageKey: security.messageKey,
			params: { kind: operation.kind },
			retryable: false
		}));
		await this.ensureStarted();
		const connection = this.connection;
		if (!connection?.isOpen()) throw helperError("errors.helper.connectionClosed");
		const requestId = (0, node_crypto.randomUUID)();
		await connection.send({
			type: "execute",
			requestId,
			operation,
			dryRun: options.dryRun === true
		});
		const rawResponse = await connection.nextResponse(REQUEST_TIMEOUT_MS);
		const parsed = HelperExecuteResultSchema.safeParse(rawResponse);
		if (!parsed.success || parsed.data.requestId !== requestId) {
			this.options.logger.warn("helper.invalid_response");
			throw helperError("errors.helper.invalidResponse");
		}
		return parsed.data;
	}
	async createRestorePointInternal() {
		await this.ensureStarted();
		const connection = this.connection;
		if (!connection?.isOpen()) throw helperError("errors.helper.connectionClosed");
		const requestId = (0, node_crypto.randomUUID)();
		await connection.send({
			type: "create-restore-point",
			requestId,
			dryRun: false
		});
		const rawResponse = await connection.nextResponse(RESTORE_POINT_TIMEOUT_MS);
		const parsed = HelperRestorePointResultSchema.safeParse(rawResponse);
		if (!parsed.success || parsed.data.requestId !== requestId) {
			this.options.logger.warn("helper.invalid_response");
			throw helperError("errors.helper.invalidResponse");
		}
		return parsed.data;
	}
	handleConnectionClosed(connection) {
		if (this.connection !== connection) return;
		this.connection = null;
		if (this.status.state === "ready" && !this.shuttingDown) {
			this.setStatus({
				state: "stopped",
				protocolVersion: 1,
				helperPid: null,
				startedAt: null,
				lastError: null
			});
			this.options.logger.info("helper.connection_closed");
		}
	}
	async connectWithRetry(pipeName) {
		const deadline = Date.now() + CONNECT_TIMEOUT_MS;
		let lastError = null;
		while (Date.now() < deadline) try {
			return await this.tryConnect(pipeName);
		} catch (cause) {
			lastError = cause;
			await delay(250);
		}
		this.options.logger.warn("helper.connect_timeout");
		if (lastError instanceof Error) throw helperError("errors.helper.connectFailed");
		throw helperError("errors.helper.connectFailed");
	}
	tryConnect(pipeName) {
		return new Promise((resolve, reject) => {
			const socket = node_net.default.createConnection({ path: pipeName });
			const handleError = () => {
				socket.destroy();
				reject(helperError("errors.helper.connectFailed"));
			};
			socket.once("error", handleError);
			socket.once("connect", () => {
				socket.off("error", handleError);
				resolve(socket);
			});
		});
	}
	setStatus(status) {
		this.status = status;
	}
};
// src/shared/network.ts
/**
* DIAGNÓSTICO E AJUSTES DE REDE
* -----------------------------------------------------------------------------
* O teste de latência mostra o resultado real, inclusive quando piora.
* Senhas de Wi-Fi nunca são lidas, exibidas ou incluídas em backups.
*/
var NetworkAdapterStatusSchema = zod.z.enum([
	"up",
	"down",
	"disconnected",
	"unknown"
]);
var DnsModeSchema = zod.z.enum(["automatic", "static"]);
zod.z.object({
	interfaceGuid: GuidSchema,
	interfaceIndex: zod.z.number().int().nonnegative(),
	name: zod.z.string().min(1).max(160),
	description: zod.z.string().max(240),
	kind: NetworkInterfaceKindSchema,
	status: NetworkAdapterStatusSchema,
	isActive: zod.z.boolean(),
	ipv4Addresses: zod.z.array(IpAddressSchema).max(8).prefault([]),
	dnsMode: DnsModeSchema,
	dnsServers: zod.z.array(IpAddressSchema).max(8).prefault([]),
	speedMbps: zod.z.number().nonnegative().nullable().prefault(null),
	wifiSsid: zod.z.string().max(32).nullable().prefault(null)
}).strict();
zod.z.object({
	registryKeyword: zod.z.string().min(1).max(128),
	displayName: zod.z.string().min(1).max(160),
	displayValue: zod.z.string().max(200),
	possibleValues: zod.z.array(zod.z.string().max(200)).max(32).prefault([])
}).strict();
var DnsProviderIdSchema = zod.z.enum([
	"automatic",
	"cloudflare",
	"google",
	"quad9"
]);
zod.z.object({
	id: zod.z.enum([
		"cloudflare",
		"google",
		"quad9"
	]),
	labelKey: I18nKeySchema,
	ipv4: zod.z.array(Ipv4Schema).min(1).max(2),
	ipv6: zod.z.array(Ipv6Schema).max(2).prefault([])
}).strict();
zod.z.object({
	interfaceGuid: GuidSchema,
	providerId: DnsProviderIdSchema
}).strict();
var LatencyTargetIdSchema = zod.z.enum([
	"gateway",
	"cloudflare",
	"google",
	"quad9"
]);
var LatencyTestRequestSchema = zod.z.object({
	targets: zod.z.array(LatencyTargetIdSchema).min(1).max(4).refine((targets) => new Set(targets).size === targets.length, "Alvo duplicado").prefault([
		"gateway",
		"cloudflare",
		"google",
		"quad9"
	]),
	pingCount: zod.z.number().int().min(4).max(20).prefault(10),
	intervalMs: zod.z.number().int().min(200).max(2e3).prefault(500)
}).strict();
var PingTargetResultSchema = zod.z.object({
	targetId: LatencyTargetIdSchema,
	host: zod.z.string().max(255),
	sent: zod.z.number().int().nonnegative(),
	received: zod.z.number().int().nonnegative(),
	lossPercent: zod.z.number().min(0).max(100),
	minMs: zod.z.number().nonnegative().nullable(),
	avgMs: zod.z.number().nonnegative().nullable(),
	maxMs: zod.z.number().nonnegative().nullable(),
	jitterMs: zod.z.number().nonnegative().nullable(),
	samplesMs: zod.z.array(zod.z.number().nonnegative().nullable()).max(32).prefault([]),
	errorKey: I18nKeySchema.optional()
}).strict();
var LatencyTestResultSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	id: UuidSchema,
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema,
	targets: zod.z.array(PingTargetResultSchema),
	averageMs: zod.z.number().nonnegative().nullable(),
	jitterMs: zod.z.number().nonnegative().nullable(),
	lossPercent: zod.z.number().min(0).max(100)
}).strict();
var LatencyComparisonVerdictSchema = zod.z.enum([
	"improved",
	"worse",
	"unchanged",
	"unknown"
]);
zod.z.object({
	currentResultId: UuidSchema,
	previousResultId: UuidSchema.nullable(),
	averageDeltaMs: zod.z.number().nullable(),
	jitterDeltaMs: zod.z.number().nullable(),
	lossDeltaPercent: zod.z.number().nullable(),
	verdict: LatencyComparisonVerdictSchema
}).strict();
zod.z.object({
	flushDns: zod.z.boolean().prefault(true),
	resetWinsock: zod.z.boolean().prefault(false),
	resetTcpIp: zod.z.boolean().prefault(false),
	disableTeredo: zod.z.boolean().prefault(false),
	confirmedWarning: zod.z.boolean().prefault(false)
}).strict().superRefine((value, context) => {
	if ((value.resetWinsock || value.resetTcpIp || value.disableTeredo) && !value.confirmedWarning) context.addIssue({
		code: zod.z.ZodIssueCode.custom,
		message: "Reset avançado exige confirmação explícita do aviso"
	});
});
var DnsCacheFlushResultSchema = zod.z.object({
	success: zod.z.boolean(),
	messageKey: I18nKeySchema
}).strict();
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
// src/shared/ipc-channels.ts
var IPC_CHANNELS = {
	appGetInfo: "app:get-info",
	appSetLocale: "app:set-locale",
	appOpenExternal: "app:open-external",
	appShowMain: "app:show-main",
	logsExport: "logs:export",
	helperGetStatus: "helper:get-status",
	tweaksList: "tweaks:list",
	tweaksCheck: "tweaks:check",
	tweaksCheckAll: "tweaks:check-all",
	tweaksPreview: "tweaks:preview",
	tweaksApply: "tweaks:apply",
	tweaksRevert: "tweaks:revert",
	tweaksDetectDrift: "tweaks:detect-drift",
	tweaksHistory: "tweaks:history",
	tweaksExportRecovery: "tweaks:export-recovery",
	tweaksUndoBatch: "tweaks:undo-batch",
	tweaksUndoAll: "tweaks:undo-all",
	hardwareDetect: "hardware:detect",
	hardwareGetCached: "hardware:get-cached",
	recommendationGetScore: "recommendation:get-score",
	recommendationGetPlan: "recommendation:get-plan",
	recommendationGetProfiles: "recommendation:get-profiles",
	recommendationApplySmart: "recommendation:apply-smart",
	networkRunLatencyTest: "network:run-latency-test",
	networkGetLatencyHistory: "network:get-latency-history",
	networkCompareLatency: "network:compare-latency",
	networkFlushDns: "network:flush-dns",
	catalogGetView: "catalog:get-view",
	catalogRefresh: "catalog:refresh",
	catalogGetChangelog: "catalog:get-changelog",
	catalogGetThemes: "catalog:get-themes",
	catalogGetKillSwitches: "catalog:get-kill-switches",
	trayGetSettings: "tray:get-settings",
	trayUpdateSettings: "tray:update-settings",
	overlayGetSettings: "overlay:get-settings",
	overlayUpdateSettings: "overlay:update-settings",
	overlayGetMetrics: "overlay:get-metrics",
	dialogsPickDirectory: "dialogs:pick-directory",
	dialogsPickFiles: "dialogs:pick-files",
	wingetGetStatus: "winget:get-status",
	wingetEnsureAppInstaller: "winget:ensure-app-installer",
	wingetGetCatalog: "winget:get-catalog",
	wingetGetInstalled: "winget:get-installed",
	wingetGetUpgrades: "winget:get-upgrades",
	wingetStartInstall: "winget:start-install",
	wingetStartUpgrade: "winget:start-upgrade",
	wingetGetJob: "winget:get-job",
	wingetCancel: "winget:cancel",
	peripheralsList: "peripherals:list",
	peripheralsSuggest: "peripherals:suggest",
	peripheralsInstall: "peripherals:install",
	peripheralsOpenPage: "peripherals:open-page",
	peripheralsAddCustom: "peripherals:add-custom",
	peripheralsRemoveCustom: "peripherals:remove-custom",
	backupGetPresets: "backup:get-presets",
	backupPreview: "backup:preview",
	backupStart: "backup:start",
	backupGetJob: "backup:get-job",
	backupCancel: "backup:cancel",
	backupGetHistory: "backup:get-history",
	backupVerify: "backup:verify",
	backupGetManifest: "backup:get-manifest",
	backupRestore: "backup:restore",
	gamesScan: "games:scan",
	gamesGetLibrary: "games:get-library",
	gamesAddManual: "games:add-manual",
	gamesRemove: "games:remove",
	savesGetManifest: "saves:get-manifest",
	savesDetect: "saves:detect",
	savesGetLast: "saves:get-last",
	vaultGetState: "vault:get-state",
	vaultCreate: "vault:create",
	vaultUnlock: "vault:unlock",
	vaultLock: "vault:lock",
	vaultList: "vault:list",
	vaultGetEntry: "vault:get-entry",
	vaultSaveEntry: "vault:save-entry",
	vaultDeleteEntry: "vault:delete-entry",
	vaultChangeSecret: "vault:change-secret",
	vaultUpdateSettings: "vault:update-settings",
	checklistGet: "checklist:get",
	checklistUpdate: "checklist:update",
	restoreStart: "restore:start",
	restoreGetState: "restore:get-state",
	restoreRunStep: "restore:run-step",
	restoreSkipStep: "restore:skip-step",
	restoreSetAutomatic: "restore:set-automatic",
	restoreGuide: "restore:get-guide",
	restoreGenerateUnattend: "restore:generate-unattend",
	restoreGenerateReport: "restore:generate-report",
	restoreReset: "restore:reset",
	healthGetOverview: "health:get-overview",
	healthGetDiskHealth: "health:get-disk-health",
	healthGetTemperatures: "health:get-temperatures",
	healthGetBattery: "health:get-battery",
	healthGetBootHistory: "health:get-boot-history",
	healthGetBluescreens: "health:get-bluescreens",
	healthGenerateReport: "health:generate-report",
	processesList: "processes:list",
	processesTerminate: "processes:terminate",
	processesKnowledge: "processes:knowledge",
	storageAnalyze: "storage:analyze",
	storagePreviewCleanup: "storage:preview-cleanup",
	storageRunCleanup: "storage:run-cleanup",
	storageFindDuplicates: "storage:find-duplicates",
	storageRecycleDuplicates: "storage:recycle-duplicates",
	uninstallerListInstalled: "uninstaller:list-installed",
	uninstallerUninstall: "uninstaller:uninstall",
	uninstallerScanLeftovers: "uninstaller:scan-leftovers",
	uninstallerRemoveLeftovers: "uninstaller:remove-leftovers",
	maintenanceGetSchedule: "maintenance:get-schedule",
	maintenanceUpdateSchedule: "maintenance:update-schedule",
	maintenanceRunNow: "maintenance:run-now",
	maintenanceGetLastRun: "maintenance:get-last-run",
	gameBoosterGetSettings: "game-booster:get-settings",
	gameBoosterUpdateSettings: "game-booster:update-settings",
	gameBoosterGetProfiles: "game-booster:get-profiles",
	gameBoosterSaveProfile: "game-booster:save-profile",
	gameBoosterDeleteProfile: "game-booster:delete-profile",
	gameBoosterGetActiveSession: "game-booster:get-active-session",
	gameBoosterGetOverlayMetrics: "game-booster:get-overlay-metrics",
	automationListRules: "automation:list-rules",
	automationSaveRule: "automation:save-rule",
	automationDeleteRule: "automation:delete-rule",
	automationSetRuleEnabled: "automation:set-rule-enabled",
	automationGetContext: "automation:get-context",
	automationEvaluate: "automation:evaluate",
	automationApplyRule: "automation:apply-rule",
	mascotGetState: "mascot:get-state",
	mascotGetAccessories: "mascot:get-accessories",
	mascotUpdateCustomization: "mascot:update-customization",
	mascotReact: "mascot:react",
	mascotGetTip: "mascot:get-tip",
	mascotMarkTipSeen: "mascot:mark-tip-seen",
	achievementsList: "achievements:list",
	achievementsMarkSeen: "achievements:mark-seen",
	achievementsRecordEvent: "achievements:record-event",
	profileListProfiles: "profile:list-profiles",
	profileGetActive: "profile:get-active",
	profileCreate: "profile:create",
	profileSwitch: "profile:switch",
	profileUpdate: "profile:update",
	profileCompleteOnboarding: "profile:complete-onboarding",
	profileDelete: "profile:delete",
	profileGetSecurity: "profile:get-security",
	profileSetLock: "profile:set-lock",
	profileRemoveLock: "profile:remove-lock",
	profileChangeSecret: "profile:change-secret",
	profileLock: "profile:lock",
	profileUnlock: "profile:unlock",
	profileExport: "profile:export",
	profileInspectImport: "profile:inspect-import",
	profileApplyImport: "profile:apply-import",
	authGetConfiguration: "auth:get-configuration",
	authGetSession: "auth:get-session",
	authStartDiscord: "auth:start-discord",
	authCancelDiscord: "auth:cancel-discord",
	authContinueLocal: "auth:continue-local",
	authContinueGuest: "auth:continue-guest",
	authLogout: "auth:logout",
	authDeleteAccount: "auth:delete-account",
	authExportData: "auth:export-data",
	cloudGetStatus: "cloud:get-status",
	cloudConfigure: "cloud:configure",
	cloudSync: "cloud:sync",
	cloudResolveConflict: "cloud:resolve-conflict",
	cloudWipe: "cloud:wipe",
	cloudCreateShare: "cloud:create-share",
	cloudRevokeShare: "cloud:revoke-share",
	cloudListShares: "cloud:list-shares",
	updateGetStatus: "update:get-status",
	updateCheck: "update:check",
	updateDownload: "update:download",
	updateInstall: "update:install",
	releaseGetStatus: "release:get-status",
	releaseCheck: "release:check",
	releaseOpenDownload: "release:open-download"
};
// src/shared/ipc.ts
/**
* Schemas de request do IPC (somente main). O preload importa apenas
* `ipc-channels.ts` para continuar compatível com o sandbox.
*/
var IpcSetLocaleRequestSchema = zod.z.object({ locale: LocaleSchema }).strict();
var IpcOpenExternalRequestSchema = zod.z.object({ url: HttpsUrlSchema }).strict();
var TweakIdsSchema = zod.z.array(StableIdSchema).min(1).max(200).refine((ids) => new Set(ids).size === ids.length, "Tweak repetido na seleção");
var IpcTweaksCheckRequestSchema = zod.z.object({ tweakId: StableIdSchema }).strict();
var IpcTweaksPreviewRequestSchema = zod.z.object({
	tweakIds: TweakIdsSchema,
	options: TweakApplyOptionsSchema.optional()
}).strict();
var IpcTweaksApplyRequestSchema = IpcTweaksPreviewRequestSchema;
var IpcTweaksRevertRequestSchema = zod.z.object({
	tweakIds: TweakIdsSchema,
	dryRun: zod.z.boolean().prefault(false)
}).strict();
var IpcTweaksHistoryRequestSchema = zod.z.object({ limit: zod.z.number().int().min(1).max(500).optional() }).strict();
var IpcTweaksUndoBatchRequestSchema = zod.z.object({ batchId: UuidSchema }).strict();
var IpcHardwareDetectRequestSchema = zod.z.object({ force: zod.z.boolean().prefault(false) }).strict();
var IpcRecommendationGetPlanRequestSchema = zod.z.object({ profileId: OptimizationProfileIdSchema }).strict();
var IpcRecommendationApplySmartRequestSchema = SmartOptimizationRequestSchema;
var IpcNetworkLatencyTestRequestSchema = LatencyTestRequestSchema;
var IpcNetworkLatencyHistoryRequestSchema = zod.z.object({ limit: zod.z.number().int().min(1).max(100).optional() }).strict();
var IpcJobIdRequestSchema = zod.z.object({ jobId: JobIdSchema }).strict();
var IpcBackupIdRequestSchema = zod.z.object({ backupId: UuidSchema }).strict();
var IpcBackupVerifyRequestSchema = zod.z.object({
	backupId: UuidSchema,
	mode: zod.z.enum(["sample", "full"]).optional()
}).strict();
var IpcPeripheralIdRequestSchema = zod.z.object({ peripheralId: StableIdSchema }).strict();
var IpcCustomPeripheralIdRequestSchema = zod.z.object({ id: UuidSchema }).strict();
var IpcPickDirectoryRequestSchema = zod.z.object({ title: zod.z.string().min(1).max(120).optional() }).strict();
var IpcPickFilesRequestSchema = zod.z.object({
	title: zod.z.string().min(1).max(120).optional(),
	filters: zod.z.array(zod.z.object({
		name: zod.z.string().min(1).max(80),
		extensions: zod.z.array(zod.z.string().regex(/^[A-Za-z0-9]+$/, "Extensão inválida")).min(1).max(20)
	}).strict()).max(10).optional()
}).strict();
var IpcGameIdRequestSchema = zod.z.object({ gameId: GameIdSchema }).strict();
var IpcSavesDetectRequestSchema = zod.z.object({ gameIds: zod.z.array(GameIdSchema).min(1).max(500) }).strict();
var IpcSavesManifestRequestSchema = zod.z.object({ forceRefresh: zod.z.boolean().prefault(false) }).strict();
var IpcVaultEntryIdRequestSchema = zod.z.object({ entryId: UuidSchema }).strict();
var IpcChecklistUpdateRequestSchema = zod.z.object({ checklist: FormattingChecklistSchema }).strict();
var IpcRestoreStartRequestSchema = zod.z.object({ profileId: UuidSchema }).strict();
var IpcRestoreSkipStepRequestSchema = zod.z.object({ step: RestoreStepIdSchema }).strict();
var IpcRestoreAutomaticRequestSchema = zod.z.object({ enabled: zod.z.boolean() }).strict();
var IpcDuplicateScanRequestSchema = zod.z.object({ rootPath: WindowsAbsolutePathSchema }).strict();
var IpcUninstallerScanRequestSchema = zod.z.object({ appId: zod.z.string().regex(/^[a-f0-9]{64}$/) }).strict();
var IpcGameBoosterSaveProfileRequestSchema = zod.z.object({
	draft: GameProfileDraftSchema,
	profileId: UuidSchema.optional()
}).strict();
var IpcGameBoosterProfileRequestSchema = zod.z.object({ profileId: UuidSchema }).strict();
var IpcAutomationSaveRuleRequestSchema = zod.z.object({
	draft: AutomationRuleDraftSchema,
	ruleId: UuidSchema.optional()
}).strict();
var IpcAutomationRuleRequestSchema = zod.z.object({ ruleId: UuidSchema }).strict();
var IpcAutomationSetRuleRequestSchema = zod.z.object({
	ruleId: UuidSchema,
	enabled: zod.z.boolean()
}).strict();
var IpcMascotReactRequestSchema = zod.z.object({ event: MascotEventTypeSchema }).strict();
var IpcMascotTipSeenRequestSchema = zod.z.object({ tipId: StableIdSchema }).strict();
var IpcAchievementIdRequestSchema = zod.z.object({ achievementId: StableIdSchema }).strict();
var IpcAchievementEventRequestSchema = zod.z.object({ event: AchievementEventSchema }).strict();
var IpcProfileSwitchRequestSchema = zod.z.object({ profileId: UuidSchema }).strict();
var IpcAuthCancelDiscordRequestSchema = zod.z.object({ flowId: UuidSchema }).strict();
var IpcShareIdRequestSchema = zod.z.object({ shareId: UuidSchema }).strict();
var ipcRequestSchemas = {
	"app:get-info": zod.z.void(),
	"app:set-locale": IpcSetLocaleRequestSchema,
	"app:open-external": IpcOpenExternalRequestSchema,
	"app:show-main": zod.z.void(),
	"logs:export": zod.z.void(),
	"helper:get-status": zod.z.void(),
	"tweaks:list": zod.z.void(),
	"tweaks:check": IpcTweaksCheckRequestSchema,
	"tweaks:check-all": zod.z.void(),
	"tweaks:preview": IpcTweaksPreviewRequestSchema,
	"tweaks:apply": IpcTweaksApplyRequestSchema,
	"tweaks:revert": IpcTweaksRevertRequestSchema,
	"tweaks:detect-drift": zod.z.void(),
	"tweaks:history": IpcTweaksHistoryRequestSchema,
	"tweaks:export-recovery": zod.z.void(),
	"tweaks:undo-batch": IpcTweaksUndoBatchRequestSchema,
	"tweaks:undo-all": zod.z.void(),
	"hardware:detect": IpcHardwareDetectRequestSchema,
	"hardware:get-cached": zod.z.void(),
	"recommendation:get-score": zod.z.void(),
	"recommendation:get-plan": IpcRecommendationGetPlanRequestSchema,
	"recommendation:get-profiles": zod.z.void(),
	"recommendation:apply-smart": IpcRecommendationApplySmartRequestSchema,
	"network:run-latency-test": IpcNetworkLatencyTestRequestSchema,
	"network:get-latency-history": IpcNetworkLatencyHistoryRequestSchema,
	"network:compare-latency": zod.z.void(),
	"network:flush-dns": zod.z.void(),
	"catalog:get-view": zod.z.void(),
	"catalog:refresh": zod.z.void(),
	"catalog:get-changelog": zod.z.void(),
	"catalog:get-themes": zod.z.void(),
	"catalog:get-kill-switches": zod.z.void(),
	"tray:get-settings": zod.z.void(),
	"tray:update-settings": TraySettingsSchema,
	"overlay:get-settings": zod.z.void(),
	"overlay:update-settings": OverlaySettingsSchema,
	"overlay:get-metrics": zod.z.void(),
	"dialogs:pick-directory": IpcPickDirectoryRequestSchema,
	"dialogs:pick-files": IpcPickFilesRequestSchema,
	"winget:get-status": zod.z.void(),
	"winget:ensure-app-installer": zod.z.void(),
	"winget:get-catalog": zod.z.void(),
	"winget:get-installed": zod.z.void(),
	"winget:get-upgrades": zod.z.void(),
	"winget:start-install": WingetActionRequestSchema,
	"winget:start-upgrade": WingetActionRequestSchema,
	"winget:get-job": IpcJobIdRequestSchema,
	"winget:cancel": IpcJobIdRequestSchema,
	"peripherals:list": zod.z.void(),
	"peripherals:suggest": zod.z.void(),
	"peripherals:install": IpcPeripheralIdRequestSchema,
	"peripherals:open-page": IpcPeripheralIdRequestSchema,
	"peripherals:add-custom": CustomPeripheralInputSchema,
	"peripherals:remove-custom": IpcCustomPeripheralIdRequestSchema,
	"backup:get-presets": zod.z.void(),
	"backup:preview": BackupPreviewRequestSchema,
	"backup:start": BackupStartRequestSchema,
	"backup:get-job": IpcJobIdRequestSchema,
	"backup:cancel": IpcJobIdRequestSchema,
	"backup:get-history": zod.z.void(),
	"backup:verify": IpcBackupVerifyRequestSchema,
	"backup:get-manifest": IpcBackupIdRequestSchema,
	"backup:restore": BackupRestoreRequestSchema,
	"games:scan": zod.z.void(),
	"games:get-library": zod.z.void(),
	"games:add-manual": ManualGameInputSchema,
	"games:remove": IpcGameIdRequestSchema,
	"saves:get-manifest": IpcSavesManifestRequestSchema,
	"saves:detect": IpcSavesDetectRequestSchema,
	"saves:get-last": zod.z.void(),
	"vault:get-state": zod.z.void(),
	"vault:create": CreateVaultRequestSchema,
	"vault:unlock": UnlockVaultRequestSchema,
	"vault:lock": zod.z.void(),
	"vault:list": zod.z.void(),
	"vault:get-entry": IpcVaultEntryIdRequestSchema,
	"vault:save-entry": SaveVaultEntryRequestSchema,
	"vault:delete-entry": DeleteVaultEntryRequestSchema,
	"vault:change-secret": ChangeVaultSecretRequestSchema,
	"vault:update-settings": VaultSettingsSchema,
	"checklist:get": zod.z.void(),
	"checklist:update": IpcChecklistUpdateRequestSchema,
	"restore:start": IpcRestoreStartRequestSchema,
	"restore:get-state": zod.z.void(),
	"restore:run-step": RestoreStepRequestSchema,
	"restore:skip-step": IpcRestoreSkipStepRequestSchema,
	"restore:set-automatic": IpcRestoreAutomaticRequestSchema,
	"restore:get-guide": zod.z.void(),
	"restore:generate-unattend": UnattendOptionsSchema,
	"restore:generate-report": zod.z.void(),
	"restore:reset": zod.z.void(),
	"health:get-overview": zod.z.void(),
	"health:get-disk-health": zod.z.void(),
	"health:get-temperatures": zod.z.void(),
	"health:get-battery": zod.z.void(),
	"health:get-boot-history": zod.z.void(),
	"health:get-bluescreens": zod.z.void(),
	"health:generate-report": HealthReportOptionsSchema,
	"processes:list": zod.z.void(),
	"processes:terminate": TerminateProcessRequestSchema,
	"processes:knowledge": zod.z.void(),
	"storage:analyze": zod.z.void(),
	"storage:preview-cleanup": zod.z.void(),
	"storage:run-cleanup": CleanupRunRequestSchema,
	"storage:find-duplicates": IpcDuplicateScanRequestSchema,
	"storage:recycle-duplicates": RecycleDuplicatesRequestSchema,
	"uninstaller:list-installed": zod.z.void(),
	"uninstaller:uninstall": UninstallRequestSchema,
	"uninstaller:scan-leftovers": IpcUninstallerScanRequestSchema,
	"uninstaller:remove-leftovers": RemoveLeftoversRequestSchema,
	"maintenance:get-schedule": zod.z.void(),
	"maintenance:update-schedule": MaintenanceScheduleSchema,
	"maintenance:run-now": zod.z.void(),
	"maintenance:get-last-run": zod.z.void(),
	"game-booster:get-settings": zod.z.void(),
	"game-booster:update-settings": GameBoosterSettingsSchema,
	"game-booster:get-profiles": zod.z.void(),
	"game-booster:save-profile": IpcGameBoosterSaveProfileRequestSchema,
	"game-booster:delete-profile": IpcGameBoosterProfileRequestSchema,
	"game-booster:get-active-session": zod.z.void(),
	"game-booster:get-overlay-metrics": zod.z.void(),
	"automation:list-rules": zod.z.void(),
	"automation:save-rule": IpcAutomationSaveRuleRequestSchema,
	"automation:delete-rule": IpcAutomationRuleRequestSchema,
	"automation:set-rule-enabled": IpcAutomationSetRuleRequestSchema,
	"automation:get-context": zod.z.void(),
	"automation:evaluate": zod.z.void(),
	"automation:apply-rule": IpcAutomationRuleRequestSchema,
	"mascot:get-state": zod.z.void(),
	"mascot:get-accessories": zod.z.void(),
	"mascot:update-customization": MascotCustomizationSchema,
	"mascot:react": IpcMascotReactRequestSchema,
	"mascot:get-tip": zod.z.void(),
	"mascot:mark-tip-seen": IpcMascotTipSeenRequestSchema,
	"achievements:list": zod.z.void(),
	"achievements:mark-seen": IpcAchievementIdRequestSchema,
	"achievements:record-event": IpcAchievementEventRequestSchema,
	"profile:list-profiles": zod.z.void(),
	"profile:get-active": zod.z.void(),
	"profile:create": ProfileCreateRequestSchema,
	"profile:switch": IpcProfileSwitchRequestSchema,
	"profile:update": ProfileSchema,
	"profile:complete-onboarding": zod.z.void(),
	"profile:delete": ProfileDeleteRequestSchema,
	"profile:get-security": zod.z.void(),
	"profile:set-lock": ProfileLockSetupRequestSchema,
	"profile:remove-lock": ProfileUnlockRequestSchema,
	"profile:change-secret": ProfileChangeSecretRequestSchema,
	"profile:lock": zod.z.void(),
	"profile:unlock": ProfileUnlockRequestSchema,
	"profile:export": ProfileExportRequestSchema,
	"profile:inspect-import": ProfileImportInspectRequestSchema,
	"profile:apply-import": ProfileImportApplyRequestSchema,
	"auth:get-configuration": zod.z.void(),
	"auth:get-session": zod.z.void(),
	"auth:start-discord": zod.z.void(),
	"auth:cancel-discord": IpcAuthCancelDiscordRequestSchema,
	"auth:continue-local": LocalLoginRequestSchema,
	"auth:continue-guest": zod.z.void(),
	"auth:logout": zod.z.void(),
	"auth:delete-account": DeleteAccountRequestSchema,
	"auth:export-data": DataExportRequestSchema,
	"cloud:get-status": zod.z.void(),
	"cloud:configure": CloudConfigurationSchema,
	"cloud:sync": CloudSyncRequestSchema,
	"cloud:resolve-conflict": ResolveCloudConflictRequestSchema,
	"cloud:wipe": zod.z.void(),
	"cloud:create-share": CreateShareRequestSchema,
	"cloud:revoke-share": IpcShareIdRequestSchema,
	"cloud:list-shares": zod.z.void(),
	"update:get-status": zod.z.void(),
	"update:check": zod.z.void(),
	"update:download": zod.z.void(),
	"update:install": zod.z.void(),
	"release:get-status": zod.z.void(),
	"release:check": zod.z.void(),
	"release:open-download": zod.z.void()
};
zod.z.object({
	ok: zod.z.literal(false),
	error: AppErrorSchema
}).strict();
// src/main/security/externalLinkPolicy.ts
/**
* O renderer nunca navega diretamente para a web. Links externos só são
* abertos pelo main, via HTTPS, em hosts explicitamente derivados de
* brand.config.ts. Qualquer host, porta, credencial ou esquema diferente é
* recusado.
*/
var EXTRA_ALLOWED_HOSTS = [
	"github.com",
	"www.microsoft.com",
	"support.microsoft.com",
	"apps.microsoft.com",
	"www.logitechg.com",
	"www.razer.com",
	"www.corsair.com",
	"steelseries.com",
	"www.hyperx.com",
	"www.redragongaming.com",
	"www.nvidia.com",
	"www.amd.com",
	"www.intel.com",
	"www.realtek.com"
];
function buildAllowedExternalHosts() {
	const hosts = new Set(EXTRA_ALLOWED_HOSTS);
	for (const value of Object.values(brand.links)) {
		if (!value) continue;
		try {
			const url = new URL(value);
			if (url.protocol === "https:") hosts.add(url.hostname.toLowerCase());
		} catch {}
	}
	return hosts;
}
function isAllowedExternalUrl(rawUrl, allowedHosts = buildAllowedExternalHosts()) {
	try {
		const url = new URL(rawUrl);
		if (url.protocol !== "https:") return false;
		if (url.username || url.password) return false;
		if (url.port !== "") return false;
		if (!allowedHosts.has(url.hostname.toLowerCase())) return false;
		return true;
	} catch {
		return false;
	}
}
// src/main/ipc/trustedSender.ts
function deny() {
	return new AppErrorException(createAppError({
		code: "PERMISSION_DENIED",
		messageKey: "errors.ipc.untrustedSender",
		retryable: false
	}));
}
function normalizedFilePath(filePath) {
	return node_path.default.resolve(filePath).toLowerCase();
}
/**
* Valida que a chamada veio do único webContents confiável, pelo frame
* principal, e ainda está na página do app. O preload é mínimo, mas validar o
* remetente é defesa em profundidade contra conteúdo inesperado.
*/
function assertTrustedIpcSender(event, context) {
	const windows = [context.getMainWindow(), context.getOverlayWindow?.() ?? null].filter((candidate) => candidate !== null && !candidate.isDestroyed());
	if (windows.length === 0) throw deny();
	if (!windows.some((window) => event.sender.id === window.webContents.id)) throw deny();
	const frame = event.senderFrame;
	if (!frame || frame !== event.sender.mainFrame) throw deny();
	const frameUrl = frame.url;
	if (context.isDev) {
		if (!context.devUrl) throw deny();
		try {
			const expected = new URL(context.devUrl);
			const actual = new URL(frameUrl);
			if (!(expected.hostname === "localhost" || expected.hostname === "127.0.0.1") || actual.origin !== expected.origin) throw deny();
			return;
		} catch {
			throw deny();
		}
	}
	try {
		const url = new URL(frameUrl);
		if (url.protocol !== "file:") throw deny();
		url.search = "";
		url.hash = "";
		if (normalizedFilePath((0, node_url.fileURLToPath)(url)) !== normalizedFilePath(context.rendererIndexPath)) throw deny();
	} catch (cause) {
		if (cause instanceof AppErrorException) throw cause;
		throw deny();
	}
}
// src/main/ipc/registerIpcHandlers.ts
function validationError(channel) {
	return new AppErrorException(createAppError({
		code: "VALIDATION",
		messageKey: "errors.ipc.invalidRequest",
		params: { channel },
		retryable: false
	}));
}
function registerValidatedHandler(channel, dependencies, handler) {
	electron.ipcMain.handle(channel, async (event, rawRequest) => {
		try {
			assertTrustedIpcSender(event, dependencies.trustedRenderer);
		} catch (cause) {
			const error = toAppError(cause, "errors.ipc.untrustedSender");
			dependencies.logger.warn("ipc.untrusted_sender", {
				channel,
				errorCode: error.code
			});
			return {
				ok: false,
				error
			};
		}
		const parsed = ipcRequestSchemas[channel].safeParse(rawRequest);
		if (!parsed.success) {
			const error = validationError(channel).appError;
			dependencies.logger.warn("ipc.invalid_request", {
				channel,
				errorCode: error.code
			});
			return {
				ok: false,
				error
			};
		}
		try {
			return {
				ok: true,
				value: await handler(parsed.data, event)
			};
		} catch (cause) {
			const error = toAppError(cause, "errors.ipc.handlerFailed");
			dependencies.logger.warn("ipc.handler_failed", {
				channel,
				errorCode: error.code
			});
			return {
				ok: false,
				error
			};
		}
	});
}
function buildAppInfo(settings) {
	return {
		name: brand.name,
		version: electron.app.getVersion(),
		isPackaged: electron.app.isPackaged,
		locale: settings.getLocale(),
		electronVersion: process.versions.electron ?? "unknown",
		chromeVersion: process.versions.chrome ?? "unknown",
		nodeVersion: process.versions.node
	};
}
function registerIpcHandlers(dependencies) {
	registerValidatedHandler(IPC_CHANNELS.appGetInfo, dependencies, async () => buildAppInfo(dependencies.settings));
	registerValidatedHandler(IPC_CHANNELS.appSetLocale, dependencies, async (request) => {
		dependencies.settings.setLocale(request.locale);
		dependencies.logger.info("app.locale_changed");
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.appOpenExternal, dependencies, async (request) => {
		if (!isAllowedExternalUrl(request.url)) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.externalLink.notAllowed",
			retryable: false
		}));
		await electron.shell.openExternal(request.url);
		dependencies.logger.info("app.external_link_opened");
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.appShowMain, dependencies, async () => {
		dependencies.showMainWindow();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.logsExport, dependencies, async () => {
		const mainWindow = dependencies.trustedRenderer.getMainWindow();
		if (!mainWindow) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.ipc.noWindow",
			retryable: true
		}));
		const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const result = await electron.dialog.showSaveDialog(mainWindow, {
			title: "Exportar logs do PostFormat",
			defaultPath: node_path.default.join(electron.app.getPath("documents"), `PostFormat-logs-${date}.txt`),
			filters: [{
				name: "Logs de texto",
				extensions: ["txt", "log"]
			}],
			properties: ["createDirectory", "showOverwriteConfirmation"]
		});
		if (result.canceled || !result.filePath) return { filePath: null };
		await dependencies.logger.exportTo(result.filePath);
		dependencies.logger.info("logs.exported");
		return { filePath: result.filePath };
	});
	registerValidatedHandler(IPC_CHANNELS.helperGetStatus, dependencies, async () => dependencies.helper.getStatus());
	registerValidatedHandler(IPC_CHANNELS.tweaksList, dependencies, async () => dependencies.tweaks.list());
	registerValidatedHandler(IPC_CHANNELS.tweaksCheck, dependencies, async (request) => dependencies.tweaks.check(request.tweakId));
	registerValidatedHandler(IPC_CHANNELS.tweaksCheckAll, dependencies, async () => dependencies.tweaks.checkAll());
	registerValidatedHandler(IPC_CHANNELS.tweaksPreview, dependencies, async (request) => dependencies.tweaks.preview(request.tweakIds, request.options));
	registerValidatedHandler(IPC_CHANNELS.tweaksApply, dependencies, async (request) => dependencies.tweaks.apply(request.tweakIds, request.options));
	registerValidatedHandler(IPC_CHANNELS.tweaksRevert, dependencies, async (request) => dependencies.tweaks.revert(request.tweakIds, { dryRun: request.dryRun }));
	registerValidatedHandler(IPC_CHANNELS.tweaksDetectDrift, dependencies, async () => dependencies.tweaks.detectDrift());
	registerValidatedHandler(IPC_CHANNELS.tweaksHistory, dependencies, async (request) => dependencies.tweaks.getHistory(request.limit));
	registerValidatedHandler(IPC_CHANNELS.tweaksExportRecovery, dependencies, async () => dependencies.tweaks.exportRecovery());
	registerValidatedHandler(IPC_CHANNELS.tweaksUndoBatch, dependencies, async (request) => dependencies.tweaks.undoBatch(request.batchId));
	registerValidatedHandler(IPC_CHANNELS.tweaksUndoAll, dependencies, async () => dependencies.tweaks.undoAll());
	registerValidatedHandler(IPC_CHANNELS.hardwareDetect, dependencies, async (request) => dependencies.hardware.detect(request.force));
	registerValidatedHandler(IPC_CHANNELS.hardwareGetCached, dependencies, async () => dependencies.hardware.getCached());
	registerValidatedHandler(IPC_CHANNELS.recommendationGetScore, dependencies, async () => dependencies.recommendation.getScore());
	registerValidatedHandler(IPC_CHANNELS.recommendationGetPlan, dependencies, async (request) => dependencies.recommendation.getPlan(request.profileId));
	registerValidatedHandler(IPC_CHANNELS.recommendationGetProfiles, dependencies, async () => dependencies.recommendation.getProfiles());
	registerValidatedHandler(IPC_CHANNELS.recommendationApplySmart, dependencies, async (request) => dependencies.recommendation.applySmartPlan(request));
	registerValidatedHandler(IPC_CHANNELS.networkRunLatencyTest, dependencies, async (request) => dependencies.latency.runLatencyTest(request));
	registerValidatedHandler(IPC_CHANNELS.networkGetLatencyHistory, dependencies, async (request) => dependencies.latency.getHistory(request.limit));
	registerValidatedHandler(IPC_CHANNELS.networkCompareLatency, dependencies, async () => dependencies.latency.compareLatest());
	registerValidatedHandler(IPC_CHANNELS.networkFlushDns, dependencies, async () => dependencies.latency.flushDns());
	registerValidatedHandler(IPC_CHANNELS.catalogGetView, dependencies, async () => dependencies.catalog.getView());
	registerValidatedHandler(IPC_CHANNELS.catalogRefresh, dependencies, async () => dependencies.catalog.refresh());
	registerValidatedHandler(IPC_CHANNELS.catalogGetChangelog, dependencies, async () => dependencies.catalog.getChangelog());
	registerValidatedHandler(IPC_CHANNELS.catalogGetThemes, dependencies, async () => dependencies.catalog.getThemes());
	registerValidatedHandler(IPC_CHANNELS.catalogGetKillSwitches, dependencies, async () => dependencies.catalog.getKillSwitchNotices());
	registerValidatedHandler(IPC_CHANNELS.trayGetSettings, dependencies, async () => dependencies.tray.getSettings());
	registerValidatedHandler(IPC_CHANNELS.trayUpdateSettings, dependencies, async (request) => dependencies.tray.updateSettings(request));
	registerValidatedHandler(IPC_CHANNELS.overlayGetSettings, dependencies, async () => dependencies.overlay.getSettings());
	registerValidatedHandler(IPC_CHANNELS.overlayUpdateSettings, dependencies, async (request) => dependencies.overlay.updateSettings(request));
	registerValidatedHandler(IPC_CHANNELS.overlayGetMetrics, dependencies, async () => dependencies.overlayMetrics.collect());
	registerValidatedHandler(IPC_CHANNELS.dialogsPickDirectory, dependencies, async (request) => dependencies.dialogs.pickDirectory(request));
	registerValidatedHandler(IPC_CHANNELS.dialogsPickFiles, dependencies, async (request) => dependencies.dialogs.pickFiles({
		...request.title ? { title: request.title } : {},
		...request.filters ? {
			filters: request.filters,
			allowMultiple: true
		} : { allowMultiple: true }
	}));
	registerValidatedHandler(IPC_CHANNELS.wingetGetStatus, dependencies, async () => dependencies.winget.getStatus());
	registerValidatedHandler(IPC_CHANNELS.wingetEnsureAppInstaller, dependencies, async () => dependencies.winget.ensureAppInstaller());
	registerValidatedHandler(IPC_CHANNELS.wingetGetCatalog, dependencies, async () => {
		const catalog = await dependencies.winget.getCatalog();
		return {
			packages: [...catalog.packages],
			collections: [...catalog.collections]
		};
	});
	registerValidatedHandler(IPC_CHANNELS.wingetGetInstalled, dependencies, async () => dependencies.winget.getInstalled());
	registerValidatedHandler(IPC_CHANNELS.wingetGetUpgrades, dependencies, async () => dependencies.winget.getUpgrades());
	registerValidatedHandler(IPC_CHANNELS.wingetStartInstall, dependencies, async (request) => dependencies.winget.startInstall(request.packageIds));
	registerValidatedHandler(IPC_CHANNELS.wingetStartUpgrade, dependencies, async (request) => dependencies.winget.startUpgrade(request.packageIds));
	registerValidatedHandler(IPC_CHANNELS.wingetGetJob, dependencies, async (request) => dependencies.winget.getJob(request.jobId));
	registerValidatedHandler(IPC_CHANNELS.wingetCancel, dependencies, async (request) => {
		await dependencies.winget.cancel(request.jobId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.peripheralsList, dependencies, async () => dependencies.peripherals.listCatalog());
	registerValidatedHandler(IPC_CHANNELS.peripheralsSuggest, dependencies, async () => dependencies.peripherals.suggestForHardware());
	registerValidatedHandler(IPC_CHANNELS.peripheralsInstall, dependencies, async (request) => dependencies.peripherals.install(request.peripheralId));
	registerValidatedHandler(IPC_CHANNELS.peripheralsOpenPage, dependencies, async (request) => {
		await dependencies.peripherals.openOfficialPage(request.peripheralId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.peripheralsAddCustom, dependencies, async (request) => dependencies.peripherals.addCustom(request));
	registerValidatedHandler(IPC_CHANNELS.peripheralsRemoveCustom, dependencies, async (request) => {
		await dependencies.peripherals.removeCustom(request.id);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.backupGetPresets, dependencies, async () => dependencies.backup.getPresets());
	registerValidatedHandler(IPC_CHANNELS.backupPreview, dependencies, async (request) => dependencies.backup.preview(request));
	registerValidatedHandler(IPC_CHANNELS.backupStart, dependencies, async (request) => dependencies.backup.start(request));
	registerValidatedHandler(IPC_CHANNELS.backupGetJob, dependencies, async (request) => dependencies.backup.getJob(request.jobId));
	registerValidatedHandler(IPC_CHANNELS.backupCancel, dependencies, async (request) => {
		await dependencies.backup.cancel(request.jobId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.backupGetHistory, dependencies, async () => dependencies.backup.getHistory());
	registerValidatedHandler(IPC_CHANNELS.backupVerify, dependencies, async (request) => dependencies.backup.verify(request.backupId, request.mode));
	registerValidatedHandler(IPC_CHANNELS.backupGetManifest, dependencies, async (request) => dependencies.backup.getManifest(request.backupId));
	registerValidatedHandler(IPC_CHANNELS.backupRestore, dependencies, async (request) => dependencies.backup.restore(request));
	registerValidatedHandler(IPC_CHANNELS.gamesScan, dependencies, async () => dependencies.games.scan());
	registerValidatedHandler(IPC_CHANNELS.gamesGetLibrary, dependencies, async () => dependencies.games.getLibrary());
	registerValidatedHandler(IPC_CHANNELS.gamesAddManual, dependencies, async (request) => dependencies.games.addManual(request));
	registerValidatedHandler(IPC_CHANNELS.gamesRemove, dependencies, async (request) => {
		await dependencies.games.removeGame(request.gameId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.savesGetManifest, dependencies, async (request) => dependencies.saves.getManifest(request.forceRefresh));
	registerValidatedHandler(IPC_CHANNELS.savesDetect, dependencies, async (request) => dependencies.saves.detectForGames(request.gameIds));
	registerValidatedHandler(IPC_CHANNELS.savesGetLast, dependencies, async () => dependencies.saves.getLastDetected());
	registerValidatedHandler(IPC_CHANNELS.vaultGetState, dependencies, async () => dependencies.vault.getState());
	registerValidatedHandler(IPC_CHANNELS.vaultCreate, dependencies, async (request) => dependencies.vault.create(request));
	registerValidatedHandler(IPC_CHANNELS.vaultUnlock, dependencies, async (request) => dependencies.vault.unlock(request));
	registerValidatedHandler(IPC_CHANNELS.vaultLock, dependencies, async () => {
		await dependencies.vault.lock();
		return dependencies.vault.getState();
	});
	registerValidatedHandler(IPC_CHANNELS.vaultList, dependencies, async () => dependencies.vault.listEntries());
	registerValidatedHandler(IPC_CHANNELS.vaultGetEntry, dependencies, async (request) => dependencies.vault.getEntry(request.entryId));
	registerValidatedHandler(IPC_CHANNELS.vaultSaveEntry, dependencies, async (request) => dependencies.vault.saveEntry(request));
	registerValidatedHandler(IPC_CHANNELS.vaultDeleteEntry, dependencies, async (request) => {
		await dependencies.vault.deleteEntry(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.vaultChangeSecret, dependencies, async (request) => {
		await dependencies.vault.changeSecret(request);
		return dependencies.vault.getState();
	});
	registerValidatedHandler(IPC_CHANNELS.vaultUpdateSettings, dependencies, async (request) => dependencies.vault.updateSettings(request));
	registerValidatedHandler(IPC_CHANNELS.checklistGet, dependencies, async () => dependencies.checklist.get());
	registerValidatedHandler(IPC_CHANNELS.checklistUpdate, dependencies, async (request) => dependencies.checklist.update(request.checklist));
	registerValidatedHandler(IPC_CHANNELS.restoreStart, dependencies, async (request) => dependencies.restore.start(request.profileId));
	registerValidatedHandler(IPC_CHANNELS.restoreGetState, dependencies, async () => dependencies.restore.getState());
	registerValidatedHandler(IPC_CHANNELS.restoreRunStep, dependencies, async (request) => dependencies.restore.runStep(request));
	registerValidatedHandler(IPC_CHANNELS.restoreSkipStep, dependencies, async (request) => dependencies.restore.skipStep(request.step));
	registerValidatedHandler(IPC_CHANNELS.restoreSetAutomatic, dependencies, async (request) => dependencies.restore.setAutomaticMode(request.enabled));
	registerValidatedHandler(IPC_CHANNELS.restoreGuide, dependencies, async () => dependencies.restore.getInstallMediaGuide());
	registerValidatedHandler(IPC_CHANNELS.restoreGenerateUnattend, dependencies, async (request) => dependencies.restore.generateUnattend(request));
	registerValidatedHandler(IPC_CHANNELS.restoreGenerateReport, dependencies, async () => dependencies.restore.generateReport());
	registerValidatedHandler(IPC_CHANNELS.restoreReset, dependencies, async () => {
		await dependencies.restore.reset();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.healthGetOverview, dependencies, async () => dependencies.health.getOverview());
	registerValidatedHandler(IPC_CHANNELS.healthGetDiskHealth, dependencies, async () => dependencies.health.getDiskHealth());
	registerValidatedHandler(IPC_CHANNELS.healthGetTemperatures, dependencies, async () => dependencies.health.getTemperatures());
	registerValidatedHandler(IPC_CHANNELS.healthGetBattery, dependencies, async () => dependencies.health.getBatteryHealth());
	registerValidatedHandler(IPC_CHANNELS.healthGetBootHistory, dependencies, async () => dependencies.health.getBootHistory());
	registerValidatedHandler(IPC_CHANNELS.healthGetBluescreens, dependencies, async () => dependencies.health.getBluescreens());
	registerValidatedHandler(IPC_CHANNELS.healthGenerateReport, dependencies, async (request) => dependencies.health.generateReport(request));
	registerValidatedHandler(IPC_CHANNELS.processesList, dependencies, async () => dependencies.processes.list());
	registerValidatedHandler(IPC_CHANNELS.processesTerminate, dependencies, async (request) => {
		await dependencies.processes.terminate(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.processesKnowledge, dependencies, async () => dependencies.processes.getKnowledgeBase());
	registerValidatedHandler(IPC_CHANNELS.storageAnalyze, dependencies, async () => dependencies.storage.analyze());
	registerValidatedHandler(IPC_CHANNELS.storagePreviewCleanup, dependencies, async () => dependencies.storage.previewCleanup());
	registerValidatedHandler(IPC_CHANNELS.storageRunCleanup, dependencies, async (request) => dependencies.storage.runCleanup(request));
	registerValidatedHandler(IPC_CHANNELS.storageFindDuplicates, dependencies, async (request) => dependencies.storage.findDuplicates(request.rootPath));
	registerValidatedHandler(IPC_CHANNELS.storageRecycleDuplicates, dependencies, async (request) => {
		await dependencies.storage.recycleDuplicates(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.uninstallerListInstalled, dependencies, async () => dependencies.uninstaller.listInstalled());
	registerValidatedHandler(IPC_CHANNELS.uninstallerUninstall, dependencies, async (request) => dependencies.uninstaller.uninstall(request));
	registerValidatedHandler(IPC_CHANNELS.uninstallerScanLeftovers, dependencies, async (request) => dependencies.uninstaller.scanLeftovers(request.appId));
	registerValidatedHandler(IPC_CHANNELS.uninstallerRemoveLeftovers, dependencies, async (request) => {
		await dependencies.uninstaller.removeLeftovers(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.maintenanceGetSchedule, dependencies, async () => dependencies.maintenance.getSchedule());
	registerValidatedHandler(IPC_CHANNELS.maintenanceUpdateSchedule, dependencies, async (request) => dependencies.maintenance.updateSchedule(request));
	registerValidatedHandler(IPC_CHANNELS.maintenanceRunNow, dependencies, async () => dependencies.maintenance.runNow());
	registerValidatedHandler(IPC_CHANNELS.maintenanceGetLastRun, dependencies, async () => dependencies.maintenance.getLastRun());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetSettings, dependencies, async () => dependencies.gameBooster.getSettings());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterUpdateSettings, dependencies, async (request) => dependencies.gameBooster.saveSettings(request));
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetProfiles, dependencies, async () => dependencies.gameBooster.getGameProfiles());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterSaveProfile, dependencies, async (request) => dependencies.gameBooster.saveGameProfile(request.draft, request.profileId));
	registerValidatedHandler(IPC_CHANNELS.gameBoosterDeleteProfile, dependencies, async (request) => {
		await dependencies.gameBooster.deleteGameProfile(request.profileId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetActiveSession, dependencies, async () => dependencies.gameBooster.getActiveSession());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetOverlayMetrics, dependencies, async () => dependencies.gameBooster.getLatestOverlayMetrics());
	registerValidatedHandler(IPC_CHANNELS.automationListRules, dependencies, async () => dependencies.automation.listRules());
	registerValidatedHandler(IPC_CHANNELS.automationSaveRule, dependencies, async (request) => dependencies.automation.saveRule(request.draft, request.ruleId));
	registerValidatedHandler(IPC_CHANNELS.automationDeleteRule, dependencies, async (request) => {
		await dependencies.automation.deleteRule(request.ruleId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.automationSetRuleEnabled, dependencies, async (request) => dependencies.automation.setRuleEnabled(request.ruleId, request.enabled));
	registerValidatedHandler(IPC_CHANNELS.automationGetContext, dependencies, async () => dependencies.automation.getContext());
	registerValidatedHandler(IPC_CHANNELS.automationEvaluate, dependencies, async () => dependencies.automation.evaluateAll());
	registerValidatedHandler(IPC_CHANNELS.automationApplyRule, dependencies, async (request) => dependencies.automation.applyRule(request.ruleId));
	registerValidatedHandler(IPC_CHANNELS.mascotGetState, dependencies, async () => dependencies.mascot.getProfileState());
	registerValidatedHandler(IPC_CHANNELS.mascotGetAccessories, dependencies, async () => dependencies.mascot.getAccessories());
	registerValidatedHandler(IPC_CHANNELS.mascotUpdateCustomization, dependencies, async (request) => dependencies.mascot.updateCustomization(request));
	registerValidatedHandler(IPC_CHANNELS.mascotReact, dependencies, async (request) => dependencies.mascot.reactTo(request.event));
	registerValidatedHandler(IPC_CHANNELS.mascotGetTip, dependencies, async () => dependencies.mascot.getContextualTip());
	registerValidatedHandler(IPC_CHANNELS.mascotMarkTipSeen, dependencies, async (request) => {
		await dependencies.mascot.markTipSeen(request.tipId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.achievementsList, dependencies, async () => dependencies.achievements.list());
	registerValidatedHandler(IPC_CHANNELS.achievementsMarkSeen, dependencies, async (request) => {
		await dependencies.achievements.markSeen(request.achievementId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.achievementsRecordEvent, dependencies, async (request) => dependencies.achievements.recordEvent(request.event));
	registerValidatedHandler(IPC_CHANNELS.profileListProfiles, dependencies, async () => dependencies.profile.listProfiles());
	registerValidatedHandler(IPC_CHANNELS.profileGetActive, dependencies, async () => dependencies.profile.getActiveProfile());
	registerValidatedHandler(IPC_CHANNELS.profileCreate, dependencies, async (request) => dependencies.profile.createProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileSwitch, dependencies, async (request) => dependencies.profile.switchProfile(request.profileId));
	registerValidatedHandler(IPC_CHANNELS.profileUpdate, dependencies, async (request) => dependencies.profile.updateProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileCompleteOnboarding, dependencies, async () => dependencies.profile.completeOnboarding());
	registerValidatedHandler(IPC_CHANNELS.profileDelete, dependencies, async (request) => {
		await dependencies.profile.deleteProfile(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.profileGetSecurity, dependencies, async () => dependencies.profile.getSecurityState());
	registerValidatedHandler(IPC_CHANNELS.profileSetLock, dependencies, async (request) => dependencies.profile.setLock(request));
	registerValidatedHandler(IPC_CHANNELS.profileRemoveLock, dependencies, async (request) => dependencies.profile.removeLock(request));
	registerValidatedHandler(IPC_CHANNELS.profileChangeSecret, dependencies, async (request) => {
		await dependencies.profile.changeSecret(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.profileLock, dependencies, async () => {
		await dependencies.profile.lockProfile();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.profileUnlock, dependencies, async (request) => dependencies.profile.unlockProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileExport, dependencies, async (request) => dependencies.profile.exportProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileInspectImport, dependencies, async (request) => dependencies.profile.inspectImport(request));
	registerValidatedHandler(IPC_CHANNELS.profileApplyImport, dependencies, async (request) => dependencies.profile.applyImport(request));
	registerValidatedHandler(IPC_CHANNELS.authGetConfiguration, dependencies, async () => dependencies.auth.getConfiguration());
	registerValidatedHandler(IPC_CHANNELS.authGetSession, dependencies, async () => dependencies.auth.getSession());
	registerValidatedHandler(IPC_CHANNELS.authStartDiscord, dependencies, async () => dependencies.auth.startDiscordLogin());
	registerValidatedHandler(IPC_CHANNELS.authCancelDiscord, dependencies, async (request) => {
		await dependencies.auth.cancelDiscordLogin(request.flowId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.authContinueLocal, dependencies, async (request) => dependencies.auth.continueLocal(request));
	registerValidatedHandler(IPC_CHANNELS.authContinueGuest, dependencies, async () => dependencies.auth.continueAsGuest());
	registerValidatedHandler(IPC_CHANNELS.authLogout, dependencies, async () => {
		await dependencies.auth.logout();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.authDeleteAccount, dependencies, async (request) => dependencies.auth.deleteAccount(request));
	registerValidatedHandler(IPC_CHANNELS.authExportData, dependencies, async (request) => dependencies.auth.exportData(request));
	registerValidatedHandler(IPC_CHANNELS.cloudGetStatus, dependencies, async () => dependencies.cloud.getStatus());
	registerValidatedHandler(IPC_CHANNELS.cloudConfigure, dependencies, async (request) => dependencies.cloud.configure(request));
	registerValidatedHandler(IPC_CHANNELS.cloudSync, dependencies, async (request) => dependencies.cloud.sync(request));
	registerValidatedHandler(IPC_CHANNELS.cloudResolveConflict, dependencies, async (request) => dependencies.cloud.resolveConflict(request));
	registerValidatedHandler(IPC_CHANNELS.cloudWipe, dependencies, async () => {
		await dependencies.cloud.wipeCloud();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.cloudCreateShare, dependencies, async (request) => dependencies.cloud.createShare(request));
	registerValidatedHandler(IPC_CHANNELS.cloudRevokeShare, dependencies, async (request) => {
		await dependencies.cloud.revokeShare(request.shareId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.cloudListShares, dependencies, async () => dependencies.cloud.listShares());
	registerValidatedHandler(IPC_CHANNELS.updateGetStatus, dependencies, async () => dependencies.updates.getStatus());
	registerValidatedHandler(IPC_CHANNELS.updateCheck, dependencies, async () => dependencies.updates.check());
	registerValidatedHandler(IPC_CHANNELS.updateDownload, dependencies, async () => dependencies.updates.download());
	registerValidatedHandler(IPC_CHANNELS.updateInstall, dependencies, async () => {
		await dependencies.updates.install();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.releaseGetStatus, dependencies, async () => dependencies.release.getStatus());
	registerValidatedHandler(IPC_CHANNELS.releaseCheck, dependencies, async () => dependencies.release.check());
	registerValidatedHandler(IPC_CHANNELS.releaseOpenDownload, dependencies, async () => {
		const url = dependencies.release.getPageUrl();
		if (!url || !isAllowedExternalUrl(url)) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.externalLink.notAllowed",
			retryable: false
		}));
		await electron.shell.openExternal(url);
		dependencies.logger.info("release.download_page_opened");
		return null;
	});
}
// src/main/logging/logger.ts
var SENSITIVE_FIELD_PATTERN = /pass|secret|token|pin\b|credential|session|pipe|path|user|email|ssid|address|host|command|args|output|stdout|stderr/i;
var REDACTED = "<redacted>";
function sanitizeLogString(input) {
	let value = input;
	value = value.replace(/[A-Za-z]:\\Users\\[^\\\s"']+/gi, "<user-path>");
	value = value.replace(/\/home\/[^/\s"']+/g, "<user-path>");
	value = value.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "<email>");
	value = value.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "<ip>");
	value = value.replace(/\b[A-Za-z0-9+/_-]{32,}={0,2}\b/g, "<redacted-token>");
	return value.slice(0, 1e3);
}
function sanitizeValue(value, depth) {
	if (depth > 4) return "<max-depth>";
	if (value === null) return null;
	if (typeof value === "string") return sanitizeLogString(value);
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "boolean") return value;
	if (value instanceof Error) return { name: value.name };
	if (Array.isArray(value)) return value.slice(0, 50).map((item) => sanitizeValue(item, depth + 1));
	if (typeof value === "object") {
		const result = {};
		for (const [key, child] of Object.entries(value).slice(0, 50)) result[sanitizeLogString(key).slice(0, 80)] = SENSITIVE_FIELD_PATTERN.test(key) ? REDACTED : sanitizeValue(child, depth + 1);
		return result;
	}
}
function sanitizeLogFields(fields) {
	const sanitized = sanitizeValue(fields, 0);
	return typeof sanitized === "object" && sanitized !== null && !Array.isArray(sanitized) ? sanitized : {};
}
var RotatingLogger = class {
	directory;
	maxBytes;
	maxArchives;
	now;
	currentFile;
	ready;
	queue = Promise.resolve();
	constructor(options) {
		this.directory = options.directory;
		this.maxBytes = options.maxBytes ?? 15e5;
		this.maxArchives = options.maxArchives ?? 4;
		this.now = options.now ?? (() => /* @__PURE__ */ new Date());
		this.currentFile = node_path.default.join(this.directory, "postformat.log");
		this.ready = (0, node_fs_promises.mkdir)(this.directory, { recursive: true }).then(() => void 0);
	}
	debug(event, fields = {}) {
		this.enqueue("debug", event, fields);
	}
	info(event, fields = {}) {
		this.enqueue("info", event, fields);
	}
	warn(event, fields = {}) {
		this.enqueue("warn", event, fields);
	}
	error(event, fields = {}) {
		this.enqueue("error", event, fields);
	}
	async flush() {
		await this.queue;
	}
	async exportTo(targetFile) {
		await this.flush();
		const files = [this.currentFile];
		for (let index = 1; index <= this.maxArchives; index += 1) files.push(node_path.default.join(this.directory, `postformat.${index}.log`));
		const chunks = [`PostFormat logs\nGerado em ${this.now().toISOString()}\n`];
		for (const file of files) try {
			const content = await (0, node_fs_promises.readFile)(file, "utf8");
			chunks.push(`\n=== ${node_path.default.basename(file)} ===\n${content}`);
		} catch {}
		await (0, node_fs_promises.mkdir)(node_path.default.dirname(targetFile), { recursive: true });
		await (0, node_fs_promises.writeFile)(targetFile, chunks.join(""), {
			encoding: "utf8",
			mode: 384
		});
	}
	enqueue(level, rawEvent, fields) {
		const event = /^[a-z0-9][a-z0-9._-]{0,80}$/.test(rawEvent) ? rawEvent : "invalid-event";
		const entry = {
			ts: this.now().toISOString(),
			level,
			event,
			ctx: sanitizeLogFields(fields)
		};
		const line = `${JSON.stringify(entry)}\n`;
		this.queue = this.queue.then(async () => {
			await this.ready;
			await this.rotateIfNeeded(Buffer.byteLength(line, "utf8"));
			await (0, node_fs_promises.appendFile)(this.currentFile, line, {
				encoding: "utf8",
				mode: 384
			});
		}).catch(() => void 0);
	}
	async rotateIfNeeded(nextLineBytes) {
		let currentSize = 0;
		try {
			currentSize = (await (0, node_fs_promises.stat)(this.currentFile)).size;
		} catch {
			currentSize = 0;
		}
		if (currentSize + nextLineBytes <= this.maxBytes) return;
		const oldest = node_path.default.join(this.directory, `postformat.${this.maxArchives}.log`);
		await (0, node_fs_promises.rm)(oldest, { force: true });
		for (let index = this.maxArchives - 1; index >= 1; index -= 1) {
			const from = node_path.default.join(this.directory, `postformat.${index}.log`);
			const to = node_path.default.join(this.directory, `postformat.${index + 1}.log`);
			try {
				await (0, node_fs_promises.rename)(from, to);
			} catch {}
		}
		try {
			await (0, node_fs_promises.rename)(this.currentFile, node_path.default.join(this.directory, "postformat.1.log"));
		} catch {}
	}
};
// src/main/maintenance/maintenanceService.ts
var SCHEDULE_FILE = "schedule.json";
var LAST_RUN_FILE = "last-run.json";
var MAX_STATE_BYTES = 262144;
function defaultSchedule(now) {
	return MaintenanceScheduleSchema.parse({
		schemaVersion: 1,
		enabled: false,
		frequency: "weekly",
		dayOfWeek: 1,
		time: "12:00",
		tasks: ["light-cleanup", "drift-check"],
		notifyOnFinish: true,
		onlyApprovedSafeActions: true,
		updatedAt: now.toISOString()
	});
}
function parseTime(value) {
	const [hours = 0, minutes = 0] = value.split(":").map(Number);
	return {
		hours,
		minutes
	};
}
function atLocalTime(date, hours, minutes) {
	const result = new Date(date);
	result.setHours(hours, minutes, 0, 0);
	return result;
}
function latestScheduledOccurrence(now, schedule) {
	if (!schedule.enabled) return null;
	const { hours, minutes } = parseTime(schedule.time);
	const todayAt = atLocalTime(now, hours, minutes);
	if (schedule.frequency === "daily") return todayAt <= now ? todayAt : atLocalTime(/* @__PURE__ */ new Date(now.getTime() - 864e5), hours, minutes);
	const targetDay = schedule.dayOfWeek;
	if (targetDay === null) return null;
	let daysBack = now.getDay() - targetDay;
	if (daysBack < 0) daysBack += 7;
	const candidate = atLocalTime(/* @__PURE__ */ new Date(now.getTime() - daysBack * 24 * 60 * 6e4), hours, minutes);
	if (candidate > now) return atLocalTime(/* @__PURE__ */ new Date(candidate.getTime() - 6048e5), hours, minutes);
	return candidate;
}
function failedTask(taskId, cause) {
	return {
		taskId,
		status: "failed",
		messageKey: "maintenance.task.failed",
		error: toAppError(cause, "errors.maintenance.taskFailed")
	};
}
var DefaultMaintenanceService = class {
	directory;
	schedulePath;
	lastRunPath;
	tweaks;
	storage;
	health;
	winget;
	clock;
	notify;
	isGameActive;
	logger;
	schedulerIntervalMs;
	timer = null;
	running = false;
	cachedSchedule = null;
	cachedLastRun;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "maintenance");
		this.schedulePath = node_path.default.join(this.directory, SCHEDULE_FILE);
		this.lastRunPath = node_path.default.join(this.directory, LAST_RUN_FILE);
		this.tweaks = options.tweaks;
		this.storage = options.storage;
		this.health = options.health;
		this.winget = options.winget;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.notify) this.notify = options.notify;
		if (options.isGameActive) this.isGameActive = options.isGameActive;
		if (options.logger) this.logger = options.logger;
		this.schedulerIntervalMs = options.schedulerIntervalMs ?? 6e4;
		if (options.autoStart) this.start();
	}
	start() {
		if (this.timer) return;
		this.timer = setInterval(() => {
			this.triggerIfDue();
		}, this.schedulerIntervalMs);
		this.timer.unref?.();
	}
	dispose() {
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
	}
	async getSchedule() {
		if (this.cachedSchedule) return this.cachedSchedule;
		const raw = await readJsonFile(this.schedulePath, MAX_STATE_BYTES).catch(() => null);
		const parsed = MaintenanceScheduleSchema.safeParse(raw);
		this.cachedSchedule = parsed.success ? parsed.data : defaultSchedule(this.clock.now());
		return this.cachedSchedule;
	}
	async updateSchedule(rawSchedule) {
		const schedule = MaintenanceScheduleSchema.parse({
			...rawSchedule,
			updatedAt: this.clock.now().toISOString()
		});
		await writeJsonAtomic(this.schedulePath, schedule, this.directory);
		this.cachedSchedule = schedule;
		this.logger?.info("maintenance.schedule_updated", {
			enabled: schedule.enabled,
			frequency: schedule.frequency
		});
		return schedule;
	}
	async runNow() {
		if (this.running) throw new AppErrorException(createAppError({
			code: "CONFLICT",
			messageKey: "errors.maintenance.alreadyRunning",
			retryable: false
		}));
		this.running = true;
		try {
			const schedule = await this.getSchedule();
			const startedAt = this.clock.now();
			const results = [];
			for (const taskId of schedule.tasks) results.push(await this.runTask(taskId));
			const finishedAt = this.clock.now();
			let notificationShown = false;
			if (schedule.notifyOnFinish && this.notify) {
				const successes = results.filter((result) => result.status === "succeeded").length;
				const failures = results.filter((result) => result.status === "failed").length;
				try {
					notificationShown = this.notify({
						title: "PostFormat — Manutenção",
						body: failures > 0 ? `Manutenção concluída: ${successes} tarefa(s) ok, ${failures} falha(s).` : `Manutenção concluída: ${successes} tarefa(s) ok.`
					}) !== false;
				} catch {
					notificationShown = false;
				}
			}
			const run = MaintenanceRunResultSchema.parse({
				runId: (0, node_crypto.randomUUID)(),
				startedAt: startedAt.toISOString(),
				finishedAt: finishedAt.toISOString(),
				tasks: results,
				notificationShown
			});
			await writeJsonAtomic(this.lastRunPath, run, this.directory).catch(() => void 0);
			this.cachedLastRun = run;
			this.logger?.info("maintenance.run_finished", {
				tasks: results.length,
				failures: results.filter((result) => result.status === "failed").length
			});
			return { jobId: run.runId };
		} finally {
			this.running = false;
		}
	}
	async getLastRun() {
		if (this.cachedLastRun !== void 0) return this.cachedLastRun;
		const raw = await readJsonFile(this.lastRunPath, MAX_STATE_BYTES).catch(() => null);
		const parsed = MaintenanceRunResultSchema.safeParse(raw);
		this.cachedLastRun = parsed.success ? parsed.data : null;
		return this.cachedLastRun ?? null;
	}
	/** Usado pelo agendador e pelos testes; não dispara durante um jogo. */
	async triggerIfDue() {
		if (this.running || this.isGameActive?.()) return false;
		const schedule = await this.getSchedule();
		if (!schedule.enabled) return false;
		const due = latestScheduledOccurrence(this.clock.now(), schedule);
		if (!due) return false;
		const lastRun = await this.getLastRun();
		if (lastRun && Date.parse(lastRun.startedAt) >= due.getTime()) return false;
		await this.runNow();
		return true;
	}
	async runTask(taskId) {
		try {
			if (taskId === "light-cleanup") {
				await this.storage.lightCleanupOlderThan(7);
				return {
					taskId,
					status: "succeeded",
					messageKey: "maintenance.task.lightCleanupDone"
				};
			}
			if (taskId === "drift-check") return {
				taskId,
				status: "succeeded",
				messageKey: (await this.tweaks.detectDrift()).length > 0 ? "maintenance.task.driftFound" : "maintenance.task.driftClean"
			};
			if (taskId === "health-report") {
				await this.health.generateReport({
					format: "html",
					includeBluescreens: true,
					includeStartup: false,
					includeProcessSummary: false
				});
				return {
					taskId,
					status: "succeeded",
					messageKey: "maintenance.task.healthReportDone"
				};
			}
			await this.winget.getUpgrades();
			return {
				taskId,
				status: "partial",
				messageKey: "maintenance.task.updatesManual"
			};
		} catch (cause) {
			this.logger?.warn("maintenance.task_failed", { taskId });
			return failedTask(taskId, cause);
		}
	}
};
// src/main/network/latencyService.ts
/**
* Teste de latência REAL. Usa System.Net.NetworkInformation.Ping em um script
* PowerShell fixo, sem shell e sem host livre. O gateway é resolvido no main e
* nunca é exibido: o resultado persistido usa o rótulo "gateway".
*/
var HISTORY_LIMIT$1 = 100;
var HISTORY_MAX_BYTES$1 = 2097152;
var DEFAULT_HISTORY_LIMIT = 20;
var TARGET_HOSTS = {
	cloudflare: "1.1.1.1",
	google: "8.8.8.8",
	quad9: "9.9.9.9"
};
var POWERSHELL_PREFIX$2 = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference='Stop'"
].join("; ");
var GATEWAY_SCRIPT = [
	POWERSHELL_PREFIX$2,
	"$route=Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1",
	"if ($null -eq $route) { exit 8 }",
	"[string]$route.NextHop"
].join("; ");
var PING_SCRIPT = [
	POWERSHELL_PREFIX$2,
	"$ping=New-Object System.Net.NetworkInformation.Ping",
	"$samples=@()",
	"for ($i=0; $i -lt [int]$env:PF_PING_COUNT; $i++) {",
	"try {",
	"$reply=$ping.Send($env:PF_PING_HOST,1000)",
	"if ($reply.Status -eq 'Success') { $samples += [double]$reply.RoundtripTime } else { $samples += $null }",
	"} catch { $samples += $null }",
	"if ($i -lt ([int]$env:PF_PING_COUNT - 1)) { Start-Sleep -Milliseconds ([int]$env:PF_PING_INTERVAL) }",
	"}",
	"$ping.Dispose()",
	"$samples | ConvertTo-Json -Compress"
].join("; ");
var LatencyHistoryFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	results: zod.z.array(LatencyTestResultSchema).max(HISTORY_LIMIT$1)
}).strict();
function invalid(messageKey) {
	return new AppErrorException(createAppError({
		code: "VALIDATION",
		messageKey,
		retryable: false
	}));
}
function safeJson$5(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
function roundOne(value) {
	return Math.round(value * 10) / 10;
}
function parseIPv4(value) {
	const parts = value.trim().split(".");
	if (parts.length !== 4) return null;
	const octets = parts.map((part) => Number.parseInt(part, 10));
	if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) return null;
	return octets.join(".");
}
function samplesFromOutput(stdout, count) {
	const parsed = safeJson$5(stdout);
	const raw = Array.isArray(parsed) ? parsed : parsed === null ? [] : [parsed];
	return Array.from({ length: count }, (_, index) => {
		const value = raw[index];
		return typeof value === "number" && Number.isFinite(value) && value >= 0 ? roundOne(value) : null;
	});
}
function calculatePingResult(targetId, host, samples, errorKey) {
	const receivedSamples = samples.filter((sample) => sample !== null);
	const sent = samples.length;
	const received = receivedSamples.length;
	const lossPercent = sent === 0 ? 0 : roundOne((sent - received) / sent * 100);
	if (receivedSamples.length === 0) return {
		targetId,
		host,
		sent,
		received: 0,
		lossPercent: 100,
		minMs: null,
		avgMs: null,
		maxMs: null,
		jitterMs: null,
		samplesMs: [...samples],
		...errorKey ? { errorKey } : {}
	};
	const avg = receivedSamples.reduce((sum, sample) => sum + sample, 0) / receivedSamples.length;
	const jitterValues = [];
	for (let index = 1; index < samples.length; index += 1) {
		const previous = samples[index - 1];
		const current = samples[index];
		if (previous !== null && previous !== void 0 && current !== null && current !== void 0) jitterValues.push(Math.abs(current - previous));
	}
	return {
		targetId,
		host,
		sent,
		received,
		lossPercent,
		minMs: roundOne(Math.min(...receivedSamples)),
		avgMs: roundOne(avg),
		maxMs: roundOne(Math.max(...receivedSamples)),
		jitterMs: jitterValues.length > 0 ? roundOne(jitterValues.reduce((sum, value) => sum + value, 0) / jitterValues.length) : null,
		samplesMs: [...samples],
		...errorKey ? { errorKey } : {}
	};
}
var LatencyHistoryStore = class {
	directory;
	filePath;
	constructor(directory) {
		this.directory = directory;
		this.filePath = node_path.default.join(directory, "latency-history.json");
	}
	async list() {
		try {
			const raw = await readJsonFile(this.filePath, HISTORY_MAX_BYTES$1);
			if (raw === null) return [];
			const parsed = LatencyHistoryFileSchema.safeParse(raw);
			return parsed.success ? [...parsed.data.results] : [];
		} catch {
			return [];
		}
	}
	async append(result) {
		const next = [result, ...await this.list()].slice(0, HISTORY_LIMIT$1);
		await writeJsonAtomic(this.filePath, {
			schemaVersion: 1,
			results: next
		}, this.directory);
	}
};
var DefaultLatencyService = class {
	executor;
	store;
	clock;
	ids;
	constructor(options) {
		this.executor = options.executor;
		this.store = new LatencyHistoryStore(options.directory);
		this.clock = options.clock;
		this.ids = options.ids ?? { uuid: () => (0, node_crypto.randomUUID)() };
	}
	async runLatencyTest(rawRequest) {
		const parsed = LatencyTestRequestSchema.safeParse(rawRequest);
		if (!parsed.success) throw invalid("errors.network.invalidLatencyRequest");
		const request = parsed.data;
		const startedAt = this.clock.now().toISOString();
		const gateway = request.targets.includes("gateway") ? await this.resolveGateway() : null;
		const targets = await Promise.all(request.targets.map(async (targetId) => {
			if (targetId === "gateway") {
				if (!gateway) return calculatePingResult("gateway", "gateway", Array.from({ length: request.pingCount }, () => null), "errors.network.gatewayUnavailable");
				return this.pingTarget("gateway", gateway, "gateway", request.pingCount, request.intervalMs);
			}
			return this.pingTarget(targetId, TARGET_HOSTS[targetId], TARGET_HOSTS[targetId], request.pingCount, request.intervalMs);
		}));
		const averageValues = targets.map((target) => target.avgMs).filter((value) => value !== null);
		const jitterValues = targets.map((target) => target.jitterMs).filter((value) => value !== null);
		const sent = targets.reduce((sum, target) => sum + target.sent, 0);
		const received = targets.reduce((sum, target) => sum + target.received, 0);
		const result = LatencyTestResultSchema.parse({
			schemaVersion: 1,
			id: this.ids.uuid(),
			startedAt,
			finishedAt: this.clock.now().toISOString(),
			targets,
			averageMs: averageValues.length > 0 ? roundOne(averageValues.reduce((sum, value) => sum + value, 0) / averageValues.length) : null,
			jitterMs: jitterValues.length > 0 ? roundOne(jitterValues.reduce((sum, value) => sum + value, 0) / jitterValues.length) : null,
			lossPercent: sent === 0 ? 0 : roundOne((sent - received) / sent * 100)
		});
		await this.store.append(result);
		return result;
	}
	async getHistory(limit = DEFAULT_HISTORY_LIMIT) {
		if (!Number.isInteger(limit) || limit < 1 || limit > HISTORY_LIMIT$1) throw invalid("errors.network.invalidHistoryLimit");
		return (await this.store.list()).slice(0, limit);
	}
	async compareLatest() {
		const results = await this.store.list();
		const current = results[0];
		if (!current) return null;
		const previous = results[1] ?? null;
		if (!previous) return {
			currentResultId: current.id,
			previousResultId: null,
			averageDeltaMs: null,
			jitterDeltaMs: null,
			lossDeltaPercent: null,
			verdict: "unknown"
		};
		const averageDeltaMs = current.averageMs !== null && previous.averageMs !== null ? roundOne(current.averageMs - previous.averageMs) : null;
		const jitterDeltaMs = current.jitterMs !== null && previous.jitterMs !== null ? roundOne(current.jitterMs - previous.jitterMs) : null;
		const lossDeltaPercent = roundOne(current.lossPercent - previous.lossPercent);
		let verdict = "unknown";
		if (lossDeltaPercent <= -1) verdict = "improved";
		else if (lossDeltaPercent >= 1) verdict = "worse";
		else if (averageDeltaMs !== null) {
			const threshold = Math.max(2, (previous.averageMs ?? 0) * .05);
			if (averageDeltaMs <= -threshold) verdict = "improved";
			else if (averageDeltaMs >= threshold) verdict = "worse";
			else verdict = "unchanged";
		}
		return {
			currentResultId: current.id,
			previousResultId: previous.id,
			averageDeltaMs,
			jitterDeltaMs,
			lossDeltaPercent,
			verdict
		};
	}
	async flushDns() {
		const result = await this.runPowerShell([POWERSHELL_PREFIX$2, "Clear-DnsClientCache"].join("; "), "network.dns.flush", 2e4);
		return DnsCacheFlushResultSchema.parse({
			success: result !== null,
			messageKey: result !== null ? "network.dns.flushSuccess" : "errors.network.dnsFlushFailed"
		});
	}
	async resolveGateway() {
		const result = await this.runPowerShell(GATEWAY_SCRIPT, "network.latency.gateway", 15e3);
		if (!result) return null;
		const match = result.stdout.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/);
		return match ? parseIPv4(match[0]) : null;
	}
	async pingTarget(targetId, host, displayHost, count, intervalMs) {
		const result = await this.runPowerShell(PING_SCRIPT, "network.latency.ping", Math.min(12e4, count * (intervalMs + 1200) + 5e3), {
			PF_PING_HOST: host,
			PF_PING_COUNT: String(count),
			PF_PING_INTERVAL: String(intervalMs)
		});
		if (!result) return calculatePingResult(targetId, displayHost, Array.from({ length: count }, () => null), "errors.network.latencyFailed");
		return calculatePingResult(targetId, displayHost, samplesFromOutput(result.stdout, count));
	}
	async runPowerShell(script, purpose, timeoutMs, env = {}) {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				script
			],
			purpose,
			requiresElevation: false,
			timeoutMs,
			sensitiveOutput: true,
			env
		};
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0 || result.timedOut) return null;
			return result;
		} catch {
			return null;
		}
	}
};
// src/main/network/index.ts
function createLatencyService(options) {
	return new DefaultLatencyService({
		executor: options.executor,
		directory: node_path.default.join(options.userDataPath, "network"),
		clock: options.clock,
		...options.ids ? { ids: options.ids } : {}
	});
}
// src/main/overlay/overlayMetricsService.ts
var SYSTEM_METRICS_SCRIPT = [
	[
		"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
		"$ProgressPreference='SilentlyContinue'",
		"$ErrorActionPreference='Stop'"
	].join("; "),
	"$cpu=(Get-CimInstance -ClassName Win32_Processor -ErrorAction Stop | Measure-Object -Property LoadPercentage -Average).Average",
	"$os=Get-CimInstance -ClassName Win32_OperatingSystem -ErrorAction Stop",
	"$total=[double]$os.TotalVisibleMemorySize",
	"$free=[double]$os.FreePhysicalMemory",
	"$ram=$null",
	"if ($total -gt 0) { $ram=[math]::Round((($total-$free)/$total)*100,1) }",
	"[ordered]@{cpuPercent=$cpu;ramPercent=$ram}|ConvertTo-Json -Compress"
].join("; ");
var CACHE_TTL_MS = 3e3;
function clampPercent$1(value) {
	if (typeof value !== "number" || !Number.isFinite(value)) return null;
	return Math.min(100, Math.max(0, Math.round(value * 10) / 10));
}
function safeJson$4(stdout) {
	try {
		return JSON.parse(stdout);
	} catch {
		return null;
	}
}
/**
* Métricas somente leitura do mini-overlay. CPU/RAM vêm de CIM; ping é o último
* teste persistido. FPS/GPU continuam nulos nesta fase e a UI não inventa.
*/
var OverlayMetricsService = class {
	executor;
	latency;
	clock;
	cached = null;
	inFlight = null;
	constructor(options) {
		this.executor = options.executor;
		this.latency = options.latency;
		this.clock = options.clock;
	}
	async collect() {
		if (this.cached && this.cached.expiresAt > Date.now()) return this.cached.value;
		if (this.inFlight) return this.inFlight;
		this.inFlight = this.collectInternal().finally(() => {
			this.inFlight = null;
		});
		return this.inFlight;
	}
	async collectInternal() {
		const [system, history] = await Promise.all([this.readSystemMetrics(), this.readLatency().catch(() => null)]);
		const metrics = OverlayMetricsSchema.parse({
			capturedAt: this.clock.now().toISOString(),
			cpuPercent: system.cpuPercent,
			ramPercent: system.ramPercent,
			gpuPercent: null,
			pingMs: history?.[0]?.averageMs ?? null,
			fps: null,
			fpsSource: "none"
		});
		this.cached = {
			value: metrics,
			expiresAt: Date.now() + CACHE_TTL_MS
		};
		return metrics;
	}
	async readSystemMetrics() {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				SYSTEM_METRICS_SCRIPT
			],
			purpose: "overlay.metrics.system",
			requiresElevation: false,
			timeoutMs: 15e3,
			sensitiveOutput: true,
			env: {}
		};
		let result;
		try {
			result = await this.executor.run(request);
		} catch {
			return {
				cpuPercent: null,
				ramPercent: null
			};
		}
		if (result.exitCode !== 0 || result.timedOut) return {
			cpuPercent: null,
			ramPercent: null
		};
		const payload = safeJson$4(result.stdout);
		if (!payload || typeof payload !== "object") return {
			cpuPercent: null,
			ramPercent: null
		};
		const record = payload;
		return {
			cpuPercent: clampPercent$1(record.cpuPercent),
			ramPercent: clampPercent$1(record.ramPercent)
		};
	}
	async readLatency() {
		return this.latency.getHistory(1);
	}
};
// src/main/overlay/overlayService.ts
var OVERLAY_WIDTH = 336;
var OVERLAY_MIN_HEIGHT = 152;
var METRIC_TILE_HEIGHT = 48;
var METRIC_ROW_GAP = 6;
var OVERLAY_CHROME_HEIGHT = 112;
var EDGE_MARGIN = 24;
/** Altura acompanha a quantidade de métricas visíveis; nada fica cortado. */
function overlayWindowHeight(settings) {
	const visibleMetrics = [
		settings.showCpu,
		settings.showRam,
		settings.showPing,
		settings.showGpu,
		settings.showFps
	].filter(Boolean).length;
	const rows = Math.max(1, Math.ceil(visibleMetrics / 2));
	return OVERLAY_CHROME_HEIGHT + rows * METRIC_TILE_HEIGHT + (rows - 1) * METRIC_ROW_GAP;
}
/**
* Mini-overlay: janela frameless, transparente e always-on-top que carrega o
* mesmo renderer sandboxed com `?overlay=1`. Não injeta código em jogos, não é
* hook e não recebe privilégios extras.
*/
var OverlayService = class {
	options;
	window = null;
	destroying = false;
	lastPosition = null;
	constructor(options) {
		this.options = options;
	}
	getWindow() {
		return this.window;
	}
	getSettings() {
		return this.options.settings.getOverlaySettings();
	}
	initialize() {
		this.apply(this.getSettings());
	}
	updateSettings(settings) {
		const saved = this.options.settings.setOverlaySettings(settings);
		this.apply(saved);
		return saved;
	}
	apply(settings = this.getSettings()) {
		if (!settings.enabled) {
			this.destroy();
			return;
		}
		try {
			if (!this.window || this.window.isDestroyed()) {
				this.create(settings);
				return;
			}
			const desiredHeight = overlayWindowHeight(settings);
			const resized = (this.window.getSize()[1] ?? OVERLAY_MIN_HEIGHT) !== desiredHeight;
			if (resized) this.window.setSize(OVERLAY_WIDTH, desiredHeight);
			if (resized || this.lastPosition !== settings.position) this.position(settings);
			this.window.setOpacity(settings.opacity);
			this.window.setAlwaysOnTop(true, "screen-saver");
			if (!this.window.isVisible()) this.window.showInactive();
		} catch {
			this.options.logger?.warn("overlay.apply_failed");
		}
	}
	dispose() {
		this.destroy();
	}
	create(settings) {
		this.destroying = false;
		const window = new electron.BrowserWindow({
			width: OVERLAY_WIDTH,
			height: overlayWindowHeight(settings),
			minWidth: 280,
			minHeight: OVERLAY_MIN_HEIGHT,
			show: false,
			frame: false,
			transparent: true,
			backgroundColor: "#00000000",
			hasShadow: false,
			resizable: false,
			minimizable: false,
			maximizable: false,
			fullscreenable: false,
			skipTaskbar: true,
			alwaysOnTop: true,
			title: "PostFormat mini-overlay",
			autoHideMenuBar: true,
			webPreferences: {
				preload: this.options.preloadPath,
				contextIsolation: true,
				nodeIntegration: false,
				nodeIntegrationInWorker: false,
				nodeIntegrationInSubFrames: false,
				sandbox: true,
				webSecurity: true,
				allowRunningInsecureContent: false,
				webviewTag: false,
				navigateOnDragDrop: false,
				spellcheck: false,
				devTools: this.options.isDev
			}
		});
		this.window = window;
		window.setAlwaysOnTop(true, "screen-saver");
		window.setSkipTaskbar(true);
		window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
		window.webContents.on("will-navigate", (event) => {
			event.preventDefault();
		});
		window.webContents.on("will-redirect", (event) => {
			event.preventDefault();
		});
		this.position(settings);
		window.setOpacity(settings.opacity);
		window.on("close", (event) => {
			if (this.destroying) return;
			event.preventDefault();
			const current = this.options.settings.getOverlaySettings();
			this.options.settings.setOverlaySettings({
				...current,
				enabled: false
			});
			this.destroy();
		});
		window.on("closed", () => {
			if (this.window === window) this.window = null;
		});
		window.once("ready-to-show", () => {
			if (!window.isDestroyed() && this.options.settings.getOverlaySettings().enabled) window.showInactive();
		});
		if (this.options.isDev && this.options.devUrl) {
			const url = new URL(this.options.devUrl);
			url.searchParams.set("overlay", "1");
			window.loadURL(url.toString()).catch(() => this.options.logger?.warn("overlay.load_failed"));
		} else window.loadFile(this.options.rendererIndexPath, { query: { overlay: "1" } }).catch(() => this.options.logger?.warn("overlay.load_failed"));
		this.options.logger?.info("overlay.created");
	}
	position(settings) {
		if (!this.window) return;
		const area = electron.screen.getPrimaryDisplay().workArea;
		const size = this.window.getSize();
		const width = size[0] ?? OVERLAY_WIDTH;
		const height = size[1] ?? OVERLAY_MIN_HEIGHT;
		const left = area.x + EDGE_MARGIN;
		const right = area.x + area.width - width - EDGE_MARGIN;
		const top = area.y + EDGE_MARGIN;
		const bottom = area.y + area.height - height - EDGE_MARGIN;
		const [x, y] = settings.position === "top-right" ? [right, top] : settings.position === "bottom-left" ? [left, bottom] : settings.position === "bottom-right" ? [right, bottom] : [left, top];
		this.window.setPosition(Math.round(x), Math.round(y));
		this.lastPosition = settings.position;
	}
	destroy() {
		if (!this.window) return;
		this.destroying = true;
		const window = this.window;
		this.window = null;
		this.lastPosition = null;
		if (!window.isDestroyed()) window.destroy();
		this.options.logger?.info("overlay.destroyed");
	}
};
var WINGET_PACKAGES = Object.freeze([
	{
		id: "Google.Chrome",
		name: "Google Chrome",
		publisher: "Google",
		description: "Navegador Chromium do Google, com sincronização oficial.",
		category: "browsers",
		recommended: true,
		tags: ["navegador", "browser"]
	},
	{
		id: "Mozilla.Firefox",
		name: "Mozilla Firefox",
		publisher: "Mozilla",
		description: "Navegador Firefox, com bloqueio de rastreadores.",
		category: "browsers",
		tags: [
			"navegador",
			"browser",
			"privacidade"
		]
	},
	{
		id: "Microsoft.VisualStudioCode",
		name: "Visual Studio Code",
		publisher: "Microsoft",
		description: "Editor de código leve e extensível.",
		category: "development",
		collections: ["developer"],
		recommended: true,
		tags: ["editor", "codigo"]
	},
	{
		id: "Git.Git",
		name: "Git",
		publisher: "Git Project",
		description: "Controle de versão distribuído.",
		category: "development",
		collections: ["developer"],
		recommended: true,
		tags: ["git", "codigo"]
	},
	{
		id: "OpenJS.NodeJS.LTS",
		name: "Node.js LTS",
		publisher: "OpenJS Foundation",
		description: "Runtime JavaScript LTS.",
		category: "development",
		collections: ["developer"],
		tags: ["node", "javascript"]
	},
	{
		id: "Python.Python.3.12",
		name: "Python 3.12",
		publisher: "Python Software Foundation",
		description: "Interpretador Python 3.12 estável.",
		category: "development",
		collections: ["developer"],
		tags: ["python"]
	},
	{
		id: "Microsoft.PowerShell",
		name: "PowerShell 7",
		publisher: "Microsoft",
		description: "Shell e linguagem de scripts multiplataforma da Microsoft.",
		category: "development",
		collections: ["developer"],
		tags: ["shell", "terminal"]
	},
	{
		id: "Microsoft.WindowsTerminal",
		name: "Windows Terminal",
		publisher: "Microsoft",
		description: "Terminal moderno com abas e perfis.",
		category: "utilities",
		collections: ["developer"],
		tags: ["terminal", "shell"]
	},
	{
		id: "Microsoft.PowerToys",
		name: "Microsoft PowerToys",
		publisher: "Microsoft",
		description: "Utilitários oficiais para produtividade no Windows.",
		category: "utilities",
		recommended: true,
		tags: ["produtividade", "janelas"]
	},
	{
		id: "Notepad++.Notepad++",
		name: "Notepad++",
		publisher: "Notepad++ Team",
		description: "Editor de texto com syntax highlighting.",
		category: "utilities",
		tags: ["editor", "texto"]
	},
	{
		id: "7zip.7zip",
		name: "7-Zip",
		publisher: "Igor Pavlov",
		description: "Compactador e descompactador de arquivos.",
		category: "utilities",
		recommended: true,
		tags: ["zip", "arquivos"]
	},
	{
		id: "VideoLAN.VLC",
		name: "VLC media player",
		publisher: "VideoLAN",
		description: "Reprodutor de mídia com codecs amplos.",
		category: "media",
		recommended: true,
		tags: ["video", "audio"]
	},
	{
		id: "OBSProject.OBSStudio",
		name: "OBS Studio",
		publisher: "OBS Project",
		description: "Gravação e transmissão de vídeo.",
		category: "creator",
		collections: ["creator", "gamer"],
		tags: ["gravacao", "stream"]
	},
	{
		id: "GIMP.GIMP",
		name: "GIMP",
		publisher: "GIMP Team",
		description: "Edição de imagens e fotos.",
		category: "creator",
		collections: ["creator"],
		tags: ["imagem", "foto"]
	},
	{
		id: "BlenderFoundation.Blender",
		name: "Blender",
		publisher: "Blender Foundation",
		description: "Modelagem 3D, animação e renderização.",
		category: "creator",
		collections: ["creator"],
		tags: ["3d", "modelagem"]
	},
	{
		id: "Audacity.Audacity",
		name: "Audacity",
		publisher: "Audacity Team",
		description: "Edição e gravação de áudio.",
		category: "media",
		collections: ["creator"],
		tags: ["audio", "gravacao"]
	},
	{
		id: "TheDocumentFoundation.LibreOffice",
		name: "LibreOffice",
		publisher: "The Document Foundation",
		description: "Suíte de escritório gratuita e aberta.",
		category: "office",
		collections: ["office", "student"],
		recommended: true,
		tags: [
			"texto",
			"planilha",
			"apresentacao"
		]
	},
	{
		id: "Zoom.Zoom",
		name: "Zoom Workplace",
		publisher: "Zoom",
		description: "Reuniões e chamadas de vídeo.",
		category: "communication",
		collections: ["office", "student"],
		tags: ["reuniao", "video"]
	},
	{
		id: "SlackTechnologies.Slack",
		name: "Slack",
		publisher: "Slack Technologies",
		description: "Comunicação de equipes por canais.",
		category: "communication",
		collections: ["office", "student"],
		tags: ["chat", "equipe"]
	},
	{
		id: "Telegram.TelegramDesktop",
		name: "Telegram Desktop",
		publisher: "Telegram",
		description: "Mensageiro Telegram para desktop.",
		category: "communication",
		tags: ["chat", "mensagem"]
	},
	{
		id: "Discord.Discord",
		name: "Discord",
		publisher: "Discord Inc.",
		description: "Voz, vídeo e texto para comunidades e jogos.",
		category: "communication",
		collections: ["gamer"],
		recommended: true,
		tags: [
			"chat",
			"voz",
			"jogos"
		]
	},
	{
		id: "Spotify.Spotify",
		name: "Spotify",
		publisher: "Spotify AB",
		description: "Streaming de música e podcasts.",
		category: "media",
		collections: ["gamer"],
		tags: ["musica", "podcast"]
	},
	{
		id: "Valve.Steam",
		name: "Steam",
		publisher: "Valve",
		description: "Loja e biblioteca de jogos da Valve.",
		category: "gaming",
		collections: ["gamer"],
		recommended: true,
		tags: ["jogos", "launcher"]
	},
	{
		id: "EpicGames.EpicGamesLauncher",
		name: "Epic Games Launcher",
		publisher: "Epic Games",
		description: "Launcher da Epic Games Store.",
		category: "gaming",
		collections: ["gamer"],
		tags: ["jogos", "launcher"]
	},
	{
		id: "GOG.Galaxy",
		name: "GOG Galaxy",
		publisher: "GOG",
		description: "Launcher e biblioteca da GOG.",
		category: "gaming",
		collections: ["gamer"],
		tags: ["jogos", "launcher"]
	},
	{
		id: "Bitwarden.Bitwarden",
		name: "Bitwarden",
		publisher: "Bitwarden",
		description: "Gerenciador de senhas open source.",
		category: "security",
		tags: ["senhas", "seguranca"]
	},
	{
		id: "KeePassXCTeam.KeePassXC",
		name: "KeePassXC",
		publisher: "KeePassXC Team",
		description: "Cofre de senhas local e open source.",
		category: "security",
		tags: [
			"senhas",
			"seguranca",
			"local"
		]
	},
	{
		id: "GitHub.GitHubDesktop",
		name: "GitHub Desktop",
		publisher: "GitHub",
		description: "Cliente desktop do GitHub.",
		category: "development",
		collections: ["developer"],
		tags: ["git", "github"]
	},
	{
		id: "Docker.DockerDesktop",
		name: "Docker Desktop",
		publisher: "Docker",
		description: "Contêineres no Windows. Requer licença conforme o uso.",
		category: "development",
		collections: ["developer"],
		tags: ["docker", "containers"]
	},
	{
		id: "Postman.Postman",
		name: "Postman",
		publisher: "Postman",
		description: "Teste e documentação de APIs.",
		category: "development",
		collections: ["developer"],
		tags: ["api", "http"]
	},
	{
		id: "Figma.Figma",
		name: "Figma",
		publisher: "Figma",
		description: "Design de interfaces e protótipos.",
		category: "creator",
		collections: ["creator"],
		tags: ["design", "ui"]
	}
].map((input) => WingetPackageSchema.parse({
	id: input.id,
	name: input.name,
	publisher: input.publisher,
	description: { "pt-BR": input.description },
	category: input.category,
	collections: [...input.collections ?? []],
	iconKey: input.category,
	tags: [...input.tags ?? []],
	recommended: input.recommended ?? false,
	requiresRestartHint: false
})));
var packageIdSet = new Set(WINGET_PACKAGES.map((pkg) => pkg.id));
var PROGRAM_COLLECTIONS = Object.freeze([
	{
		id: "gamer",
		name: "Gamer",
		description: "Launchers, comunicação e ferramentas para jogar.",
		packageIds: [
			"Valve.Steam",
			"EpicGames.EpicGamesLauncher",
			"GOG.Galaxy",
			"Discord.Discord",
			"Spotify.Spotify",
			"OBSProject.OBSStudio"
		]
	},
	{
		id: "developer",
		name: "Programador",
		description: "Editores, runtimes, terminal e Git.",
		packageIds: [
			"Microsoft.VisualStudioCode",
			"Git.Git",
			"OpenJS.NodeJS.LTS",
			"Python.Python.3.12",
			"Microsoft.PowerShell",
			"Microsoft.WindowsTerminal",
			"GitHub.GitHubDesktop",
			"Docker.DockerDesktop",
			"Postman.Postman"
		]
	},
	{
		id: "office",
		name: "Escritório",
		description: "Documentos, reuniões e comunicação de trabalho.",
		packageIds: [
			"TheDocumentFoundation.LibreOffice",
			"Zoom.Zoom",
			"SlackTechnologies.Slack",
			"Telegram.TelegramDesktop"
		]
	},
	{
		id: "creator",
		name: "Criador de conteúdo",
		description: "Vídeo, imagem, áudio e design.",
		packageIds: [
			"OBSProject.OBSStudio",
			"GIMP.GIMP",
			"BlenderFoundation.Blender",
			"Audacity.Audacity",
			"Figma.Figma"
		]
	},
	{
		id: "student",
		name: "Estudante",
		description: "Escritório, reuniões e navegador.",
		packageIds: [
			"TheDocumentFoundation.LibreOffice",
			"Zoom.Zoom",
			"SlackTechnologies.Slack",
			"Mozilla.Firefox"
		]
	}
].map((collection) => ProgramCollectionSchema.parse({
	id: collection.id,
	name: { "pt-BR": collection.name },
	description: { "pt-BR": collection.description },
	packageIds: collection.packageIds.filter((id) => packageIdSet.has(id))
})));
function isCatalogPackageId(packageId) {
	return packageIdSet.has(packageId);
}
var PERIPHERAL_CATALOG = Object.freeze([
	{
		id: "logitech-g-hub",
		name: "Logitech G HUB",
		vendor: "Logitech",
		description: "Central oficial para mouse, teclado, headset e volante Logitech G.",
		category: "mouse",
		officialUrl: "https://www.logitechg.com/en-us/innovation/g-hub.html",
		usbVendorIds: ["046d"]
	},
	{
		id: "razer-synapse",
		name: "Razer Synapse",
		vendor: "Razer",
		description: "Driver e configuração oficial de periféricos Razer.",
		category: "mouse",
		officialUrl: "https://www.razer.com/synapse-3",
		usbVendorIds: ["1532"]
	},
	{
		id: "corsair-icue",
		name: "Corsair iCUE",
		vendor: "Corsair",
		description: "Controle oficial de iluminação, ventoinhas e periféricos Corsair.",
		category: "other",
		officialUrl: "https://www.corsair.com/us/en/s/icue",
		usbVendorIds: ["1b1c"]
	},
	{
		id: "steelseries-gg",
		name: "SteelSeries GG",
		vendor: "SteelSeries",
		description: "Software oficial da SteelSeries para áudio e periféricos.",
		category: "headset",
		officialUrl: "https://steelseries.com/gg",
		usbVendorIds: ["1038"]
	},
	{
		id: "hyperx-ngenuity",
		name: "HyperX NGENUITY",
		vendor: "HyperX",
		description: "Configuração oficial de periféricos HyperX.",
		category: "headset",
		officialUrl: "https://www.hyperx.com/pages/ngenuity",
		usbVendorIds: ["0951"]
	},
	{
		id: "redragon-downloads",
		name: "Redragon Drivers",
		vendor: "Redragon",
		description: "Drivers e softwares oficiais dos periféricos Redragon.",
		category: "keyboard",
		officialUrl: "https://www.redragongaming.com/pages/downloads",
		usbVendorIds: ["0c45"]
	},
	{
		id: "nvidia-app",
		name: "NVIDIA App",
		vendor: "NVIDIA",
		description: "Driver e painel oficial das GPUs NVIDIA.",
		category: "gpu",
		officialUrl: "https://www.nvidia.com/en-us/software/nvidia-app/",
		gpuVendors: ["nvidia"]
	},
	{
		id: "amd-adrenalin",
		name: "AMD Software: Adrenalin",
		vendor: "AMD",
		description: "Driver e painel oficial das GPUs AMD Radeon.",
		category: "gpu",
		officialUrl: "https://www.amd.com/en/support",
		gpuVendors: ["amd"]
	},
	{
		id: "intel-driver-support",
		name: "Intel Driver & Support Assistant",
		vendor: "Intel",
		description: "Atualizações oficiais de drivers Intel.",
		category: "gpu",
		officialUrl: "https://www.intel.com/content/www/us/en/support/detect.html",
		gpuVendors: ["intel"]
	},
	{
		id: "realtek-audio",
		name: "Realtek Audio",
		vendor: "Realtek",
		description: "Downloads oficiais de áudio Realtek. Prefira o driver da fabricante do notebook.",
		category: "audio",
		officialUrl: "https://www.realtek.com/Download/List?cate_id=593"
	}
].map((input) => PeripheralCatalogEntrySchema.parse({
	id: input.id,
	name: input.name,
	vendor: input.vendor,
	description: { "pt-BR": input.description },
	category: input.category,
	...input.wingetId ? { wingetId: input.wingetId } : {},
	officialUrl: input.officialUrl,
	matcher: {
		gpuVendors: [...input.gpuVendors ?? []],
		usbVendorIds: [...input.usbVendorIds ?? []]
	}
})));
function findPeripheral(peripheralId) {
	return PERIPHERAL_CATALOG.find((entry) => entry.id === peripheralId) ?? null;
}
// src/main/programs/wingetParser.ts
/** Parsers dos textos fixos do winget/registro. Nunca executam comandos. */
function parseWingetUpgradeOutput(stdout) {
	const lines = stdout.split(/\r?\n/);
	const entries = [];
	const seen = /* @__PURE__ */ new Set();
	let inTable = false;
	for (const rawLine of lines) {
		const line = rawLine.trimEnd();
		if (!line.trim()) continue;
		if (/^-{3,}/.test(line.trim())) {
			inTable = true;
			continue;
		}
		if (!inTable) continue;
		const parts = line.split(/\s{2,}/).map((part) => part.trim());
		if (parts.length < 5) continue;
		const [displayName, packageId, currentVersion, availableVersion] = parts;
		if (!displayName || !packageId || !currentVersion || !availableVersion) continue;
		if (!WingetPackageIdSchema.safeParse(packageId).success) continue;
		if (seen.has(packageId)) continue;
		const parsed = WingetUpgradeEntrySchema.safeParse({
			packageId,
			displayName: displayName.slice(0, 240),
			currentVersion: currentVersion.slice(0, 80),
			availableVersion: availableVersion.slice(0, 80),
			...parts[4] ? { source: parts[4].slice(0, 80) } : {}
		});
		if (parsed.success) {
			seen.add(packageId);
			entries.push(parsed.data);
		}
	}
	return entries;
}
/**
* `winget list` usa uma tabela com colunas separadas por dois ou mais espaços.
* Só aceitamos IDs que passam pelo schema oficial; nomes não são usados como
* entrada de comando, apenas para correlacionar a lista do registro.
*/
function parseWingetListOutput(stdout) {
	const lines = stdout.split(/\r?\n/);
	const entries = [];
	const seen = /* @__PURE__ */ new Set();
	let inTable = false;
	for (const rawLine of lines) {
		const line = rawLine.trimEnd();
		if (!line.trim()) continue;
		if (/^-{3,}/.test(line.trim())) {
			inTable = true;
			continue;
		}
		if (!inTable) continue;
		const parts = line.split(/\s{2,}/).map((part) => part.trim());
		if (parts.length < 3) continue;
		const displayName = parts[0];
		const packageId = parts[1];
		const version = parts[2] ?? null;
		if (!displayName || !packageId || !WingetPackageIdSchema.safeParse(packageId).success) continue;
		if (seen.has(packageId)) continue;
		seen.add(packageId);
		entries.push({
			packageId,
			displayName: displayName.slice(0, 240),
			version: version?.slice(0, 80) ?? null
		});
	}
	return entries;
}
function normalizeProgramName(value) {
	return value.replace(/[®™©]/g, "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function hashInstalledProgramId(displayName, publisher) {
	return (0, node_crypto.createHash)("sha256").update(`${displayName.trim().toLowerCase()}|${(publisher ?? "").trim().toLowerCase()}`).digest("hex");
}
function asString(value) {
	return typeof value === "string" && value.trim() ? value.trim() : null;
}
function parseInstalledPrograms(raw) {
	const records = Array.isArray(raw) ? raw : raw && typeof raw === "object" ? [raw] : [];
	const programs = [];
	const seen = /* @__PURE__ */ new Set();
	for (const record of records) {
		const displayName = asString(record.DisplayName);
		if (!displayName) continue;
		const publisher = asString(record.Publisher);
		const id = hashInstalledProgramId(displayName, publisher);
		if (seen.has(id)) continue;
		seen.add(id);
		const estimatedKb = typeof record.EstimatedSize === "number" && Number.isFinite(record.EstimatedSize) ? record.EstimatedSize : null;
		const parsed = InstalledProgramSchema.safeParse({
			id,
			wingetId: null,
			displayName: displayName.slice(0, 240),
			publisher: publisher?.slice(0, 200) ?? null,
			version: asString(record.DisplayVersion)?.slice(0, 80) ?? null,
			installDate: asString(record.InstallDate)?.slice(0, 40) ?? null,
			source: "registry",
			estimatedSizeMb: estimatedKb !== null ? Math.round(estimatedKb / 1024 * 10) / 10 : null
		});
		if (parsed.success) programs.push(parsed.data);
	}
	return programs.sort((a, b) => a.displayName.localeCompare(b.displayName));
}
// src/main/programs/wingetService.ts
var INSTALL_ARGS = (packageId, action) => [
	action,
	"--id",
	packageId,
	"-e",
	"--silent",
	...action === "uninstall" ? [] : ["--accept-package-agreements"],
	"--accept-source-agreements",
	"--disable-interactivity"
];
var REGISTRY_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$paths=@('HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*')",
	"Get-ItemProperty $paths -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -and -not $_.SystemComponent } | Select-Object DisplayName,Publisher,DisplayVersion,InstallDate,EstimatedSize | ConvertTo-Json -Compress -Depth 3"
].join("; ");
function wingetError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function safeJson$3(stdout) {
	try {
		return JSON.parse(stdout.trim());
	} catch {
		return null;
	}
}
var DefaultWingetService = class {
	executor;
	logger;
	clock;
	jobs = /* @__PURE__ */ new Map();
	installedCache = null;
	upgradesCache = null;
	wingetListCache = null;
	knownUpgradeIds = /* @__PURE__ */ new Set();
	knownInstalledWingetIds = /* @__PURE__ */ new Set();
	constructor(options) {
		this.executor = options.executor;
		this.logger = options.logger;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async getStatus() {
		const executablePath = process.env["LOCALAPPDATA"] ? node_path.default.join(process.env["LOCALAPPDATA"], "Microsoft", "WindowsApps", "winget.exe") : null;
		let appInstallerPresent = false;
		if (executablePath) try {
			appInstallerPresent = (await (0, node_fs_promises.stat)(executablePath)).isFile();
		} catch {
			appInstallerPresent = false;
		}
		try {
			const result = await this.executor.run({
				executable: "winget.exe",
				args: ["--version"],
				purpose: "winget.status",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: true,
				env: {}
			});
			const version = result.exitCode === 0 ? result.stdout.trim().slice(0, 80) : null;
			const available = result.exitCode === 0 && Boolean(version);
			if (!available) this.logger?.warn("winget.status_unavailable");
			return AppInstallerStatusSchema.parse({
				wingetAvailable: available,
				appInstallerPresent: appInstallerPresent || available,
				wingetVersion: version || null,
				messageKey: available ? "winget.status.ready" : "winget.status.missing"
			});
		} catch {
			return AppInstallerStatusSchema.parse({
				wingetAvailable: false,
				appInstallerPresent,
				wingetVersion: null,
				messageKey: "winget.status.missing"
			});
		}
	}
	async ensureAppInstaller() {
		return this.getStatus();
	}
	async getCatalog() {
		return {
			packages: WINGET_PACKAGES,
			collections: PROGRAM_COLLECTIONS
		};
	}
	async getInstalled(force = false) {
		if (!force && this.installedCache && this.installedCache.expiresAt > Date.now()) return this.installedCache.value;
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				REGISTRY_SCRIPT
			],
			purpose: "winget.installed.registry",
			requiresElevation: false,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: {}
		};
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0) throw new Error("registry query failed");
			const programs = parseInstalledPrograms(safeJson$3(result.stdout));
			const wingetNames = await this.getWingetListMap();
			const merged = wingetNames ? programs.map((program) => {
				const wingetId = wingetNames.get(normalizeProgramName(program.displayName));
				return wingetId ? {
					...program,
					wingetId
				} : program;
			}) : programs;
			this.knownInstalledWingetIds = new Set(merged.map((program) => program.wingetId).filter((id) => id !== null));
			this.installedCache = {
				value: merged,
				expiresAt: Date.now() + 3e5
			};
			return merged;
		} catch {
			throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.winget.installedFailed",
				retryable: true
			}));
		}
	}
	async getUpgrades() {
		if (this.upgradesCache && this.upgradesCache.expiresAt > Date.now()) return this.upgradesCache.value;
		try {
			const result = await this.executor.run({
				executable: "winget.exe",
				args: [
					"upgrade",
					"--include-unknown",
					"--accept-source-agreements",
					"--disable-interactivity"
				],
				purpose: "winget.upgrades",
				requiresElevation: false,
				timeoutMs: 12e4,
				sensitiveOutput: true,
				env: {}
			});
			const entries = result.exitCode === 0 ? parseWingetUpgradeOutput(result.stdout) : [];
			this.upgradesCache = {
				value: entries,
				expiresAt: Date.now() + 3e5
			};
			this.knownUpgradeIds = new Set(entries.map((entry) => entry.packageId));
			return entries;
		} catch {
			this.logger?.warn("winget.upgrades_failed");
			return [];
		}
	}
	async startInstall(packageIds) {
		const ids = this.validatePackageIds(packageIds, "install");
		return this.createJob("install", ids);
	}
	async startUpgrade(packageIds) {
		const ids = this.validatePackageIds(packageIds, "upgrade");
		return this.createJob("upgrade", ids);
	}
	async startUninstall(packageIds) {
		const request = WingetActionRequestSchema.parse({ packageIds: [...packageIds] });
		const unique = [...new Set(request.packageIds)];
		if (unique.length !== request.packageIds.length) throw wingetError("VALIDATION", "errors.winget.duplicatePackage");
		if (this.knownInstalledWingetIds.size === 0) await this.getInstalled(true);
		if (unique.filter((id) => !this.knownInstalledWingetIds.has(id)).length > 0) throw wingetError("BLOCKED", "errors.winget.packageNotInstalled");
		return this.createJob("uninstall", unique);
	}
	async getJob(jobId) {
		const internal = this.jobs.get(jobId);
		return internal ? WingetJobSchema.parse(internal.job) : null;
	}
	async cancel(jobId) {
		const internal = this.jobs.get(jobId);
		if (!internal) throw wingetError("NOT_FOUND", "errors.winget.jobNotFound");
		if (internal.job.status !== "queued" && internal.job.status !== "running") return;
		internal.cancelRequested = true;
		internal.job = {
			...internal.job,
			updatedAt: this.nowIso()
		};
	}
	async waitForJob(jobId, timeoutMs = 18e5) {
		const startedAt = Date.now();
		for (;;) {
			const job = await this.getJob(jobId);
			if (!job) throw wingetError("NOT_FOUND", "errors.winget.jobNotFound");
			if ([
				"succeeded",
				"failed",
				"partial",
				"cancelled"
			].includes(job.status)) return job;
			if (Date.now() - startedAt > timeoutMs) throw wingetError("VALIDATION", "errors.winget.jobTimeout");
			await new Promise((resolve) => setTimeout(resolve, 700));
		}
	}
	async getWingetListMap() {
		if (this.wingetListCache && this.wingetListCache.expiresAt > Date.now()) return this.wingetListCache.value;
		try {
			const result = await this.executor.run({
				executable: "winget.exe",
				args: [
					"list",
					"--accept-source-agreements",
					"--disable-interactivity"
				],
				purpose: "winget.list",
				requiresElevation: false,
				timeoutMs: 12e4,
				sensitiveOutput: true,
				env: {}
			});
			if (result.exitCode !== 0) return null;
			const map = /* @__PURE__ */ new Map();
			for (const entry of parseWingetListOutput(result.stdout)) {
				const key = normalizeProgramName(entry.displayName);
				if (key && !map.has(key)) map.set(key, entry.packageId);
			}
			this.wingetListCache = {
				value: map,
				expiresAt: Date.now() + 3e5
			};
			return map;
		} catch {
			this.logger?.warn("winget.list_failed");
			return null;
		}
	}
	validatePackageIds(packageIds, action) {
		const request = WingetActionRequestSchema.parse({ packageIds: [...packageIds] });
		const unique = [...new Set(request.packageIds)];
		if (unique.filter((id) => !isCatalogPackageId(id) && (action === "install" || !this.knownUpgradeIds.has(id))).length > 0) throw wingetError("BLOCKED", "errors.winget.packageNotAllowed");
		return unique;
	}
	createJob(action, packageIds) {
		const now = this.nowIso();
		const job = WingetJobSchema.parse({
			id: (0, node_crypto.randomUUID)(),
			action,
			status: "queued",
			packages: packageIds.map((packageId) => ({
				packageId,
				status: "queued",
				attempts: 0
			})),
			overallPercent: 0,
			startedAt: now,
			updatedAt: now
		});
		this.jobs.set(job.id, {
			job,
			cancelRequested: false
		});
		this.runJob(job.id, action);
		return { jobId: job.id };
	}
	async runJob(jobId, action) {
		const internal = this.jobs.get(jobId);
		if (!internal) return;
		internal.job = {
			...internal.job,
			status: "running",
			updatedAt: this.nowIso()
		};
		const total = internal.job.packages.length;
		let succeeded = 0;
		let failed = 0;
		for (const [index, packageState] of internal.job.packages.entries()) {
			if (internal.cancelRequested) {
				internal.job = {
					...internal.job,
					packages: internal.job.packages.map((pkg) => pkg.status === "queued" ? {
						...pkg,
						status: "cancelled"
					} : pkg),
					updatedAt: this.nowIso()
				};
				break;
			}
			internal.job = {
				...internal.job,
				packages: internal.job.packages.map((pkg) => pkg.packageId === packageState.packageId ? {
					...pkg,
					status: "running",
					attempts: pkg.attempts + 1
				} : pkg),
				updatedAt: this.nowIso()
			};
			try {
				const success = (await this.executor.run({
					executable: "winget.exe",
					args: INSTALL_ARGS(packageState.packageId, action),
					purpose: `winget.${action}`,
					requiresElevation: false,
					timeoutMs: 6e5,
					sensitiveOutput: true,
					env: {}
				})).exitCode === 0;
				if (success) succeeded += 1;
				else failed += 1;
				internal.job = {
					...internal.job,
					packages: internal.job.packages.map((pkg) => pkg.packageId === packageState.packageId ? {
						...pkg,
						status: success ? "succeeded" : "failed",
						...success ? {} : { error: {
							code: "IO",
							messageKey: "errors.winget.packageFailed",
							params: { packageId: packageState.packageId },
							retryable: true
						} }
					} : pkg),
					overallPercent: Math.round((index + 1) / total * 100),
					updatedAt: this.nowIso()
				};
			} catch {
				failed += 1;
				internal.job = {
					...internal.job,
					packages: internal.job.packages.map((pkg) => pkg.packageId === packageState.packageId ? {
						...pkg,
						status: "failed",
						error: {
							code: "IO",
							messageKey: "errors.winget.packageFailed",
							params: { packageId: packageState.packageId },
							retryable: true
						}
					} : pkg),
					overallPercent: Math.round((index + 1) / total * 100),
					updatedAt: this.nowIso()
				};
			}
		}
		const status = internal.cancelRequested ? "cancelled" : failed === 0 ? "succeeded" : succeeded === 0 ? "failed" : "partial";
		internal.job = {
			...internal.job,
			status,
			overallPercent: status === "cancelled" ? internal.job.overallPercent : 100,
			updatedAt: this.nowIso(),
			completedAt: this.nowIso()
		};
		if (action === "uninstall") {
			this.installedCache = null;
			this.wingetListCache = null;
		}
		this.logger?.info("winget.job_finished", {
			action,
			status
		});
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
};
// src/main/programs/peripheralService.ts
var CUSTOM_FILE = "custom.json";
var CUSTOM_MAX_BYTES = 262144;
var CustomStoreSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	entries: zod.z.array(CustomPeripheralSchema).max(100)
}).strict();
function customEntryToCatalog(entry) {
	return PeripheralCatalogEntrySchema.parse({
		id: entry.id,
		name: entry.name,
		vendor: "Personalizado",
		description: { "pt-BR": "Link oficial adicionado por você." },
		category: "other",
		officialUrl: entry.officialUrl,
		matcher: {}
	});
}
var DefaultPeripheralService = class {
	directory;
	filePath;
	hardware;
	winget;
	openExternal;
	clock;
	logger;
	customCache = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "peripherals");
		this.filePath = node_path.default.join(this.directory, CUSTOM_FILE);
		this.hardware = options.hardware;
		this.winget = options.winget;
		this.openExternal = options.openExternal;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async listCatalog() {
		const custom = await this.getCustom();
		return [...PERIPHERAL_CATALOG, ...custom.map(customEntryToCatalog)];
	}
	async suggestForHardware() {
		let gpuVendors = [];
		try {
			const hardware = await this.hardware.detect(false);
			gpuVendors = [...new Set(hardware.gpus.map((gpu) => gpu.vendor))];
		} catch {
			this.logger?.warn("peripherals.hardware_unavailable");
		}
		const suggestions = [];
		for (const entry of await this.listCatalog()) {
			const matcherVendors = entry.matcher.gpuVendors;
			const matchesGpu = matcherVendors.length > 0 && matcherVendors.some((vendor) => gpuVendors.includes(vendor));
			const generic = matcherVendors.length === 0 && entry.matcher.usbVendorIds.length === 0;
			if (!matchesGpu && !generic) continue;
			suggestions.push(PeripheralSuggestionSchema.parse({
				entry,
				reasonKey: matchesGpu ? "peripherals.reason.gpuMatch" : "peripherals.reason.officialSource",
				matchesHardware: matchesGpu
			}));
		}
		return suggestions.sort((a, b) => Number(b.matchesHardware) - Number(a.matchesHardware));
	}
	async install(peripheralId) {
		const entry = await this.resolveEntry(peripheralId);
		if (!entry) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.peripherals.notFound",
			retryable: false
		}));
		if (entry.wingetId) {
			const job = await this.winget.startInstall([entry.wingetId]);
			return PeripheralActionResultSchema.parse({
				mode: "winget-install",
				jobId: job.jobId,
				messageKey: "peripherals.result.wingetStarted"
			});
		}
		return PeripheralActionResultSchema.parse({
			mode: "external-page",
			officialUrl: entry.officialUrl,
			messageKey: "peripherals.result.openOfficialPage"
		});
	}
	async openOfficialPage(peripheralId) {
		const entry = await this.resolveEntry(peripheralId);
		if (!entry) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.peripherals.notFound",
			retryable: false
		}));
		if (!isAllowedExternalUrl(entry.officialUrl)) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.peripherals.hostNotAllowed",
			retryable: false
		}));
		await this.openExternal(entry.officialUrl);
	}
	async addCustom(input) {
		const parsed = CustomPeripheralInputSchema.parse(input);
		const entries = await this.getCustom();
		const entry = CustomPeripheralSchema.parse({
			id: (0, node_crypto.randomUUID)(),
			name: parsed.name,
			officialUrl: parsed.officialUrl,
			createdAt: this.clock.now().toISOString()
		});
		if (entries.length >= 100) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.peripherals.tooManyCustom",
			retryable: false
		}));
		this.customCache = [...entries, entry];
		await this.persistCustom();
		return entry;
	}
	async removeCustom(id) {
		const entries = await this.getCustom();
		const next = entries.filter((entry) => entry.id !== id);
		if (next.length === entries.length) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.peripherals.customNotFound",
			retryable: false
		}));
		this.customCache = next;
		await this.persistCustom();
	}
	async resolveEntry(peripheralId) {
		const builtIn = findPeripheral(peripheralId);
		if (builtIn) return builtIn;
		const custom = (await this.getCustom()).find((entry) => entry.id === peripheralId);
		return custom ? customEntryToCatalog(custom) : null;
	}
	async getCustom() {
		if (this.customCache) return [...this.customCache];
		try {
			const raw = await readJsonFile(this.filePath, CUSTOM_MAX_BYTES);
			if (raw === null) {
				this.customCache = [];
				return [];
			}
			const parsed = CustomStoreSchema.safeParse(raw);
			this.customCache = parsed.success ? parsed.data.entries : [];
		} catch {
			this.customCache = [];
		}
		return [...this.customCache];
	}
	async persistCustom() {
		const store = {
			schemaVersion: 1,
			entries: [...this.customCache ?? []]
		};
		await writeJsonAtomic(this.filePath, store, this.directory);
	}
};
// src/main/recommendation/metricsCollector.ts
var METRICS_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference=\"SilentlyContinue\"",
	"$os=Get-CimInstance -ClassName Win32_OperatingSystem",
	"$processCount=@(Get-Process).Count",
	"$serviceCount=@(Get-CimInstance -ClassName Win32_Service|Where-Object { $_.State -eq \"Running\" }).Count",
	"$bootSeconds=$null",
	"try { $event=Get-WinEvent -FilterHashtable @{LogName=\"System\";ProviderName=\"Microsoft-Windows-Diagnostics-Performance\";Id=100} -MaxEvents 1 -ErrorAction Stop; $xml=[xml]$event.ToXml(); foreach ($data in @($xml.Event.EventData.Data)) { if ([string]$data.Name -eq \"BootTime\") { $bootSeconds=[double]($data.\"#text\")/1000.0 } } } catch {}",
	"$usedMb=[math]::Round(([double]$os.TotalVisibleMemorySize-[double]$os.FreePhysicalMemory)/1024.0,1)",
	"[ordered]@{backgroundProcesses=[int]$processCount;idleRamMb=[double]$usedMb;activeServices=[int]$serviceCount;bootTimeSeconds=$bootSeconds}|ConvertTo-Json -Compress"
].join("; ");
if (METRICS_SCRIPT.includes("\n") || METRICS_SCRIPT.includes("\r")) throw new Error("Script de métricas não pode conter quebra de linha.");
/**
* Contagens técnicas para antes/depois. Não coleta nomes de processos,
* usuários, caminhos, rede ou qualquer identificador.
*/
var WindowsMetricsCollector = class {
	executor;
	clock;
	constructor(options) {
		this.executor = options.executor;
		this.clock = options.clock;
	}
	async collect() {
		try {
			const result = await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					METRICS_SCRIPT
				],
				purpose: "metrics.system.snapshot",
				requiresElevation: false,
				timeoutMs: 6e4,
				sensitiveOutput: true,
				env: {}
			});
			if (result.exitCode !== 0 || result.timedOut) throw new Error("metrics command failed");
			const payload = parseJsonObject(result.stdout);
			if (!payload) throw new Error("invalid metrics payload");
			const processes = readNumber(payload.backgroundProcesses);
			const ram = readNumber(payload.idleRamMb);
			const services = readNumber(payload.activeServices);
			const boot = readNumber(payload.bootTimeSeconds);
			if (processes === null || ram === null || services === null) throw new Error("missing metrics fields");
			return BeforeAfterMetricsSchema.parse({
				capturedAt: this.clock.now().toISOString(),
				backgroundProcesses: Math.max(0, Math.trunc(processes)),
				idleRamMb: Math.max(0, Math.round(ram * 10) / 10),
				activeServices: Math.max(0, Math.trunc(services)),
				bootTimeSeconds: boot !== null && Number.isFinite(boot) && boot >= 0 ? Math.round(boot * 10) / 10 : null
			});
		} catch {
			throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.metrics.collectFailed",
				retryable: true
			}));
		}
	}
};
// src/main/recommendation/score.ts
var SCORE_COMPONENT_WEIGHTS = Object.freeze({
	cpu: .14,
	memory: .16,
	storage: .16,
	freeSpace: .06,
	gpu: .14,
	display: .05,
	tweaks: .19,
	background: .06,
	services: .04
});
function clampPercent(value) {
	return Math.min(100, Math.max(0, value));
}
function component(id, labelKey, score, weight, detailKey) {
	return {
		id,
		labelKey,
		score: Math.round(clampPercent(score)),
		weight,
		...detailKey ? { detailKey } : {}
	};
}
function logScale(value, maximum) {
	if (value <= 1) return 0;
	return clampPercent(Math.log2(value) / Math.log2(maximum) * 100);
}
function cpuScore(hardware) {
	const threads = Math.max(1, hardware.cpu.logicalThreads);
	const cores = Math.max(1, hardware.cpu.physicalCores);
	const clockMhz = hardware.cpu.maxClockMhz ?? 3e3;
	const threadScore = logScale(threads, 32);
	const coreScore = logScale(cores, 16);
	const clockScore = clampPercent((clockMhz - 1e3) / 5e3 * 100);
	return threadScore * .45 + coreScore * .35 + clockScore * .2;
}
function memoryScore(hardware) {
	const capacity = logScale(Math.max(.5, hardware.memory.totalMb / 1024), 64);
	const speed = hardware.memory.speedMhz;
	const speedScore = speed !== void 0 ? clampPercent((speed - 1600) / 3200 * 100) : 50;
	return capacity * .8 + speedScore * .2;
}
function storageScore(hardware) {
	switch (hardware.systemDisk.kind) {
		case "nvme": return 100;
		case "ssd": return 85;
		case "unknown": return 50;
		case "hdd": return 30;
		default: return hardware.systemDisk.kind;
	}
}
function freeSpaceScore(hardware) {
	const mount = hardware.systemDisk.volumeMount;
	const volume = hardware.volumes.find((candidate) => candidate.mount.toLowerCase() === mount?.toLowerCase()) ?? hardware.volumes[0];
	if (!volume || volume.totalGb <= 0) return null;
	return clampPercent(Math.min(1, Math.max(0, volume.freeGb / volume.totalGb)) / .25 * 100);
}
function gpuScore(hardware) {
	const scores = hardware.gpus.map((gpu) => {
		if (gpu.vendor === "unknown" && gpu.name.toLowerCase().includes("não identificado")) return 35;
		return clampPercent((gpu.dedicated ? 68 : 38) + Math.min(1, (gpu.vramMb ?? 0) / 12288) * 32);
	});
	return scores.length > 0 ? Math.max(...scores) : 35;
}
function displayScore(hardware) {
	const refresh = Math.max(0, ...hardware.monitors.map((monitor) => monitor.refreshHz));
	if (refresh >= 240) return 100;
	if (refresh >= 140) return 90;
	if (refresh >= 120) return 82;
	if (refresh >= 90) return 72;
	if (refresh >= 60) return 58;
	return 40;
}
function backgroundLoadScore(metrics) {
	const count = metrics.backgroundProcesses;
	if (count <= 80) return 100;
	if (count <= 120) return 85;
	if (count <= 160) return 70;
	if (count <= 220) return 55;
	if (count <= 300) return 35;
	return 20;
}
function servicesLoadScore(metrics) {
	const count = metrics.activeServices;
	if (count <= 60) return 100;
	if (count <= 90) return 85;
	if (count <= 120) return 70;
	if (count <= 180) return 55;
	if (count <= 250) return 35;
	return 20;
}
function effectWeight(view) {
	if (view.definition.effect === "high") return 3;
	if (view.definition.effect === "small") return 1;
	return .5;
}
function tweaksScore(views, extraApplied) {
	const eligible = views.filter((view) => view.compatibility.supported && !view.definition.irreversible && view.definition.recommendedFor.length > 0 && (view.status === "applied" || view.status === "partial" || view.status === "not-applied"));
	if (eligible.length === 0) return {
		score: 50,
		detailKey: "score.detail.tweaksUnavailable"
	};
	let totalWeight = 0;
	let achieved = 0;
	for (const view of eligible) {
		const weight = effectWeight(view);
		totalWeight += weight;
		const applied = extraApplied.has(view.definition.id) || view.status === "applied";
		const partial = view.status === "partial";
		achieved += weight * (applied ? 1 : partial ? .5 : 0);
	}
	return { score: totalWeight > 0 ? clampPercent(achieved / totalWeight * 100) : 50 };
}
/** Cálculo puro e determinístico; a UI recebe cada componente e seu peso. */
function calculateOptimizationScore(input) {
	const free = freeSpaceScore(input.hardware);
	const tweaks = tweaksScore(input.views, input.extraAppliedTweakIds ?? /* @__PURE__ */ new Set());
	const components = [
		component("cpu", "score.component.cpu", cpuScore(input.hardware), SCORE_COMPONENT_WEIGHTS.cpu),
		component("memory", "score.component.memory", memoryScore(input.hardware), SCORE_COMPONENT_WEIGHTS.memory),
		component("storage", "score.component.storage", storageScore(input.hardware), SCORE_COMPONENT_WEIGHTS.storage),
		component("free-space", "score.component.freeSpace", free ?? 50, SCORE_COMPONENT_WEIGHTS.freeSpace, free === null ? "score.detail.freeSpaceUnavailable" : void 0),
		component("gpu", "score.component.gpu", gpuScore(input.hardware), SCORE_COMPONENT_WEIGHTS.gpu),
		component("display", "score.component.display", displayScore(input.hardware), SCORE_COMPONENT_WEIGHTS.display),
		component("tweaks", "score.component.tweaks", tweaks.score, SCORE_COMPONENT_WEIGHTS.tweaks, tweaks.detailKey),
		component("background-load", "score.component.backgroundLoad", backgroundLoadScore(input.metrics), SCORE_COMPONENT_WEIGHTS.background),
		component("services-load", "score.component.servicesLoad", servicesLoadScore(input.metrics), SCORE_COMPONENT_WEIGHTS.services)
	];
	const weighted = components.reduce((total, item) => total + item.score * item.weight, 0);
	const score = Math.min(100, Math.max(0, Math.round(weighted)));
	return OptimizationScoreSchema.parse({
		score,
		band: bandForScore(score),
		components,
		computedAt: input.clock.now().toISOString()
	});
}
// src/main/recommendation/planner.ts
var RISK_RANK = {
	safe: 0,
	moderate: 1,
	advanced: 2
};
function reason(code, messageKey, params = {}) {
	return {
		code,
		messageKey,
		params
	};
}
function exclusion(tweakId, messageKey, params = {}) {
	return {
		tweakId,
		messageKey,
		params
	};
}
function warning(messageKey, params = {}) {
	return {
		messageKey,
		params
	};
}
function isCandidate(view, profile) {
	if (profile.tweakIds.length > 0) return profile.tweakIds.includes(view.definition.id);
	if (view.definition.recommendedFor.length === 0) return false;
	if (profile.id === "maximum") return true;
	return view.definition.recommendedFor.includes(profile.id);
}
/**
* Constrói um plano auditável. Não aplica nada e não esconde exclusões:
* incompatibilidade, risco, irreversibilidade e estado desconhecido viram
* itens explícitos para a UI.
*/
function buildOptimizationPlan(input) {
	const recommended = [];
	const exclusions = [];
	const includedIds = [];
	const preselectedIds = [];
	let advancedExcluded = 0;
	for (const view of input.views) {
		if (!isCandidate(view, input.profile)) continue;
		const definition = view.definition;
		if (!view.compatibility.supported) {
			const firstIssue = view.compatibility.issues[0];
			exclusions.push(exclusion(definition.id, firstIssue?.messageKey ?? "tweaks.recommendation.incompatible", firstIssue?.params ?? {}));
			continue;
		}
		if (view.status === "unknown") {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.stateUnknown", { status: view.status }));
			continue;
		}
		if (definition.irreversible) {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.irreversibleExcluded"));
			continue;
		}
		if (RISK_RANK[definition.risk] > RISK_RANK[input.profile.riskCeiling]) {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.riskAboveProfile", {
				risk: definition.risk,
				profile: input.profile.id
			}));
			continue;
		}
		if (definition.risk === "advanced" && !input.allowAdvanced) {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.advancedNeedsOptIn"));
			advancedExcluded += 1;
			continue;
		}
		const alreadyApplied = view.status === "applied";
		const preselected = !alreadyApplied;
		includedIds.push(definition.id);
		if (preselected) preselectedIds.push(definition.id);
		const reasons = [reason("profile-match", "tweaks.recommendation.profileMatch", { profile: input.profile.id })];
		if (definition.risk !== "safe") reasons.push(reason("risk-notice", "tweaks.recommendation.riskNotice", { risk: definition.risk }));
		if (alreadyApplied) reasons.push(reason("already-applied", "tweaks.recommendation.alreadyApplied"));
		else if (view.status === "partial") reasons.push(reason("partial", "tweaks.recommendation.partialState"));
		recommended.push({
			tweakId: definition.id,
			recommended: true,
			preselected,
			risk: definition.risk,
			effect: definition.effect,
			reasons: reasons.slice(0, 6)
		});
	}
	const selectedViews = input.views.filter((view) => preselectedIds.includes(view.definition.id));
	const requiresRestart = selectedViews.some((view) => view.definition.requiresRestart);
	const extraApplied = new Set(preselectedIds);
	const estimatedScoreAfter = extraApplied.size > 0 ? calculateOptimizationScore({
		hardware: input.hardware,
		views: input.views,
		metrics: input.metrics,
		clock: input.clock,
		extraAppliedTweakIds: extraApplied
	}).score : input.score.score;
	const operationCount = selectedViews.reduce((total, view) => total + view.definition.operations.length, 0);
	const estimatedDurationSec = selectedViews.length === 0 ? 0 : Math.min(3600, Math.round(operationCount * 2 + selectedViews.filter((view) => view.definition.requiresElevation).length * 3 + selectedViews.length * 2));
	const warnings = [];
	if (advancedExcluded > 0) warnings.push(warning("tweaks.recommendation.advancedExcludedWarning", { count: advancedExcluded }));
	if (preselectedIds.length === 0) warnings.push(warning("tweaks.recommendation.nothingSelected"));
	if (requiresRestart) warnings.push(warning("tweaks.recommendation.restartRequired"));
	if (input.hardware.deviceType === "laptop" && selectedViews.some((view) => view.definition.category === "performance" || view.definition.tags.includes("energia"))) warnings.push(warning("tweaks.recommendation.laptopPowerWarning"));
	return OptimizationPlanSchema.parse({
		schemaVersion: 1,
		generatedAt: input.clock.now().toISOString(),
		profileId: input.profile.id,
		score: input.score,
		estimatedScoreAfter: Math.min(100, Math.max(input.score.score, estimatedScoreAfter)),
		tweakIds: includedIds,
		preselectedTweakIds: preselectedIds,
		recommended,
		exclusions: exclusions.slice(0, 200),
		warnings: warnings.slice(0, 20),
		requiresRestart,
		estimatedDurationSec
	});
}
var BUILT_IN_PROFILES = Object.freeze([
	{
		schemaVersion: 1,
		id: "gamer",
		name: {
			"pt-BR": "Gamer",
			en: "Gamer"
		},
		description: {
			"pt-BR": "Prioriza resposta em jogos e reduz tarefas de coleta em segundo plano. Inclui ajustes moderados.",
			en: "Prioritizes gaming responsiveness and reduces background collection tasks. Includes moderate changes."
		},
		riskCeiling: "moderate",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "work",
		name: {
			"pt-BR": "Trabalho",
			en: "Work"
		},
		description: {
			"pt-BR": "Privacidade e estabilidade para o dia a dia, sem desativar recursos de produtividade.",
			en: "Privacy and stability for daily use without disabling productivity features."
		},
		riskCeiling: "safe",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "laptop",
		name: {
			"pt-BR": "Notebook",
			en: "Laptop"
		},
		description: {
			"pt-BR": "Ajustes seguros com atenção à autonomia e à temperatura. Não aplica mudanças agressivas de energia.",
			en: "Safe changes with attention to battery life and temperature. No aggressive power changes."
		},
		riskCeiling: "safe",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "balanced",
		name: {
			"pt-BR": "Equilibrado",
			en: "Balanced"
		},
		description: {
			"pt-BR": "Ajustes seguros que reduzem ruído e coleta sem mudar o comportamento principal do PC.",
			en: "Safe changes that reduce noise and collection without changing core PC behaviour."
		},
		riskCeiling: "safe",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "maximum",
		name: {
			"pt-BR": "Máximo",
			en: "Maximum"
		},
		description: {
			"pt-BR": "Inclui todos os ajustes compatíveis. Mudanças moderadas e avançadas exigem revisão; o Modo Inteligente só aplica o que foi permitido.",
			en: "Includes all compatible changes. Moderate and advanced changes require review; Smart Mode only applies what was allowed."
		},
		riskCeiling: "advanced",
		tweakIds: [],
		builtIn: true
	}
].map((definition) => OptimizationProfileDefinitionSchema.parse(definition)));
// src/main/recommendation/recommendationService.ts
var DefaultRecommendationService = class {
	hardware;
	tweaks;
	metrics;
	clock;
	ids;
	profiles;
	logger;
	constructor(options) {
		this.hardware = options.hardware;
		this.tweaks = options.tweaks;
		this.metrics = options.metrics;
		this.clock = options.clock;
		this.ids = options.ids;
		this.logger = options.logger;
		this.profiles = Object.freeze((options.profiles ?? BUILT_IN_PROFILES).map((profile) => OptimizationProfileDefinitionSchema.parse(profile)));
	}
	async getScore(hardware) {
		return (await this.loadContext(hardware)).score;
	}
	async getPlan(profileId) {
		const profile = this.findProfile(profileId);
		const context = await this.loadContext();
		return buildOptimizationPlan({
			profile,
			hardware: context.hardware,
			views: context.views,
			score: context.score,
			metrics: context.metrics,
			allowAdvanced: false,
			clock: this.clock
		});
	}
	async getProfiles() {
		return this.profiles.map((profile) => OptimizationProfileDefinitionSchema.parse(profile));
	}
	async applySmartPlan(rawRequest) {
		const request = SmartOptimizationRequestSchema.parse(rawRequest);
		const profile = this.findProfile(request.profileId);
		const context = await this.loadContext();
		const plan = buildOptimizationPlan({
			profile,
			hardware: context.hardware,
			views: context.views,
			score: context.score,
			metrics: context.metrics,
			allowAdvanced: request.allowAdvanced,
			clock: this.clock
		});
		const selected = plan.preselectedTweakIds;
		const batch = selected.length > 0 ? await this.tweaks.apply(selected, {
			dryRun: request.dryRun,
			createRestorePoint: request.createRestorePoint,
			allowAdvanced: request.allowAdvanced,
			source: "smart-mode"
		}) : this.emptyBatch(request.dryRun);
		if (request.dryRun) return SmartOptimizationResultSchema.parse({
			plan,
			before: context.metrics,
			after: null,
			batch,
			scoreAfter: null,
			requiresRestart: plan.requiresRestart
		});
		if (!batch.success) return SmartOptimizationResultSchema.parse({
			plan,
			before: context.metrics,
			after: null,
			batch,
			scoreAfter: null,
			requiresRestart: plan.requiresRestart
		});
		if (selected.length === 0) return SmartOptimizationResultSchema.parse({
			plan,
			before: context.metrics,
			after: context.metrics,
			batch,
			scoreAfter: context.score,
			requiresRestart: plan.requiresRestart
		});
		try {
			const after = await this.metrics.collect();
			const views = await this.tweaks.list();
			const scoreAfter = calculateOptimizationScore({
				hardware: context.hardware,
				views,
				metrics: after,
				clock: this.clock
			});
			return SmartOptimizationResultSchema.parse({
				plan,
				before: context.metrics,
				after,
				batch,
				scoreAfter,
				requiresRestart: plan.requiresRestart
			});
		} catch (cause) {
			this.logger?.warn("recommendation.after_metrics_failed", { errorCode: toAppError(cause, "errors.metrics.collectFailed").code });
			return SmartOptimizationResultSchema.parse({
				plan,
				before: context.metrics,
				after: null,
				batch,
				scoreAfter: null,
				requiresRestart: plan.requiresRestart
			});
		}
	}
	async loadContext(hardwareOverride) {
		const hardware = hardwareOverride ?? await this.hardware.detect(false);
		const metrics = await this.metrics.collect();
		const views = await this.tweaks.list();
		return {
			hardware,
			views,
			metrics,
			score: calculateOptimizationScore({
				hardware,
				views,
				metrics,
				clock: this.clock
			})
		};
	}
	findProfile(profileId) {
		const profile = this.profiles.find((candidate) => candidate.id === profileId);
		if (!profile) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.recommendation.profileNotFound",
			params: { profileId },
			retryable: false
		}));
		return profile;
	}
	emptyBatch(dryRun) {
		const startedAt = this.clock.now().toISOString();
		const finishedAt = this.clock.now().toISOString();
		return TweakBatchResultSchema.parse({
			batchId: this.ids.uuid(),
			action: "apply",
			dryRun,
			steps: [],
			success: true,
			rolledBack: false,
			startedAt,
			finishedAt
		});
	}
};
// src/main/recommendation/index.ts
function createRecommendationService(options) {
	return new DefaultRecommendationService({
		hardware: options.hardware,
		tweaks: options.tweaks,
		metrics: new WindowsMetricsCollector({
			executor: options.executor,
			clock: options.clock
		}),
		clock: options.clock,
		ids: { uuid: () => (0, node_crypto.randomUUID)() },
		...options.logger ? { logger: options.logger } : {}
	});
}
// src/shared/releases.ts
/**
* Manifesto público de releases servido pelo site. O app nunca recebe uma URL
* do renderer: o main busca um endereço fixo derivado de brand.config.ts e
* valida tamanho, HTTPS, schema e origem antes de expor o status.
*/
var ReleaseDownloadSchema = zod.z.object({
	url: zod.z.string().trim().min(1).max(2048).refine((value) => value.startsWith("https://"), "URL de download precisa ser HTTPS"),
	sizeBytes: zod.z.number().int().nonnegative().max(2 ** 31),
	sha256: zod.z.string().regex(/^[a-f0-9]{64}$/i).nullable().prefault(null)
}).strict();
var ReleaseDownloadsSchema = zod.z.object({
	installer: ReleaseDownloadSchema.nullable().prefault(null),
	portable: ReleaseDownloadSchema.nullable().prefault(null)
}).strict();
var ReleaseManifestSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	version: SemverSchema,
	channel: zod.z.enum(["stable", "beta"]).prefault("stable"),
	publishedAt: IsoDateTimeSchema,
	title: zod.z.string().trim().min(1).max(120),
	notes: zod.z.array(zod.z.string().trim().min(1).max(500)).max(20).prefault([]),
	downloads: ReleaseDownloadsSchema.nullable().prefault(null)
}).strict();
var ReleasePhaseSchema = zod.z.enum([
	"disabled",
	"idle",
	"checking",
	"up-to-date",
	"available",
	"error"
]);
var ReleaseFeedStatusSchema = zod.z.object({
	phase: ReleasePhaseSchema,
	currentVersion: SemverSchema,
	latestVersion: SemverSchema.nullable().prefault(null),
	publishedAt: IsoDateTimeSchema.nullable().prefault(null),
	title: zod.z.string().max(120).nullable().prefault(null),
	notes: zod.z.array(zod.z.string().max(500)).max(20).prefault([]),
	downloads: ReleaseDownloadsSchema.nullable().prefault(null),
	messageKey: zod.z.string().trim().min(1).max(120),
	checkedAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
// src/main/releases/releaseFeedService.ts
function httpsUrl(value) {
	if (!value) return null;
	try {
		const url = new URL(value);
		if (url.protocol !== "https:") return null;
		if (url.username || url.password || url.port !== "") return null;
		return url;
	} catch {
		return null;
	}
}
function sanitizeDownloads(downloads, site) {
	if (!downloads) return null;
	const sanitize = (entry) => {
		const url = httpsUrl(entry.url);
		if (!url || url.origin !== site.origin) return null;
		return {
			...entry,
			url: url.toString()
		};
	};
	const installer = downloads.installer ? sanitize(downloads.installer) : null;
	const portable = downloads.portable ? sanitize(downloads.portable) : null;
	return installer || portable ? {
		installer,
		portable
	} : null;
}
var DefaultReleaseFeedService = class {
	currentVersion;
	site;
	feed;
	pageUrl;
	fetchImpl;
	clock;
	logger;
	timeoutMs;
	status;
	constructor(options) {
		this.currentVersion = SemverSchema.parse(options.currentVersion);
		this.site = httpsUrl(options.siteUrl);
		this.feed = httpsUrl(options.feedUrl);
		this.fetchImpl = options.fetchImpl ?? fetch;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
		this.timeoutMs = options.timeoutMs ?? 1e4;
		this.pageUrl = this.site && this.feed && this.site.origin === this.feed.origin ? new URL("/#download", this.site).toString() : null;
		this.status = this.initialStatus();
	}
	getStatus() {
		return ReleaseFeedStatusSchema.parse(this.status);
	}
	getPageUrl() {
		return this.pageUrl;
	}
	async check() {
		if (!this.feed || !this.site || !this.pageUrl) return this.getStatus();
		if (this.status.phase === "checking") return this.getStatus();
		this.patch({
			phase: "checking",
			messageKey: "release.checking",
			checkedAt: null
		});
		this.logger?.info("release.check_started");
		try {
			const response = await this.fetchImpl(this.feed.toString(), {
				method: "GET",
				redirect: "error",
				cache: "no-store",
				headers: { accept: "application/json" },
				signal: AbortSignal.timeout(this.timeoutMs)
			});
			if (!response.ok) throw new Error("release feed HTTP error");
			const declared = Number(response.headers.get("content-length") ?? "0");
			if (Number.isFinite(declared) && declared > 131072) throw new Error("release feed too large");
			const body = await response.text();
			if (body.length > 131072) throw new Error("release feed too large");
			const parsed = ReleaseManifestSchema.safeParse(JSON.parse(body));
			if (!parsed.success) throw new Error("release feed schema invalid");
			const manifest = parsed.data;
			const latestVersion = SemverSchema.parse(manifest.version);
			const available = compareSemverVersions(latestVersion, this.currentVersion) > 0;
			const checkedAt = this.clock.now().toISOString();
			this.patch({
				phase: available ? "available" : "up-to-date",
				latestVersion,
				publishedAt: new Date(manifest.publishedAt).toISOString(),
				title: manifest.title,
				notes: [...manifest.notes],
				downloads: sanitizeDownloads(manifest.downloads, this.site),
				messageKey: available ? "release.available" : "release.upToDate",
				checkedAt
			});
			this.logger?.info("release.check_completed", {
				available,
				version: latestVersion
			});
			return this.getStatus();
		} catch {
			this.logger?.warn("release.check_failed");
			this.patch({
				phase: "error",
				latestVersion: null,
				publishedAt: null,
				title: null,
				notes: [],
				downloads: null,
				messageKey: "release.checkFailed",
				checkedAt: this.clock.now().toISOString()
			});
			return this.getStatus();
		}
	}
	initialStatus() {
		const enabled = Boolean(this.feed && this.site && this.pageUrl);
		return ReleaseFeedStatusSchema.parse({
			phase: enabled ? "idle" : "disabled",
			currentVersion: this.currentVersion,
			latestVersion: null,
			publishedAt: null,
			title: null,
			notes: [],
			downloads: null,
			messageKey: enabled ? "release.idle" : "release.disabled",
			checkedAt: null
		});
	}
	patch(patch) {
		this.status = ReleaseFeedStatusSchema.parse({
			...this.status,
			...patch
		});
	}
};
// src/main/security/electronSafeStorage.ts
/**
* DPAPI/safeStorage no Windows. O renderer nunca vê esta API.
* As strings protegidas são gravadas em arquivos 0600 do userData.
*/
var electronSafeStorage = {
	isAvailable: () => electron.safeStorage.isEncryptionAvailable(),
	encryptString: (value) => electron.safeStorage.encryptString(value).toString("base64"),
	decryptString: (value) => electron.safeStorage.decryptString(Buffer.from(value, "base64"))
};
// src/main/restore/checklistService.ts
var CHECKLIST_FILE = "checklist.json";
var REQUIRED_ITEMS = [
	{
		key: "licensesNoted",
		messageKey: "checklist.item.licensesNoted"
	},
	{
		key: "passwordsExported",
		messageKey: "checklist.item.passwordsExported"
	},
	{
		key: "windowsOfficeKeysNoted",
		messageKey: "checklist.item.windowsOfficeKeysNoted"
	},
	{
		key: "backupVerified",
		messageKey: "checklist.item.backupVerified"
	},
	{
		key: "usbReady",
		messageKey: "checklist.item.usbReady"
	},
	{
		key: "bitlockerRecoveryKeyNoted",
		messageKey: "checklist.item.bitlockerRecoveryKeyNoted"
	},
	{
		key: "networkChipsetDriversDownloaded",
		messageKey: "checklist.item.networkChipsetDriversDownloaded"
	},
	{
		key: "confirmationAccepted",
		messageKey: "checklist.item.confirmationAccepted"
	}
];
var DefaultChecklistService = class {
	filePath;
	directory;
	clock;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "restore");
		this.filePath = node_path.default.join(this.directory, CHECKLIST_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async get() {
		return this.buildReadiness(await this.read());
	}
	async update(checklist) {
		const parsed = FormattingChecklistSchema.parse({
			...checklist,
			updatedAt: this.clock.now().toISOString()
		});
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		return this.buildReadiness(parsed);
	}
	buildReadiness(checklist) {
		const missingItemKeys = REQUIRED_ITEMS.filter((item) => checklist[item.key] !== true).map((item) => item.messageKey);
		return FormattingReadinessSchema.parse({
			ready: missingItemKeys.length === 0,
			missingItemKeys,
			checklist
		});
	}
	async read() {
		try {
			const raw = await readJsonFile(this.filePath, 65536);
			if (raw === null) return FormattingChecklistSchema.parse({});
			const parsed = FormattingChecklistSchema.safeParse(raw);
			return parsed.success ? parsed.data : FormattingChecklistSchema.parse({});
		} catch {
			return FormattingChecklistSchema.parse({});
		}
	}
};
// src/main/restore/unattendGenerator.ts
var INPUT_LOCALES = {
	"br-abnt2": "0416:00010416",
	us: "0409:00000409",
	"us-international": "0409:00020409",
	es: "0c0a:0000040a"
};
function escapeXml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
/**
* Gera um autounattend.xml SIMPLES e auditável. Sem chave de produto, sem
* bypass de requisitos e sem scripts. A senha local fica em texto no XML;
* a UI avisa e o arquivo é gravado com permissão restrita.
*/
function generateUnattendXml(rawOptions) {
	const options = UnattendOptionsSchema.parse(rawOptions);
	const language = options.language;
	const inputLocale = INPUT_LOCALES[options.keyboardLayout];
	const computerName = escapeXml(options.computerName);
	const account = escapeXml(options.localAccountName);
	const password = escapeXml(options.localAccountPassword);
	return `<?xml version="1.0" encoding="utf-8"?>
<!-- Gerado pelo PostFormat. Contém uma senha local em texto; trate como segredo. -->
<unattend xmlns="urn:schemas-microsoft-com:unattend">
  <settings pass="windowsPE">
    <component name="Microsoft-Windows-International-Core-WinPE" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <SetupUILanguage>
        <UILanguage>${language}</UILanguage>
      </SetupUILanguage>
      <InputLocale>${inputLocale}</InputLocale>
      <SystemLocale>${language}</SystemLocale>
      <UILanguage>${language}</UILanguage>
      <UserLocale>${language}</UserLocale>
    </component>
    <component name="Microsoft-Windows-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <UserData>
        <AcceptEula>true</AcceptEula>
      </UserData>
    </component>
  </settings>
  <settings pass="oobeSystem">
    <component name="Microsoft-Windows-International-Core" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <InputLocale>${inputLocale}</InputLocale>
      <SystemLocale>${language}</SystemLocale>
      <UILanguage>${language}</UILanguage>
      <UserLocale>${language}</UserLocale>
    </component>
    <component name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS" xmlns:wcm="http://schemas.microsoft.com/WMIConfig/2002/State" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <ComputerName>${computerName}</ComputerName>
      <TimeZone>${escapeXml(options.timeZone)}</TimeZone>
      <OOBE>
        <HideEULAPage>true</HideEULAPage>
        <HideOnlineAccountScreens>true</HideOnlineAccountScreens>
        <HideWirelessSetupInOOBE>true</HideWirelessSetupInOOBE>
        <ProtectYourPC>3</ProtectYourPC>
      </OOBE>
      <UserAccounts>
        <LocalAccounts>
          <LocalAccount wcm:action="add">
            <Name>${account}</Name>
            <DisplayName>${account}</DisplayName>
            <Group>Administrators</Group>
            <Password>
              <Value>${password}</Value>
              <PlainText>true</PlainText>
            </Password>
          </LocalAccount>
        </LocalAccounts>
      </UserAccounts>
    </component>
  </settings>
</unattend>
`;
}
// src/main/restore/restoreService.ts
var STATE_FILE = "restore-state.json";
var STATE_MAX_BYTES$1 = 1048576;
var STEP_ORDER = [
	"welcome",
	"windows-update",
	"programs",
	"drivers",
	"files",
	"appearance",
	"summary"
];
function stepState(step, status) {
	return {
		step,
		status
	};
}
function nextStep(step) {
	const index = STEP_ORDER.indexOf(step);
	return index >= 0 && index < STEP_ORDER.length - 1 ? STEP_ORDER[index + 1] ?? null : null;
}
var DefaultRestoreService = class {
	directory;
	statePath;
	documentsPath;
	winget;
	peripherals;
	backup;
	tweaks;
	clock;
	logger;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "restore");
		this.statePath = node_path.default.join(this.directory, STATE_FILE);
		this.documentsPath = options.documentsPath;
		this.winget = options.winget;
		this.peripherals = options.peripherals;
		this.backup = options.backup;
		this.tweaks = options.tweaks;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async start(profileId) {
		const now = this.nowIso();
		const state = RestoreWizardStateSchema.parse({
			schemaVersion: 1,
			profileId,
			currentStep: "welcome",
			automaticMode: false,
			steps: STEP_ORDER.map((step) => stepState(step, "pending")),
			startedAt: now,
			updatedAt: now
		});
		await this.writeState(state);
		return state;
	}
	async getState() {
		return this.readState();
	}
	async runStep(rawRequest) {
		const request = RestoreStepRequestSchema.parse(rawRequest);
		const state = await this.requireState();
		if (request.step !== state.currentStep) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.restore.stepOutOfOrder",
			retryable: false
		}));
		this.updateStateStep(state, request.step, "running");
		await this.writeState(state);
		let outcome;
		try {
			outcome = await this.executeStep(request);
		} catch (cause) {
			this.logger?.warn("restore.step_failed", {
				step: request.step,
				errorCode: cause instanceof AppErrorException ? cause.appError.messageKey : "errors.restore.failed"
			});
			outcome = {
				status: "failed",
				messageKey: cause instanceof AppErrorException ? cause.appError.messageKey : "errors.restore.failed",
				summaryItems: []
			};
		}
		this.applyOutcome(state, request.step, outcome);
		await this.writeState(state);
		return RestoreStepResultSchema.parse({
			step: request.step,
			status: outcome.status,
			messageKey: outcome.messageKey,
			...outcome.jobId ? { jobId: outcome.jobId } : {},
			summaryItems: outcome.summaryItems
		});
	}
	async skipStep(step) {
		const state = await this.requireState();
		if (step !== state.currentStep) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.restore.stepOutOfOrder",
			retryable: false
		}));
		this.applyOutcome(state, step, {
			status: "skipped",
			messageKey: "restore.message.skipped",
			summaryItems: []
		});
		await this.writeState(state);
		return state;
	}
	async setAutomaticMode(enabled) {
		const state = await this.requireState();
		state.automaticMode = enabled;
		state.updatedAt = this.nowIso();
		await this.writeState(state);
		return state;
	}
	async getInstallMediaGuide() {
		return InstallMediaGuideSchema.parse({
			officialUrl: brand.links.windows11Download,
			stepKeys: [
				"restore.guide.download",
				"restore.guide.usb",
				"restore.guide.warning",
				"restore.guide.boot"
			],
			warningKey: "restore.guide.eraseWarning"
		});
	}
	async generateUnattend(rawOptions) {
		const xml = generateUnattendXml(UnattendOptionsSchema.parse(rawOptions));
		const directory = node_path.default.join(this.documentsPath, "PostFormat", "Unattend");
		const stamp = this.nowIso().replace(/[:.]/g, "-");
		const filePath = node_path.default.join(directory, `autounattend-${stamp}.xml`);
		await (0, node_fs_promises.mkdir)(directory, { recursive: true });
		await (0, node_fs_promises.writeFile)(filePath, xml, {
			encoding: "utf8",
			mode: 384
		});
		return GeneratedFileSchema.parse({
			filePath,
			fileName: node_path.default.basename(filePath),
			format: "xml",
			createdAt: this.nowIso()
		});
	}
	async generateReport() {
		const state = await this.readState();
		const completedSteps = state?.steps.filter((step) => step.status === "done").length ?? 0;
		const skippedSteps = state?.steps.filter((step) => step.status === "skipped").length ?? 0;
		const failedSteps = state?.steps.filter((step) => step.status === "failed").length ?? 0;
		const directory = node_path.default.join(this.documentsPath, "PostFormat", "Relatorios");
		const stamp = this.nowIso().replace(/[:.]/g, "-");
		const filePath = node_path.default.join(directory, `restauracao-${stamp}.txt`);
		const lines = [
			"PostFormat — Relatório de restauração",
			`Gerado em: ${this.nowIso()}`,
			`Passos concluídos: ${completedSteps}`,
			`Passos pulados: ${skippedSteps}`,
			`Passos com falha: ${failedSteps}`,
			"",
			...state?.steps.map((step) => `${step.step}: ${step.status}`) ?? ["Nenhum assistente ativo."]
		];
		let savedPath = filePath;
		try {
			await (0, node_fs_promises.mkdir)(directory, { recursive: true });
			await (0, node_fs_promises.writeFile)(filePath, `${lines.join("\n")}\n`, {
				encoding: "utf8",
				mode: 384
			});
		} catch {
			savedPath = null;
			this.logger?.warn("restore.report_write_failed");
		}
		return RestoreReportSchema.parse({
			generatedAt: this.nowIso(),
			filePath: savedPath,
			completedSteps,
			skippedSteps,
			failedSteps,
			notes: ["restore.note.noPersonalData"]
		});
	}
	async reset() {
		await (0, node_fs_promises.rm)(this.statePath, { force: true });
	}
	async executeStep(request) {
		switch (request.step) {
			case "welcome": return {
				status: request.skipped ? "skipped" : "done",
				messageKey: request.skipped ? "restore.message.skipped" : "restore.message.welcome",
				summaryItems: []
			};
			case "windows-update": return {
				status: "done",
				messageKey: "restore.message.windowsUpdateManual",
				summaryItems: [{ labelKey: (await this.winget.getStatus()).wingetAvailable ? "restore.summary.wingetReady" : "restore.summary.wingetMissing" }]
			};
			case "programs": {
				if (request.packageIds.length === 0) return {
					status: "skipped",
					messageKey: "restore.message.noProgramsSelected",
					summaryItems: []
				};
				const start = await this.winget.startInstall(request.packageIds);
				const job = await this.waitWingetJob(start.jobId);
				const success = job?.status === "succeeded" || job?.status === "partial";
				return {
					status: success ? "done" : "failed",
					messageKey: success ? "restore.message.programsFinished" : "restore.message.programsFailed",
					summaryItems: [{
						labelKey: "restore.summary.programs",
						count: request.packageIds.length
					}],
					jobId: start.jobId
				};
			}
			case "drivers": {
				if (request.peripheralIds.length === 0) return {
					status: "skipped",
					messageKey: "restore.message.noDriversSelected",
					summaryItems: []
				};
				let opened = 0;
				let installed = 0;
				for (const peripheralId of request.peripheralIds) try {
					const result = await this.peripherals.install(peripheralId);
					if (result.mode === "winget-install" && result.jobId) {
						await this.waitWingetJob(result.jobId);
						installed += 1;
					} else if (result.mode === "external-page" && request.openOfficialPages) {
						await this.peripherals.openOfficialPage(peripheralId);
						opened += 1;
					}
				} catch {}
				return {
					status: "done",
					messageKey: "restore.message.driversFinished",
					summaryItems: [{
						labelKey: "restore.summary.driversOpened",
						count: opened
					}, {
						labelKey: "restore.summary.driversInstalled",
						count: installed
					}]
				};
			}
			case "files": {
				let restored = 0;
				let skipped = 0;
				for (const backupId of request.backupIds) try {
					const result = await this.backup.restore({
						backupId,
						destinationPath: node_path.default.join(this.documentsPath, "PostFormat", "Restaurado", backupId),
						...request.backupPassphrase ? { passphrase: request.backupPassphrase } : {},
						overwrite: false
					});
					restored += result.filesRestored;
					skipped += result.filesSkipped;
				} catch {
					skipped += 1;
				}
				return {
					status: "done",
					messageKey: request.backupIds.length > 0 ? "restore.message.filesFinished" : "restore.message.filesManual",
					summaryItems: [
						{
							labelKey: "restore.summary.filesRestored",
							count: restored
						},
						{
							labelKey: "restore.summary.filesSkipped",
							count: skipped
						},
						{
							labelKey: "restore.summary.saveGamesSelected",
							count: request.saveGameIds.length
						}
					]
				};
			}
			case "appearance":
				if (request.applyTweakIds.length > 0) {
					const batch = await this.tweaks.apply(request.applyTweakIds, {
						createRestorePoint: true,
						allowAdvanced: false,
						source: "manual"
					});
					return {
						status: batch.success ? "done" : "failed",
						messageKey: batch.success ? "restore.message.appearanceFinished" : "restore.message.appearanceFailed",
						summaryItems: [{
							labelKey: "restore.summary.tweaksApplied",
							count: request.applyTweakIds.length
						}]
					};
				}
				return {
					status: "done",
					messageKey: "restore.message.appearanceManual",
					summaryItems: []
				};
			case "summary":
				if (request.generateReport) await this.generateReport();
				return {
					status: "done",
					messageKey: "restore.message.completed",
					summaryItems: []
				};
		}
	}
	applyOutcome(state, step, outcome) {
		const index = state.steps.findIndex((item) => item.step === step);
		if (index < 0) return;
		state.steps[index] = {
			step,
			status: outcome.status,
			messageKey: outcome.messageKey,
			updatedAt: this.nowIso()
		};
		if (outcome.status !== "failed") {
			const next = nextStep(step);
			if (next) state.currentStep = next;
			else state.completedAt = this.nowIso();
		}
		state.updatedAt = this.nowIso();
	}
	updateStateStep(state, step, status) {
		state.steps = state.steps.map((item) => item.step === step ? {
			...item,
			status,
			updatedAt: this.nowIso()
		} : item);
		state.updatedAt = this.nowIso();
	}
	async waitWingetJob(jobId, timeoutMs = 18e5) {
		const startedAt = Date.now();
		for (;;) {
			const job = await this.winget.getJob(jobId);
			if (!job) return null;
			if ([
				"succeeded",
				"failed",
				"partial",
				"cancelled"
			].includes(job.status)) return job;
			if (Date.now() - startedAt > timeoutMs) return job;
			await new Promise((resolve) => setTimeout(resolve, 700));
		}
	}
	async requireState() {
		const state = await this.readState();
		if (!state) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.restore.notStarted",
			retryable: false
		}));
		return state;
	}
	async readState() {
		try {
			const raw = await readJsonFile(this.statePath, STATE_MAX_BYTES$1);
			if (raw === null) return null;
			const parsed = RestoreWizardStateSchema.safeParse(raw);
			return parsed.success ? parsed.data : null;
		} catch {
			return null;
		}
	}
	async writeState(state) {
		await writeJsonAtomic(this.statePath, RestoreWizardStateSchema.parse(state), this.directory);
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
};
// src/main/settings/settingsService.ts
var DEFAULT_TRAY_SETTINGS = TraySettingsSchema.parse({});
var DEFAULT_OVERLAY_SETTINGS = OverlaySettingsSchema.parse({});
/** Mapeia o locale do Windows para os idiomas suportados pelo app. */
function resolveInitialLocale(osLocale) {
	if (osLocale.trim().toLowerCase().startsWith("en")) return "en";
	return "pt-BR";
}
/**
* Preferências locais não sensíveis. Perfil, aparência e dados pessoais vivem
* no cofre cifrado do perfil (Fase 12), nunca aqui.
*/
var SettingsService = class {
	store;
	constructor(initialLocale) {
		this.store = new electron_store.default({
			name: "app-settings",
			defaults: {
				locale: initialLocale,
				tray: DEFAULT_TRAY_SETTINGS,
				overlay: DEFAULT_OVERLAY_SETTINGS
			}
		});
	}
	getLocale() {
		const parsed = LocaleSchema.safeParse(this.store.get("locale"));
		return parsed.success ? parsed.data : brand.defaultLocale;
	}
	setLocale(locale) {
		this.store.set("locale", LocaleSchema.parse(locale));
	}
	getTraySettings() {
		const parsed = TraySettingsSchema.safeParse(this.store.get("tray"));
		return parsed.success ? parsed.data : DEFAULT_TRAY_SETTINGS;
	}
	setTraySettings(settings) {
		const parsed = TraySettingsSchema.parse(settings);
		this.store.set("tray", parsed);
		return parsed;
	}
	getOverlaySettings() {
		const parsed = OverlaySettingsSchema.safeParse(this.store.get("overlay"));
		return parsed.success ? parsed.data : DEFAULT_OVERLAY_SETTINGS;
	}
	setOverlaySettings(settings) {
		const parsed = OverlaySettingsSchema.parse(settings);
		this.store.set("overlay", parsed);
		return parsed;
	}
};
// src/main/storage/cleanupTargets.ts
function uniquePaths(paths) {
	const seen = /* @__PURE__ */ new Set();
	const result = [];
	for (const entry of paths) {
		const normalized = node_path.default.win32.normalize(entry);
		const key = normalized.toLowerCase();
		if (seen.has(key) || !node_path.default.win32.isAbsolute(normalized)) continue;
		seen.add(key);
		result.push(normalized);
	}
	return result;
}
function safeDirectories(parent, includeDefault = true) {
	const directories = [];
	try {
		for (const entry of (0, node_fs.readdirSync)(parent, { withFileTypes: true })) {
			if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
			if (entry.name === "Default" || /^Profile \d+$/i.test(entry.name)) directories.push(node_path.default.win32.join(parent, entry.name));
		}
	} catch {}
	if (includeDefault && directories.length === 0) directories.push(node_path.default.win32.join(parent, "Default"));
	return directories;
}
function chromiumCachePaths(userDataDirectory) {
	return safeDirectories(userDataDirectory).flatMap((profile) => [
		node_path.default.win32.join(profile, "Cache", "Cache_Data"),
		node_path.default.win32.join(profile, "Code Cache"),
		node_path.default.win32.join(profile, "GPUCache")
	]);
}
function firefoxCachePaths(profilesDirectory) {
	const paths = [];
	try {
		for (const entry of (0, node_fs.readdirSync)(profilesDirectory, { withFileTypes: true })) {
			if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
			paths.push(node_path.default.win32.join(profilesDirectory, entry.name, "cache2"));
		}
	} catch {}
	return paths;
}
/**
* Alvos fixos e auditáveis. Categorias que exigem elevação ficam visíveis,
* porém não selecionáveis: o helper elevado não executa limpeza nesta versão.
*/
function getDefaultCleanupTargets(environment = process.env) {
	const localAppData = environment["LOCALAPPDATA"];
	const appData = environment["APPDATA"];
	const programData = environment["ProgramData"];
	const systemRoot = environment["SystemRoot"] ?? "C:\\Windows";
	const temp = environment["TEMP"];
	const userTemp = uniquePaths([temp, localAppData ? node_path.default.win32.join(localAppData, "Temp") : null].filter((entry) => Boolean(entry)));
	return [
		{
			id: "user-temp",
			labelKey: "tools.cleanup.userTemp",
			descriptionKey: "tools.cleanup.userTempHint",
			recommended: true,
			selectable: userTemp.length > 0,
			requiresElevation: false,
			paths: userTemp
		},
		{
			id: "windows-temp",
			labelKey: "tools.cleanup.windowsTemp",
			descriptionKey: "tools.cleanup.windowsTempHint",
			recommended: true,
			selectable: true,
			requiresElevation: false,
			paths: [node_path.default.win32.join(systemRoot, "Temp")]
		},
		{
			id: "windows-update-cache",
			labelKey: "tools.cleanup.updateCache",
			descriptionKey: "tools.cleanup.updateCacheHint",
			recommended: false,
			selectable: false,
			requiresElevation: true,
			paths: [node_path.default.win32.join(systemRoot, "SoftwareDistribution", "Download")]
		},
		{
			id: "thumbnail-cache",
			labelKey: "tools.cleanup.thumbnails",
			descriptionKey: "tools.cleanup.thumbnailsHint",
			recommended: true,
			selectable: Boolean(localAppData),
			requiresElevation: false,
			paths: localAppData ? [node_path.default.win32.join(localAppData, "Microsoft", "Windows", "Explorer")] : [],
			filePattern: /^(thumbcache|iconcache).*\.db$/i
		},
		{
			id: "delivery-optimization",
			labelKey: "tools.cleanup.deliveryOptimization",
			descriptionKey: "tools.cleanup.deliveryOptimizationHint",
			recommended: false,
			selectable: false,
			requiresElevation: true,
			paths: programData ? [node_path.default.win32.join(programData, "Microsoft", "Network", "Downloader")] : []
		},
		{
			id: "error-dumps",
			labelKey: "tools.cleanup.errorDumps",
			descriptionKey: "tools.cleanup.errorDumpsHint",
			recommended: true,
			selectable: Boolean(localAppData),
			requiresElevation: false,
			paths: localAppData ? [node_path.default.win32.join(localAppData, "CrashDumps")] : []
		},
		{
			id: "recycle-bin",
			labelKey: "tools.cleanup.recycleBin",
			descriptionKey: "tools.cleanup.recycleBinHint",
			recommended: false,
			selectable: false,
			requiresElevation: false,
			paths: []
		},
		{
			id: "windows-old",
			labelKey: "tools.cleanup.windowsOld",
			descriptionKey: "tools.cleanup.windowsOldHint",
			recommended: false,
			selectable: false,
			requiresElevation: true,
			paths: [node_path.default.win32.join(node_path.default.win32.parse(systemRoot).root, "Windows.old")]
		},
		{
			id: "browser-chrome-cache",
			labelKey: "tools.cleanup.chromeCache",
			descriptionKey: "tools.cleanup.browserCacheHint",
			recommended: true,
			selectable: Boolean(localAppData),
			requiresElevation: false,
			paths: localAppData ? chromiumCachePaths(node_path.default.win32.join(localAppData, "Google", "Chrome", "User Data")) : []
		},
		{
			id: "browser-edge-cache",
			labelKey: "tools.cleanup.edgeCache",
			descriptionKey: "tools.cleanup.browserCacheHint",
			recommended: true,
			selectable: Boolean(localAppData),
			requiresElevation: false,
			paths: localAppData ? chromiumCachePaths(node_path.default.win32.join(localAppData, "Microsoft", "Edge", "User Data")) : []
		},
		{
			id: "browser-firefox-cache",
			labelKey: "tools.cleanup.firefoxCache",
			descriptionKey: "tools.cleanup.browserCacheHint",
			recommended: true,
			selectable: Boolean(localAppData),
			requiresElevation: false,
			paths: localAppData ? firefoxCachePaths(node_path.default.win32.join(localAppData, "Mozilla", "Firefox", "Profiles")) : []
		},
		{
			id: "browser-brave-cache",
			labelKey: "tools.cleanup.braveCache",
			descriptionKey: "tools.cleanup.browserCacheHint",
			recommended: true,
			selectable: Boolean(localAppData),
			requiresElevation: false,
			paths: localAppData ? chromiumCachePaths(node_path.default.win32.join(localAppData, "BraveSoftware", "Brave-Browser", "User Data")) : []
		},
		{
			id: "browser-opera-cache",
			labelKey: "tools.cleanup.operaCache",
			descriptionKey: "tools.cleanup.browserCacheHint",
			recommended: true,
			selectable: Boolean(appData),
			requiresElevation: false,
			paths: localAppData ? [node_path.default.win32.join(localAppData, "Opera Software", "Opera Stable", "Cache", "Cache_Data")] : []
		}
	];
}
/**
* Allowlist de raízes que o limpador pode tocar. Diretórios de sistema mais
* amplos nunca são apagados, mesmo que um alvo malformado chegue ao serviço.
*/
function isSafeCleanupChild(parent, child, environment = process.env) {
	const normalizedParent = node_path.default.win32.resolve(parent).replace(/[\\/]+$/, "");
	const normalizedChild = node_path.default.win32.resolve(child);
	const parentLower = normalizedParent.toLowerCase();
	const childLower = normalizedChild.toLowerCase();
	if (!childLower.startsWith(`${parentLower}\\`)) return false;
	if (node_path.default.win32.parse(normalizedChild).root.toLowerCase() === childLower) return false;
	if ([
		environment["SystemRoot"] ?? "C:\\Windows",
		environment["ProgramFiles"],
		environment["ProgramFiles(x86)"],
		environment["ProgramData"],
		environment["USERPROFILE"]
	].filter((entry) => Boolean(entry)).map((entry) => node_path.default.win32.resolve(entry).toLowerCase()).includes(childLower)) return false;
	return true;
}
// src/main/storage/storageService.ts
var PREVIEW_TTL_MS = 9e5;
var DUPLICATE_TTL_MS = 36e5;
var MAX_DUPLICATE_FILES = 3e4;
var MAX_DUPLICATE_HASH_BYTES = 4 * 1024 ** 3;
var MAX_DUPLICATE_HASH_MS = 12e4;
function storageError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function pathKey(value) {
	return node_path.default.win32.resolve(value).toLowerCase();
}
function isForbiddenDuplicateRoot(rootPath, environment) {
	const resolved = node_path.default.win32.resolve(rootPath);
	if (/^[A-Za-z]:[\\/]?$/.test(resolved)) return true;
	const normalized = pathKey(resolved);
	return [
		environment["SystemRoot"] ?? "C:\\Windows",
		environment["ProgramFiles"],
		environment["ProgramFiles(x86)"],
		environment["ProgramData"]
	].filter((entry) => Boolean(entry)).map(pathKey).some((entry) => normalized === entry || normalized.startsWith(`${entry}\\`));
}
async function measurePath(target, deadline = Number.POSITIVE_INFINITY) {
	const result = {
		bytes: 0,
		files: 0
	};
	async function visit(directory, depth) {
		if (depth > 30 || Date.now() > deadline || result.files > 5e4) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			return;
		}
		for (const entry of entries) {
			if (Date.now() > deadline || result.files > 5e4) return;
			if (entry.isSymbolicLink()) continue;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			try {
				if (entry.isFile()) {
					if (target.filePattern && !target.filePattern.test(entry.name)) continue;
					const info = await (0, node_fs_promises.lstat)(entryPath);
					result.bytes += info.size;
					result.files += 1;
				} else if (entry.isDirectory() && !target.filePattern) await visit(entryPath, depth + 1);
			} catch {}
		}
	}
	for (const targetPath of target.paths) await visit(targetPath, 0);
	return result;
}
async function hashFile(filePath) {
	return new Promise((resolve, reject) => {
		const hash = (0, node_crypto.createHash)("sha256");
		const stream = (0, node_fs.createReadStream)(filePath);
		stream.on("data", (chunk) => hash.update(chunk));
		stream.on("error", reject);
		stream.on("end", () => resolve(hash.digest("hex")));
	});
}
async function walkCandidateFiles(rootPath, budgetMs) {
	const files = [];
	let scanned = 0;
	let inaccessible = 0;
	const deadline = Date.now() + budgetMs;
	async function visit(directory, depth) {
		if (Date.now() > deadline || scanned >= MAX_DUPLICATE_FILES || depth > 25) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			inaccessible += 1;
			return;
		}
		for (const entry of entries) {
			if (Date.now() > deadline || scanned >= MAX_DUPLICATE_FILES) return;
			if (entry.isSymbolicLink()) continue;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			if (entryPath.length > 4096) continue;
			try {
				if (entry.isDirectory()) {
					if (entry.name === "$Recycle.Bin" || entry.name === "System Volume Information" || entry.name === ".git") continue;
					await visit(entryPath, depth + 1);
				} else if (entry.isFile()) {
					scanned += 1;
					const info = await (0, node_fs_promises.lstat)(entryPath);
					if (!info.isFile() || info.size <= 0 || info.size > 8 * 1024 ** 3) continue;
					files.push({
						filePath: entryPath,
						sizeBytes: info.size,
						modifiedMs: info.mtimeMs
					});
				}
			} catch {
				inaccessible += 1;
			}
		}
	}
	await visit(rootPath, 0);
	return {
		files,
		scanned,
		inaccessible
	};
}
async function scanStorageTree(rootPath, rootId, rootLabel, totalBytes, freeBytes, budgetMs) {
	let nodeCounter = 0;
	let inaccessible = 0;
	let entriesVisited = 0;
	const deadline = Date.now() + budgetMs;
	async function visit(directory, depth, retain) {
		let sizeBytes = 0;
		const children = [];
		if (Date.now() > deadline || entriesVisited > 6e4) return retain ? {
			sizeBytes,
			children
		} : { sizeBytes };
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			inaccessible += 1;
			return retain ? {
				sizeBytes,
				children
			} : { sizeBytes };
		}
		for (const entry of entries) {
			if (Date.now() > deadline || entriesVisited > 6e4) break;
			if (entry.isSymbolicLink()) continue;
			entriesVisited += 1;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			try {
				if (entry.isDirectory()) {
					const child = await visit(entryPath, depth + 1, depth < 2);
					sizeBytes += child.sizeBytes;
					if (retain) children.push({
						id: `n${nodeCounter++}`,
						displayName: entry.name.slice(0, 260),
						kind: "folder",
						sizeBytes: child.sizeBytes,
						...child.children && child.children.length > 0 ? { children: child.children } : {}
					});
				} else if (entry.isFile()) {
					const info = await (0, node_fs_promises.lstat)(entryPath);
					if (!info.isFile()) continue;
					sizeBytes += info.size;
					if (retain) children.push({
						id: `n${nodeCounter++}`,
						displayName: entry.name.slice(0, 260),
						kind: "file",
						sizeBytes: info.size
					});
				}
			} catch {
				inaccessible += 1;
			}
		}
		if (!retain) return { sizeBytes };
		children.sort((a, b) => b.sizeBytes - a.sizeBytes);
		return {
			sizeBytes,
			children: children.slice(0, depth === 0 ? 20 : 12)
		};
	}
	const rootChildren = await visit(rootPath, 0, true);
	return StorageAnalysisSchema.parse({
		scanId: (0, node_crypto.randomUUID)(),
		rootLabel,
		totalBytes,
		freeBytes,
		tree: {
			id: rootId,
			displayName: rootLabel,
			kind: "folder",
			sizeBytes: Math.max(0, totalBytes - freeBytes),
			children: rootChildren.children ?? []
		},
		generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		inaccessibleCount: inaccessible
	});
}
var DefaultStorageService = class {
	executor;
	hardware;
	clock;
	logger;
	environment;
	cleanupTargets;
	scanBudgetMs;
	previews = /* @__PURE__ */ new Map();
	duplicateScans = /* @__PURE__ */ new Map();
	constructor(options) {
		this.executor = options.executor;
		if (options.hardware) this.hardware = options.hardware;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		this.environment = options.environment ?? process.env;
		this.cleanupTargets = options.cleanupTargets ?? getDefaultCleanupTargets(this.environment);
		this.scanBudgetMs = options.scanBudgetMs ?? 7e3;
	}
	async previewCleanup() {
		const previewId = (0, node_crypto.randomUUID)();
		const categories = [];
		const targets = /* @__PURE__ */ new Map();
		const deadline = Date.now() + this.scanBudgetMs;
		for (const target of this.cleanupTargets) {
			let measured = {
				bytes: 0,
				files: 0
			};
			if (target.selectable && target.paths.length > 0 && Date.now() < deadline) measured = await measurePath(target, deadline);
			categories.push({
				id: target.id,
				labelKey: target.labelKey,
				descriptionKey: target.descriptionKey,
				estimatedBytes: measured.bytes,
				fileCount: measured.files,
				recommended: target.recommended,
				selectable: target.selectable
			});
			if (target.selectable) targets.set(target.id, target);
		}
		const totalBytes = categories.reduce((sum, category) => sum + category.estimatedBytes, 0);
		const totalFiles = categories.reduce((sum, category) => sum + category.fileCount, 0);
		this.previews.set(previewId, {
			createdAt: Date.now(),
			targets
		});
		return CleanupPreviewSchema.parse({
			schemaVersion: 1,
			previewId,
			categories,
			totalBytes,
			totalFiles,
			createdAt: this.clock.now().toISOString(),
			warnings: ["storage.warnings.closeBrowsers", "storage.warnings.elevatedUnavailable"]
		});
	}
	async runCleanup(rawRequest) {
		const request = CleanupRunRequestSchema.parse(rawRequest);
		const preview = this.previews.get(request.previewId);
		if (!preview || Date.now() - preview.createdAt > PREVIEW_TTL_MS) throw storageError("NOT_FOUND", "errors.storage.previewExpired");
		const selected = request.categoryIds.map((id) => {
			const target = preview.targets.get(id);
			if (!target) throw storageError("VALIDATION", "errors.storage.categoryUnavailable");
			return target;
		});
		let deletedFiles = 0;
		let failures = 0;
		for (const target of selected) for (const targetPath of target.paths) {
			let entries;
			try {
				entries = await (0, node_fs_promises.readdir)(targetPath, { withFileTypes: true });
			} catch {
				continue;
			}
			for (const entry of entries) {
				const entryPath = node_path.default.win32.join(targetPath, entry.name);
				if (entry.isSymbolicLink()) continue;
				if (target.filePattern && (!entry.isFile() || !target.filePattern.test(entry.name))) continue;
				if (!isSafeCleanupChild(targetPath, entryPath, this.environment)) continue;
				try {
					if (target.filePattern && entry.isFile()) {
						await (0, node_fs_promises.unlink)(entryPath);
						deletedFiles += 1;
					} else if (entry.isDirectory() || entry.isFile()) {
						await (0, node_fs_promises.rm)(entryPath, {
							recursive: entry.isDirectory(),
							force: true
						});
						deletedFiles += 1;
					}
				} catch {
					failures += 1;
				}
			}
		}
		this.previews.delete(request.previewId);
		this.logger?.info("storage.cleanup_finished", {
			deletedFiles,
			failures
		});
		if (failures > 0) this.logger?.warn("storage.cleanup_partial", {
			deletedFiles,
			failures
		});
		if (deletedFiles === 0 && failures > 0) throw storageError("IO", "errors.storage.cleanupFailed");
		return { jobId: (0, node_crypto.randomUUID)() };
	}
	async lightCleanupOlderThan(days) {
		const cutoff = Date.now() - Math.max(1, days) * 24 * 60 * 6e4;
		const tempTarget = this.cleanupTargets.find((target) => target.id === "user-temp");
		let files = 0;
		let bytes = 0;
		if (!tempTarget) return {
			files,
			bytes
		};
		for (const targetPath of tempTarget.paths) {
			let entries;
			try {
				entries = await (0, node_fs_promises.readdir)(targetPath, { withFileTypes: true });
			} catch {
				continue;
			}
			for (const entry of entries) {
				if (entry.isSymbolicLink()) continue;
				const entryPath = node_path.default.win32.join(targetPath, entry.name);
				if (!isSafeCleanupChild(targetPath, entryPath, this.environment)) continue;
				try {
					const info = await (0, node_fs_promises.lstat)(entryPath);
					if (info.mtimeMs > cutoff) continue;
					const measured = await measurePath({
						...tempTarget,
						paths: [entryPath]
					});
					await (0, node_fs_promises.rm)(entryPath, {
						recursive: info.isDirectory(),
						force: true
					});
					files += measured.files + (info.isFile() ? 1 : 0);
					bytes += measured.bytes + (info.isFile() ? info.size : 0);
				} catch {}
			}
		}
		return {
			files,
			bytes
		};
	}
	async analyze() {
		const mount = (await this.hardware?.getCached().catch(() => null))?.systemDisk.volumeMount ?? "C:";
		const rootPath = `${mount}\\`;
		let totalBytes = 0;
		let freeBytes = 0;
		try {
			const info = await (0, node_fs_promises.statfs)(rootPath);
			totalBytes = Number(info.blocks) * Number(info.bsize);
			freeBytes = Number(info.bavail) * Number(info.bsize);
		} catch {
			throw storageError("IO", "errors.storage.analyzeFailed");
		}
		return scanStorageTree(rootPath, `disk:${mount.replace(":", "").toLowerCase()}`, mount, totalBytes, freeBytes, this.scanBudgetMs);
	}
	async findDuplicates(rawRootPath) {
		const parsed = WindowsAbsolutePathSchema.safeParse(rawRootPath);
		if (!parsed.success || isForbiddenDuplicateRoot(parsed.data, this.environment)) throw storageError("PERMISSION_DENIED", "errors.storage.rootNotAllowed");
		const rootPath = node_path.default.win32.resolve(parsed.data);
		const startedAt = this.clock.now().toISOString();
		const walk = await walkCandidateFiles(rootPath, 3e4);
		const bySize = /* @__PURE__ */ new Map();
		for (const file of walk.files) {
			const group = bySize.get(file.sizeBytes);
			if (group) group.push(file);
			else bySize.set(file.sizeBytes, [file]);
		}
		const candidates = [...bySize.values()].filter((group) => group.length >= 2).flat().sort((a, b) => a.modifiedMs - b.modifiedMs);
		const byHash = /* @__PURE__ */ new Map();
		let hashedBytes = 0;
		const hashDeadline = Date.now() + MAX_DUPLICATE_HASH_MS;
		for (const candidate of candidates) {
			if (hashedBytes >= MAX_DUPLICATE_HASH_BYTES || Date.now() > hashDeadline) break;
			try {
				const hash = await hashFile(candidate.filePath);
				hashedBytes += candidate.sizeBytes;
				const group = byHash.get(hash);
				if (group) group.push(candidate);
				else byHash.set(hash, [candidate]);
			} catch {}
		}
		const groupRecords = [];
		const scanFiles = /* @__PURE__ */ new Map();
		for (const [hash, groupFiles] of byHash) {
			if (groupFiles.length < 2) continue;
			const sorted = [...groupFiles].sort((a, b) => a.modifiedMs - b.modifiedMs).slice(0, 100);
			const files = sorted.map((file, index) => {
				const id = (0, node_crypto.randomUUID)();
				scanFiles.set(id, file.filePath);
				return {
					id,
					displayPath: file.filePath,
					modifiedAt: new Date(file.modifiedMs).toISOString(),
					keepByDefault: index === 0
				};
			});
			const sizeBytes = sorted[0]?.sizeBytes ?? 0;
			groupRecords.push({
				group: {
					hash,
					sizeBytes,
					files
				},
				wasted: sizeBytes * Math.max(0, files.length - 1)
			});
		}
		groupRecords.sort((a, b) => b.wasted - a.wasted);
		const groups = groupRecords.slice(0, 2e3).map((entry) => entry.group);
		const scanId = (0, node_crypto.randomUUID)();
		this.duplicateScans.set(scanId, {
			createdAt: Date.now(),
			rootPath,
			files: scanFiles
		});
		return DuplicateScanSchema.parse({
			schemaVersion: 1,
			scanId,
			groups,
			totalWastedBytes: groupRecords.reduce((sum, entry) => sum + entry.wasted, 0),
			filesScanned: walk.scanned,
			startedAt,
			finishedAt: this.clock.now().toISOString(),
			algorithm: "sha-256"
		});
	}
	async recycleDuplicates(rawRequest) {
		const request = RecycleDuplicatesRequestSchema.parse(rawRequest);
		const scan = this.duplicateScans.get(request.scanId);
		if (!scan || Date.now() - scan.createdAt > DUPLICATE_TTL_MS) throw storageError("NOT_FOUND", "errors.storage.scanExpired");
		const rootKey = pathKey(scan.rootPath);
		const files = [];
		for (const fileId of request.fileIds) {
			const filePath = scan.files.get(fileId);
			if (!filePath) throw storageError("NOT_FOUND", "errors.storage.fileNotInScan");
			if (!pathKey(filePath).startsWith(`${rootKey}\\`)) throw storageError("PERMISSION_DENIED", "errors.storage.pathNotAllowed");
			try {
				const info = await (0, node_fs_promises.lstat)(filePath);
				if (!info.isFile() || info.isSymbolicLink()) throw new Error("not a regular file");
			} catch {
				throw storageError("NOT_FOUND", "errors.storage.fileMissing");
			}
			files.push(filePath);
		}
		for (const filePath of files) if ((await this.executor.run({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				"Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($env:PF_TARGET,'OnlyErrorDialogs','SendToRecycleBin')"
			],
			purpose: "storage.recycle-duplicate",
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env: { PF_TARGET: filePath }
		})).exitCode !== 0) throw storageError("IO", "errors.storage.recycleFailed");
		this.duplicateScans.delete(request.scanId);
		this.logger?.info("storage.duplicates_recycled", { count: files.length });
	}
};
// src/main/tweaks/historyStore.ts
var HISTORY_MAX_BYTES = 8388608;
var HISTORY_LIMIT = 500;
var HistoryFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	entries: zod.z.array(TweakHistoryEntrySchema).max(HISTORY_LIMIT)
}).strict();
var FileHistoryRepository = class {
	directory;
	filePath;
	constructor(directory) {
		this.directory = directory;
		this.filePath = node_path.default.join(directory, "history.json");
	}
	async append(rawEntry) {
		try {
			const next = [TweakHistoryEntrySchema.parse(rawEntry), ...await this.readEntries()].slice(0, HISTORY_LIMIT);
			await writeJsonAtomic(this.filePath, {
				schemaVersion: 1,
				entries: next
			}, this.directory);
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.history.writeFailed");
		}
	}
	async list(limit) {
		if (!Number.isInteger(limit) || limit < 1) throw storageError$1("VALIDATION", "errors.history.invalidLimit");
		return (await this.readEntries()).slice(0, Math.min(limit, HISTORY_LIMIT));
	}
	async readEntries() {
		try {
			const raw = await readJsonFile(this.filePath, HISTORY_MAX_BYTES);
			if (raw === null) return [];
			const parsed = HistoryFileSchema.safeParse(raw);
			if (!parsed.success) throw storageError$1("IO", "errors.history.invalid");
			return parsed.data.entries;
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.history.readFailed");
		}
	}
};
// src/main/tweaks/operationRunner.ts
/**
* Decide local x helper a partir do plano de comandos, nunca de um booleano
* vindo do catálogo. O helper revalida tudo antes de executar.
*/
var RoutedOperationRunner = class {
	localExecutor;
	helper;
	constructor(options) {
		this.localExecutor = options.localExecutor;
		this.helper = options.helper;
	}
	async execute(operation, options = {}) {
		const security = validateOperationSecurity(operation);
		if (!security.allowed) throw new AppErrorException(createAppError({
			code: "BLOCKED",
			messageKey: security.messageKey,
			params: { kind: operation.kind },
			retryable: false
		}));
		const plan = planOperation(operation);
		if (!plan.ok) throw new AppErrorException(plan.error);
		if (options.dryRun === true) return;
		if (plan.plan.commands.some((command) => command.requiresElevation)) {
			const result = await this.helper.executeOperation(operation, { dryRun: false });
			if (!result.success) throw new AppErrorException(result.error ?? createAppError({
				code: "HELPER_REJECTED",
				messageKey: "errors.helper.commandFailed",
				retryable: false
			}));
			return;
		}
		for (const command of plan.plan.commands) {
			let result;
			try {
				result = await this.localExecutor.run(command);
			} catch (cause) {
				throw new AppErrorException(toAppError(cause, "errors.operation.commandFailed"));
			}
			if (result.timedOut) throw new AppErrorException(createAppError({
				code: "TIMEOUT",
				messageKey: "errors.operation.commandTimedOut",
				params: { purpose: command.purpose },
				retryable: true
			}));
			if (result.exitCode !== 0) throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.operation.commandFailed",
				params: { purpose: command.purpose },
				retryable: true
			}));
		}
	}
};
// src/main/tweaks/state.ts
/**
* Regras puras de comparação, apresentação e reversão.
*
* O rollback é sempre derivado do estado observado + da operação declarativa.
* Nenhum comando é persistido no snapshot.
*/
/**
* Uma operação é suportada quando o planejador compartilhado consegue gerar
* um plano executável. Appx e limpeza destrutiva continuam fora do catálogo
* até terem restauração garantida.
*/
function isOperationSupported(operation) {
	return planOperation(operation).ok;
}
function sameRegistryValue(left, right) {
	if (left.type !== right.type) return false;
	if (left.type === "REG_MULTI_SZ" && right.type === "REG_MULTI_SZ") return left.data.length === right.data.length && left.data.every((entry, index) => entry === right.data[index]);
	return left.data === right.data;
}
function sameStringArray(left, right) {
	return left.length === right.length && left.every((entry, index) => entry === right[index]);
}
function selectorLabel(selector) {
	return selector.mode === "interface-guid" ? `interface ${selector.interfaceGuid}` : `adaptadores ativos (${selector.kinds.join(", ")})`;
}
function interfaceSelector(interfaceGuid) {
	return {
		mode: "interface-guid",
		interfaceGuid
	};
}
var TCP_INTERFACE_REGISTRY_KEY = "SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces";
function tcpInterfaceKey(interfaceGuid) {
	return `${TCP_INTERFACE_REGISTRY_KEY}\\{${interfaceGuid.toLowerCase()}}`;
}
var STARTUP_APPROVED_KEY = "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved";
function startupApprovalKey(operation) {
	return {
		hive: operation.scope === "user" ? "HKCU" : "HKLM",
		key: `${STARTUP_APPROVED_KEY}\\${operation.source === "registry-run" ? "Run" : "StartupFolder"}`
	};
}
function formatRegistryValue(value) {
	switch (value.type) {
		case "REG_SZ": return value.data.length === 0 ? "(vazio)" : `"${value.data}"`;
		case "REG_EXPAND_SZ": return value.data.length === 0 ? "(vazio, expansível)" : `"${value.data}" (expansível)`;
		case "REG_DWORD": return `${value.data} (0x${value.data.toString(16).toUpperCase()})`;
		case "REG_QWORD": return value.data;
		case "REG_BINARY": {
			const preview = value.data.slice(0, 160);
			return preview.length === 0 ? "(binário vazio)" : `binário ${preview}${value.data.length > preview.length ? "…" : ""}`;
		}
		case "REG_MULTI_SZ": return value.data.length === 0 ? "(lista vazia)" : value.data.join(" | ");
		default: return value;
	}
}
var SERVICE_START_LABELS = {
	auto: "automático",
	"delayed-auto": "automático (atrasado)",
	demand: "manual",
	disabled: "desativado"
};
function displayFromState(state) {
	switch (state.kind) {
		case "registry-value":
			if (!state.valueExists) return {
				exists: false,
				display: "não existe"
			};
			if (!state.value) return void 0;
			return {
				exists: true,
				display: formatRegistryValue(state.value)
			};
		case "registry-key":
			if (!state.exists) return {
				exists: false,
				display: "não existe"
			};
			return {
				exists: true,
				display: state.valueCount === 1 && state.defaultValue ? `chave com valor padrão ${formatRegistryValue(state.defaultValue)}` : `chave com ${state.valueCount} valor(es)`
			};
		case "service":
			if (!state.exists) return {
				exists: false,
				display: "serviço não encontrado"
			};
			if (!state.startType) return void 0;
			return {
				exists: true,
				display: SERVICE_START_LABELS[state.startType]
			};
		case "scheduled-task":
			if (!state.exists) return {
				exists: false,
				display: "tarefa não encontrada"
			};
			if (!state.state) return void 0;
			return {
				exists: true,
				display: state.state === "enabled" ? "habilitada" : state.state === "disabled" ? "desabilitada" : "estado desconhecido"
			};
		case "powercfg-setting":
			if (!state.exists || state.valueAc === void 0 || state.valueDc === void 0) return state.exists ? void 0 : {
				exists: false,
				display: "configuração não encontrada"
			};
			return {
				exists: true,
				display: `AC=${state.valueAc}, DC=${state.valueDc}`
			};
		case "powercfg-scheme": return state.schemeGuid ? {
			exists: true,
			display: state.schemeGuid
		} : {
			exists: false,
			display: "plano não identificado"
		};
		case "hibernate":
			if (state.enabled === void 0) return void 0;
			return {
				exists: true,
				display: state.enabled ? "ativada" : "desativada"
			};
		case "network-adapter-property":
			if (state.adapters.length === 0) return {
				exists: false,
				display: "adaptador não encontrado"
			};
			if (state.adapters.some((adapter) => !adapter.exists || adapter.value === void 0)) return {
				exists: false,
				display: "propriedade indisponível no adaptador"
			};
			return {
				exists: true,
				display: state.adapters.map((adapter) => adapter.value).join(", ")
			};
		case "tcp-interface":
			if (state.adapters.length === 0 || state.adapters.some((adapter) => !adapter.exists)) return {
				exists: false,
				display: "adaptador não encontrado"
			};
			if (state.adapters.some((adapter) => adapter.nagleEnabled === void 0)) return;
			return {
				exists: true,
				display: state.adapters.every((adapter) => adapter.nagleEnabled === false) ? "Nagle desabilitado" : state.adapters.every((adapter) => adapter.nagleEnabled === true) ? "Nagle habilitado" : "configuração mista"
			};
		case "network-adapter-power":
			if (state.adapters.length === 0 || state.adapters.some((adapter) => !adapter.exists)) return {
				exists: false,
				display: "adaptador não encontrado"
			};
			if (state.adapters.some((adapter) => adapter.powerSavingEnabled === void 0)) return;
			return {
				exists: true,
				display: state.adapters.every((adapter) => adapter.powerSavingEnabled === false) ? "economia de energia desabilitada" : state.adapters.every((adapter) => adapter.powerSavingEnabled === true) ? "economia de energia habilitada" : "configuração mista"
			};
		case "dns-servers":
			if (state.adapters.length === 0 || state.adapters.some((adapter) => !adapter.exists)) return {
				exists: false,
				display: "adaptador não encontrado"
			};
			return {
				exists: true,
				display: state.adapters.every((adapter) => adapter.automatic) ? "automático (DHCP)" : [...new Set(state.adapters.flatMap((adapter) => [...adapter.ipv4Servers, ...adapter.ipv6Servers]))].join(", ") || "automático (DHCP)"
			};
		case "startup-item":
			if (!state.exists) return {
				exists: false,
				display: "item não encontrado"
			};
			if (state.enabled === void 0) return void 0;
			return {
				exists: true,
				display: state.enabled ? "habilitado" : "desabilitado"
			};
		case "unsupported": return {
			exists: false,
			display: "estado indisponível"
		};
		default: return state;
	}
}
function expectedDisplay(operation) {
	switch (operation.kind) {
		case "registrySet": return {
			exists: true,
			display: formatRegistryValue(operation.value)
		};
		case "registryDelete": return {
			exists: false,
			display: "valor removido"
		};
		case "registryDeleteKey": return {
			exists: false,
			display: "chave removida"
		};
		case "serviceStartType": return {
			exists: true,
			display: SERVICE_START_LABELS[operation.startType]
		};
		case "scheduledTaskState": return {
			exists: true,
			display: operation.state === "enabled" ? "habilitada" : "desabilitada"
		};
		case "powercfgSetting": return {
			exists: true,
			display: `AC=${operation.valueAc}, DC=${operation.valueDc}`
		};
		case "powercfgScheme": return {
			exists: true,
			display: resolvePowerSchemeGuid(operation.scheme)
		};
		case "powercfgHibernate": return {
			exists: true,
			display: operation.enabled ? "ativada" : "desativada"
		};
		case "appxRemove": return {
			exists: false,
			display: `pacote ${operation.packageName} removido`
		};
		case "netAdapterProperty": return {
			exists: true,
			display: operation.value
		};
		case "tcpInterfaceSetting": return {
			exists: true,
			display: operation.nagleEnabled ? "Nagle habilitado" : "Nagle desabilitado"
		};
		case "netAdapterPowerManagement": return {
			exists: true,
			display: operation.powerSavingEnabled ? "economia habilitada" : "economia desabilitada"
		};
		case "dnsServers": return {
			exists: true,
			display: operation.servers.length > 0 ? operation.servers.join(", ") : "automático (DHCP)"
		};
		case "fileCleanup": return {
			exists: false,
			display: `limpeza: ${operation.targets.join(", ")}`
		};
		case "startupItemState": return {
			exists: true,
			display: operation.enabled ? "habilitado" : "desabilitado"
		};
		default: return operation;
	}
}
function operationMatchesState(operation, state) {
	switch (operation.kind) {
		case "registrySet": return state.kind === "registry-value" && state.valueExists && state.value !== void 0 && sameRegistryValue(operation.value, state.value);
		case "registryDelete": return state.kind === "registry-value" && !state.valueExists;
		case "registryDeleteKey": return state.kind === "registry-key" && !state.exists;
		case "serviceStartType": return state.kind === "service" && state.exists && state.startType === operation.startType;
		case "scheduledTaskState": return state.kind === "scheduled-task" && state.exists && state.state === operation.state;
		case "powercfgSetting": return state.kind === "powercfg-setting" && state.exists && state.valueAc === operation.valueAc && state.valueDc === operation.valueDc;
		case "powercfgScheme": return state.kind === "powercfg-scheme" && state.schemeGuid !== void 0 && state.schemeGuid.toLowerCase() === resolvePowerSchemeGuid(operation.scheme);
		case "powercfgHibernate": return state.kind === "hibernate" && state.enabled === operation.enabled;
		case "netAdapterProperty": return state.kind === "network-adapter-property" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && adapter.value === operation.value);
		case "tcpInterfaceSetting": return state.kind === "tcp-interface" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && adapter.nagleEnabled === operation.nagleEnabled);
		case "netAdapterPowerManagement": return state.kind === "network-adapter-power" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && adapter.powerSavingEnabled === operation.powerSavingEnabled);
		case "dnsServers": return state.kind === "dns-servers" && state.adapters.length > 0 && state.adapters.every((adapter) => {
			if (!adapter.exists) return false;
			if (operation.servers.length === 0) return adapter.automatic;
			return !adapter.automatic && sameStringArray([...adapter.ipv4Servers, ...adapter.ipv6Servers], operation.servers);
		});
		case "startupItemState": return state.kind === "startup-item" && state.exists && state.enabled === operation.enabled;
		case "appxRemove":
		case "fileCleanup": return false;
		default: return operation;
	}
}
/**
* Um estado utilizável permite comparar e capturar snapshot. Estados sem
* informação suficiente nunca são tratados como "não aplicado".
*/
function isUsableState(operation, state) {
	if (state.kind === "unsupported") return false;
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": return state.kind === "registry-value" && !state.unknownValueType;
		case "registryDeleteKey": return state.kind === "registry-key" && !state.unknownValueType;
		case "serviceStartType": return state.kind === "service" && (!state.exists || state.startType !== void 0);
		case "scheduledTaskState": return state.kind === "scheduled-task" && (!state.exists || state.state !== void 0 && state.state !== "unknown");
		case "powercfgSetting": return state.kind === "powercfg-setting" && (!state.exists || state.valueAc !== void 0 && state.valueDc !== void 0);
		case "powercfgScheme": return state.kind === "powercfg-scheme" && state.schemeGuid !== void 0;
		case "powercfgHibernate": return state.kind === "hibernate" && state.enabled !== void 0;
		case "netAdapterProperty": return state.kind === "network-adapter-property" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && adapter.value !== void 0);
		case "tcpInterfaceSetting": return state.kind === "tcp-interface" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && adapter.nagleEnabled !== void 0);
		case "netAdapterPowerManagement": return state.kind === "network-adapter-power" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && adapter.powerSavingEnabled !== void 0);
		case "dnsServers": return state.kind === "dns-servers" && state.adapters.length > 0 && state.adapters.every((adapter) => adapter.exists && typeof adapter.automatic === "boolean");
		case "startupItemState": return state.kind === "startup-item" && state.exists && state.enabled !== void 0;
		case "appxRemove":
		case "fileCleanup": return false;
		default: return operation;
	}
}
function currentDisplay(state) {
	return displayFromState(state);
}
function desiredDisplay(operation) {
	return expectedDisplay(operation);
}
function targetLabel(operation) {
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": return `${operation.hive}\\${operation.key}\\${operation.valueName || "(padrão)"}`;
		case "registryDeleteKey": return `${operation.hive}\\${operation.key}`;
		case "serviceStartType": return `Serviço ${operation.serviceName}`;
		case "scheduledTaskState": return `Tarefa ${operation.taskPath}`;
		case "powercfgSetting": return `Energia ${operation.subgroupGuid}/${operation.settingGuid}`;
		case "powercfgScheme": return "Plano de energia ativo";
		case "powercfgHibernate": return "Hibernação";
		case "appxRemove": return `Pacote ${operation.packageName}`;
		case "netAdapterProperty": return `Adaptador de rede — ${operation.registryKeyword} (${selectorLabel(operation.selector)})`;
		case "tcpInterfaceSetting": return `Interface TCP — Nagle (${selectorLabel(operation.selector)})`;
		case "netAdapterPowerManagement": return `Energia do adaptador (${selectorLabel(operation.selector)})`;
		case "dnsServers": return `Servidores DNS (${selectorLabel(operation.selector)})`;
		case "fileCleanup": return `Limpeza (${operation.targets.join(", ")})`;
		case "startupItemState": return `Inicialização ${operation.scope}/${operation.source} — ${operation.identifier}`;
		default: return operation;
	}
}
/**
* Diz se o snapshot permite desfazer a operação. O valor restaurado é sempre
* o valor anterior; uma chave vazia criada em caminho que não permite exclusão
* pode permanecer, mas sem valor efetivo.
*/
function isPreviousStateRestorable(operation, previous) {
	if (!isUsableState(operation, previous)) return false;
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": return previous.kind === "registry-value" && !previous.unknownValueType;
		case "registryDeleteKey":
			if (previous.kind !== "registry-key" || previous.unknownValueType) return false;
			return !previous.exists || !previous.hasSubKeys && previous.valueCount === 1 && previous.defaultValue !== void 0;
		case "serviceStartType": return previous.kind === "service" && (!previous.exists || previous.startType !== void 0);
		case "scheduledTaskState": return previous.kind === "scheduled-task" && (!previous.exists || previous.state === "enabled" || previous.state === "disabled");
		case "powercfgSetting": return previous.kind === "powercfg-setting" && previous.valueAc !== void 0 && previous.valueDc !== void 0;
		case "powercfgScheme": return previous.kind === "powercfg-scheme" && previous.schemeGuid !== void 0;
		case "powercfgHibernate": return previous.kind === "hibernate" && previous.enabled !== void 0;
		case "netAdapterProperty": return previous.kind === "network-adapter-property" && previous.adapters.length > 0 && previous.adapters.every((adapter) => adapter.exists && adapter.value !== void 0);
		case "tcpInterfaceSetting": return previous.kind === "tcp-interface" && previous.adapters.length > 0 && previous.adapters.every((adapter) => adapter.exists && adapter.nagleEnabled !== void 0);
		case "netAdapterPowerManagement": return previous.kind === "network-adapter-power" && previous.adapters.length > 0 && previous.adapters.every((adapter) => adapter.exists && adapter.powerSavingEnabled !== void 0);
		case "dnsServers": return previous.kind === "dns-servers" && previous.adapters.length > 0 && previous.adapters.every((adapter) => {
			if (!adapter.exists) return false;
			if (adapter.automatic) return adapter.ipv4Servers.length === 0 && adapter.ipv6Servers.length === 0;
			const total = adapter.ipv4Servers.length + adapter.ipv6Servers.length;
			return total > 0 && total <= 4;
		});
		case "startupItemState": return previous.kind === "startup-item" && previous.exists && previous.enabled !== void 0;
		case "appxRemove":
		case "fileCleanup": return false;
		default: return operation;
	}
}
function restoreTargetFrom(operation) {
	return {
		hive: operation.hive,
		key: operation.key,
		valueName: operation.valueName
	};
}
/**
* Deriva a lista de operações que restaura o estado anterior. A ordem importa:
* remover valor antes de remover a chave folha (quando permitido).
*/
function deriveRestoreOperations(operation, previous) {
	if (!isPreviousStateRestorable(operation, previous)) return [];
	switch (operation.kind) {
		case "registrySet":
		case "registryDelete": {
			if (previous.kind !== "registry-value") return [];
			if (previous.valueExists) {
				if (!previous.value) return [];
				return [{
					kind: "registrySet",
					...restoreTargetFrom(operation),
					value: previous.value
				}];
			}
			const restore = [{
				kind: "registryDelete",
				...restoreTargetFrom(operation)
			}];
			if (!previous.keyExists && isRegistryKeyDeletionAllowed(operation.hive, operation.key)) restore.push({
				kind: "registryDeleteKey",
				hive: operation.hive,
				key: operation.key
			});
			return restore;
		}
		case "registryDeleteKey":
			if (previous.kind !== "registry-key" || !previous.exists) return [];
			if (previous.valueCount !== 1 || !previous.defaultValue) return [];
			return [{
				kind: "registrySet",
				hive: operation.hive,
				key: operation.key,
				valueName: "",
				value: previous.defaultValue
			}];
		case "serviceStartType":
			if (previous.kind !== "service" || !previous.startType) return [];
			return [{
				kind: "serviceStartType",
				serviceName: operation.serviceName,
				startType: previous.startType
			}];
		case "scheduledTaskState":
			if (previous.kind !== "scheduled-task" || previous.state !== "enabled" && previous.state !== "disabled") return [];
			return [{
				kind: "scheduledTaskState",
				taskPath: operation.taskPath,
				state: previous.state
			}];
		case "powercfgSetting":
			if (previous.kind !== "powercfg-setting" || previous.valueAc === void 0 || previous.valueDc === void 0) return [];
			return [{
				kind: "powercfgSetting",
				subgroupGuid: operation.subgroupGuid,
				settingGuid: operation.settingGuid,
				valueAc: previous.valueAc,
				valueDc: previous.valueDc
			}];
		case "powercfgScheme":
			if (previous.kind !== "powercfg-scheme" || !previous.schemeGuid) return [];
			return [{
				kind: "powercfgScheme",
				scheme: previous.schemeGuid
			}];
		case "powercfgHibernate":
			if (previous.kind !== "hibernate" || previous.enabled === void 0) return [];
			return [{
				kind: "powercfgHibernate",
				enabled: previous.enabled
			}];
		case "netAdapterProperty":
			if (previous.kind !== "network-adapter-property") return [];
			return previous.adapters.flatMap((adapter) => adapter.exists && adapter.value !== void 0 ? [{
				kind: "netAdapterProperty",
				selector: interfaceSelector(adapter.interfaceGuid),
				registryKeyword: operation.registryKeyword,
				value: adapter.value
			}] : []);
		case "tcpInterfaceSetting": {
			if (previous.kind !== "tcp-interface" || previous.adapters.some((adapter) => !adapter.exists)) return [];
			const restore = [];
			for (const adapter of previous.adapters) {
				const key = tcpInterfaceKey(adapter.interfaceGuid);
				const values = [
					["TcpAckFrequency", adapter.tcpAckFrequency],
					["TCPNoDelay", adapter.tcpNoDelay],
					["TcpDelAckTicks", adapter.tcpDelAckTicks]
				];
				for (const [valueName, value] of values) if (value === void 0) restore.push({
					kind: "registryDelete",
					hive: "HKLM",
					key,
					valueName
				});
				else restore.push({
					kind: "registrySet",
					hive: "HKLM",
					key,
					valueName,
					value: {
						type: "REG_DWORD",
						data: value
					}
				});
			}
			return restore;
		}
		case "netAdapterPowerManagement":
			if (previous.kind !== "network-adapter-power") return [];
			return previous.adapters.flatMap((adapter) => adapter.exists && adapter.powerSavingEnabled !== void 0 ? [{
				kind: "netAdapterPowerManagement",
				selector: interfaceSelector(adapter.interfaceGuid),
				powerSavingEnabled: adapter.powerSavingEnabled
			}] : []);
		case "dnsServers":
			if (previous.kind !== "dns-servers") return [];
			return previous.adapters.flatMap((adapter) => {
				if (!adapter.exists) return [];
				const servers = adapter.automatic ? [] : [...adapter.ipv4Servers, ...adapter.ipv6Servers];
				return [{
					kind: "dnsServers",
					selector: interfaceSelector(adapter.interfaceGuid),
					servers
				}];
			});
		case "startupItemState": {
			if (previous.kind !== "startup-item") return [];
			const target = startupApprovalKey(operation);
			if (previous.approvalValue !== void 0) return [{
				kind: "registrySet",
				hive: target.hive,
				key: target.key,
				valueName: operation.identifier,
				value: {
					type: "REG_BINARY",
					data: previous.approvalValue
				}
			}];
			return [{
				kind: "registryDelete",
				hive: target.hive,
				key: target.key,
				valueName: operation.identifier
			}];
		}
		case "appxRemove":
		case "fileCleanup": return [];
		default: return operation;
	}
}
// src/main/tweaks/recoveryExporter.ts
function escapeRegString(value) {
	return value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}
function hexBytes(buffer) {
	return [...buffer].map((byte) => byte.toString(16).padStart(2, "0")).join(",");
}
function formatRegValue(value) {
	switch (value.type) {
		case "REG_SZ": return `hex(1):${hexBytes(Buffer.from(`${value.data}\0`, "utf16le"))}`;
		case "REG_EXPAND_SZ": return `hex(2):${hexBytes(Buffer.from(`${value.data}\0`, "utf16le"))}`;
		case "REG_DWORD": return `dword:${value.data.toString(16).padStart(8, "0")}`;
		case "REG_QWORD": {
			const buffer = Buffer.alloc(8);
			buffer.writeBigUInt64LE(BigInt(value.data));
			return `hex(b):${hexBytes(buffer)}`;
		}
		case "REG_BINARY": return `hex:${hexBytes(Buffer.from(value.data, "hex"))}`;
		case "REG_MULTI_SZ": {
			const parts = value.data.map((item) => Buffer.from(`${item}\0`, "utf16le"));
			parts.push(Buffer.from([0, 0]));
			return `hex(7):${hexBytes(Buffer.concat(parts))}`;
		}
		default: return value;
	}
}
function regValueName(valueName) {
	return valueName === "" ? "@" : `"${escapeRegString(valueName)}"`;
}
function registryOperationLines(operation) {
	if (operation.kind === "registrySet") return [
		`[${`${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`}]`,
		`${regValueName(operation.valueName)}=${formatRegValue(operation.value)}`,
		""
	];
	if (operation.kind === "registryDelete") return [
		`[${`${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`}]`,
		`${regValueName(operation.valueName)}=-`,
		""
	];
	if (operation.kind === "registryDeleteKey") return [`[-${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}]`, ""];
	return [];
}
function psQuote(value) {
	return `'${value.replace(/'/g, "''")}'`;
}
function powerShellOperationLines(operation) {
	switch (operation.kind) {
		case "serviceStartType": return [`& "$env:SystemRoot\\System32\\sc.exe" config ${psQuote(operation.serviceName)} start= ${psQuote(operation.startType)} | Out-Null`];
		case "scheduledTaskState": return [`& "$env:SystemRoot\\System32\\schtasks.exe" /Change /TN ${psQuote(operation.taskPath)} /${operation.state === "enabled" ? "ENABLE" : "DISABLE"} | Out-Null`];
		case "powercfgSetting": return [`& "$env:SystemRoot\\System32\\powercfg.exe" /setacvalueindex SCHEME_CURRENT ${psQuote(operation.subgroupGuid)} ${psQuote(operation.settingGuid)} ${operation.valueAc} | Out-Null`, `& "$env:SystemRoot\\System32\\powercfg.exe" /setdcvalueindex SCHEME_CURRENT ${psQuote(operation.subgroupGuid)} ${psQuote(operation.settingGuid)} ${operation.valueDc} | Out-Null`];
		case "powercfgScheme": return [`& "$env:SystemRoot\\System32\\powercfg.exe" /setactive ${psQuote(operation.scheme)} | Out-Null`];
		case "powercfgHibernate": return [`& "$env:SystemRoot\\System32\\powercfg.exe" /hibernate ${operation.enabled ? "on" : "off"} | Out-Null`];
		case "netAdapterProperty":
			if (operation.selector.mode !== "interface-guid") return [];
			return [
				`$adapter = Get-NetAdapter | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@('{','}')).ToLowerInvariant() -eq ${psQuote(operation.selector.interfaceGuid.toLowerCase())} } | Select-Object -First 1`,
				"if ($null -ne $adapter) {",
				`  Set-NetAdapterAdvancedProperty -InputObject $adapter -RegistryKeyword ${psQuote(operation.registryKeyword)} -RegistryValue ${psQuote(operation.value)} -NoRestart -ErrorAction Stop`,
				"}"
			];
		case "netAdapterPowerManagement": {
			if (operation.selector.mode !== "interface-guid") return [];
			const guid = operation.selector.interfaceGuid.toLowerCase();
			const mode = operation.powerSavingEnabled ? "Enabled" : "Disabled";
			return [
				`$adapter = Get-NetAdapter | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@('{','}')).ToLowerInvariant() -eq ${psQuote(guid)} } | Select-Object -First 1`,
				"if ($null -ne $adapter) {",
				`  Set-NetAdapterPowerManagement -InputObject $adapter -SelectiveSuspend ${psQuote(mode)} -NoRestart -ErrorAction Stop`,
				"}"
			];
		}
		case "dnsServers": {
			if (operation.selector.mode !== "interface-guid") return [];
			const guid = operation.selector.interfaceGuid.toLowerCase();
			const servers = operation.servers.length > 0 ? ` -ServerAddresses @(${operation.servers.map((server) => psQuote(server)).join(", ")})` : " -ResetServerAddresses";
			return [
				`$adapter = Get-NetAdapter | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@('{','}')).ToLowerInvariant() -eq ${psQuote(guid)} } | Select-Object -First 1`,
				"if ($null -ne $adapter) {",
				`  Set-DnsClientServerAddress -InterfaceIndex $adapter.InterfaceIndex${servers} -ErrorAction Stop`,
				"}"
			];
		}
		case "registrySet":
		case "registryDelete":
		case "registryDeleteKey":
		case "appxRemove":
		case "tcpInterfaceSetting":
		case "fileCleanup":
		case "startupItemState": return [];
		default: return operation;
	}
}
function formatDirectoryStamp(date) {
	const iso = date.toISOString();
	return `${iso.slice(0, 10).replace(/-/g, "")}-${iso.slice(11, 19).replace(/:/g, "")}`;
}
var RecoveryExporter = class {
	rootDirectory;
	clock;
	appVersion;
	constructor(options) {
		this.rootDirectory = options.rootDirectory;
		this.clock = options.clock;
		this.appVersion = options.appVersion;
	}
	async export(snapshots) {
		const createdAt = this.clock.now();
		const directory = node_path.default.join(this.rootDirectory, `recuperacao-${formatDirectoryStamp(createdAt)}-${(0, node_crypto.randomBytes)(6).toString("hex")}`);
		const registryLines = [
			"Windows Registry Editor Version 5.00",
			"",
			`; PostFormat ${this.appVersion} - recuperação gerada em ${createdAt.toISOString()}`,
			"; Revise este arquivo antes de importá-lo. Ele restaura valores anteriores.",
			""
		];
		const powerShellLines = [
			"#requires -RunAsAdministrator",
			"# PostFormat - script de recuperação gerado a partir de snapshots.",
			"# Revise antes de executar. Este script não apaga arquivos de usuário.",
			"$ErrorActionPreference = 'Stop'",
			""
		];
		const warnings = [];
		let registryActions = 0;
		let systemActions = 0;
		let skippedEntries = 0;
		const sorted = [...snapshots].sort((a, b) => {
			const byDate = b.createdAt.localeCompare(a.createdAt);
			return byDate !== 0 ? byDate : b.id.localeCompare(a.id);
		});
		for (const snapshot of sorted) {
			const entries = [...snapshot.entries].sort((a, b) => b.operationIndex - a.operationIndex);
			for (const entry of entries) {
				const restoreOperations = deriveRestoreOperations(entry.operation, entry.previous);
				if (restoreOperations.length === 0) {
					skippedEntries += 1;
					warnings.push(`Sem recuperação automática para ${snapshot.tweakId} (${entry.operation.kind}).`);
					continue;
				}
				for (const operation of restoreOperations) {
					if (operation.kind === "registrySet" || operation.kind === "registryDelete" || operation.kind === "registryDeleteKey") {
						const lines = registryOperationLines(operation);
						if (lines.length > 0) {
							registryLines.push(...lines);
							registryActions += 1;
						}
						continue;
					}
					const lines = powerShellOperationLines(operation);
					if (lines.length > 0) {
						powerShellLines.push(...lines);
						systemActions += 1;
					}
				}
			}
		}
		if (registryActions === 0) registryLines.push("; Nenhuma restauração de registro foi necessária.", "");
		if (systemActions === 0) powerShellLines.push("# Nenhuma restauração de serviço/energia foi necessária.");
		powerShellLines.push("Write-Host 'Recuperação do PostFormat concluída. Reinicie o Explorer ou o PC se necessário.'");
		const manifest = {
			format: "postformat-recovery",
			schemaVersion: 1,
			createdAt: createdAt.toISOString(),
			appVersion: this.appVersion,
			counts: {
				registryActions,
				systemActions,
				skippedEntries
			},
			snapshots: sorted.map((snapshot) => ({
				snapshotId: snapshot.id,
				tweakId: snapshot.tweakId,
				createdAt: snapshot.createdAt,
				operationKinds: snapshot.entries.map((entry) => entry.operation.kind)
			})),
			warnings
		};
		const regFilePath = node_path.default.join(directory, "restaurar-registro.reg");
		const ps1FilePath = node_path.default.join(directory, "restaurar-sistema.ps1");
		const manifestFilePath = node_path.default.join(directory, "manifesto.json");
		let createdDirectory = false;
		try {
			await (0, node_fs_promises.mkdir)(this.rootDirectory, {
				recursive: true,
				mode: 448
			});
			await (0, node_fs_promises.mkdir)(directory, {
				recursive: false,
				mode: 448
			});
			createdDirectory = true;
			const regContent = `${registryLines.join("\r\n")}\r\n`;
			await (0, node_fs_promises.writeFile)(regFilePath, Buffer.concat([Buffer.from([255, 254]), Buffer.from(regContent, "utf16le")]), { flag: "wx" });
			const ps1Content = `\uFEFF${powerShellLines.join("\r\n")}\r\n`;
			await (0, node_fs_promises.writeFile)(ps1FilePath, ps1Content, {
				encoding: "utf8",
				flag: "wx",
				mode: 384
			});
			await (0, node_fs_promises.writeFile)(manifestFilePath, JSON.stringify(manifest, null, 2), {
				encoding: "utf8",
				flag: "wx",
				mode: 384
			});
		} catch {
			if (createdDirectory) await (0, node_fs_promises.rm)(directory, {
				recursive: true,
				force: true
			}).catch(() => void 0);
			throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.recovery.exportFailed",
				retryable: true
			}));
		}
		return RecoveryExportSchema.parse({
			directory,
			regFilePath,
			ps1FilePath,
			manifestFilePath,
			createdAt: createdAt.toISOString()
		});
	}
};
// src/main/tweaks/restorePointService.ts
var COOLDOWN_MS = 864e5;
var STATE_MAX_BYTES = 16384;
var RestorePointStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	lastCreatedAt: zod.z.string().datetime({ offset: true }).optional()
}).strict();
/**
* Ponto de restauração do Windows: no máximo um por 24 h. A falha nunca apaga
* os snapshots nem impede o rollback do motor; ela é devolvida no resultado do
* lote para que a UI avise o usuário com honestidade.
*/
var RestorePointService = class {
	creator;
	stateFilePath;
	directory;
	clock;
	logger;
	constructor(options) {
		this.creator = options.creator;
		this.directory = options.stateDirectory;
		this.stateFilePath = node_path.default.join(options.stateDirectory, "restore-point.json");
		this.clock = options.clock;
		this.logger = options.logger;
	}
	async getPlan() {
		const now = this.clock.now();
		const lastCreatedAt = await this.readLastCreatedAt();
		return lastCreatedAt !== null && now.getTime() - lastCreatedAt.getTime() < COOLDOWN_MS ? "recently-created" : "will-attempt";
	}
	async createForApply() {
		const now = this.clock.now();
		const lastCreatedAt = await this.readLastCreatedAt();
		if (lastCreatedAt !== null && now.getTime() - lastCreatedAt.getTime() < COOLDOWN_MS) return {
			attempted: false,
			created: false,
			skippedBecauseRecent: true
		};
		try {
			await this.creator.create();
			try {
				await writeJsonAtomic(this.stateFilePath, {
					schemaVersion: 1,
					lastCreatedAt: now.toISOString()
				}, this.directory);
			} catch {
				this.logger?.warn("restore_point.state_write_failed");
			}
			return {
				attempted: true,
				created: true,
				skippedBecauseRecent: false
			};
		} catch (cause) {
			return {
				attempted: true,
				created: false,
				skippedBecauseRecent: false,
				error: toAppError(cause, "errors.restorePoint.createFailed")
			};
		}
	}
	async readLastCreatedAt() {
		try {
			const raw = await readJsonFile(this.stateFilePath, STATE_MAX_BYTES);
			if (raw === null) return null;
			const parsed = RestorePointStateSchema.safeParse(raw);
			if (!parsed.success || !parsed.data.lastCreatedAt) return null;
			const date = new Date(parsed.data.lastCreatedAt);
			return Number.isFinite(date.getTime()) ? date : null;
		} catch {
			this.logger?.warn("restore_point.state_read_failed");
			return null;
		}
	}
};
/** Adaptador do helper: transforma resposta em erro tipado ou sucesso. */
var HelperRestorePointCreator = class {
	helper;
	constructor(helper) {
		this.helper = helper;
	}
	async create() {
		const result = await this.helper.createRestorePoint();
		if (result.success) return;
		throw new AppErrorException(result.error ?? createAppError({
			code: "RESTORE_POINT_FAILED",
			messageKey: "errors.restorePoint.createFailed",
			retryable: true
		}));
	}
};
// src/main/tweaks/snapshotStore.ts
var SNAPSHOT_MAX_BYTES = 2097152;
var SNAPSHOT_FILE_PATTERN = /^snapshot-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.json$/i;
/**
* Snapshots em um diretório do userData. Cada arquivo é validado pelo schema
* e escrito de forma atômica. Um arquivo inválido nunca é ignorado em
* silêncio: isso poderia esconder a perda de um estado original.
*/
var FileSnapshotRepository = class {
	directory;
	directoryReady = null;
	constructor(directory) {
		this.directory = directory;
	}
	async save(rawSnapshot) {
		try {
			const snapshot = TweakSnapshotSchema.parse(rawSnapshot);
			await writeJsonAtomic(this.filePath(snapshot.id), snapshot, this.directory);
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.writeFailed");
		}
	}
	async listActive(tweakId) {
		return (await this.readAll()).filter((snapshot) => snapshot.revertedAt === void 0 && (tweakId === void 0 || snapshot.tweakId === tweakId));
	}
	async listForBatch(batchId) {
		return (await this.listActive()).filter((snapshot) => snapshot.batchId === batchId);
	}
	async listAllActive() {
		return this.listActive();
	}
	async markReverted(snapshotIds, byBatchId, revertedAt) {
		try {
			for (const snapshotId of snapshotIds) {
				const snapshot = await this.readById(snapshotId);
				if (!snapshot) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.notFound");
				if (snapshot.revertedAt) continue;
				const updated = TweakSnapshotSchema.parse({
					...snapshot,
					revertedAt,
					revertedByBatchId: byBatchId
				});
				await writeJsonAtomic(this.filePath(updated.id), updated, this.directory);
			}
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.writeFailed");
		}
	}
	async ensureDirectory() {
		this.directoryReady ??= (0, node_fs_promises.mkdir)(this.directory, {
			recursive: true,
			mode: 448
		}).then(() => void 0);
		await this.directoryReady;
	}
	filePath(snapshotId) {
		if (!UuidSchema.safeParse(snapshotId).success) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.invalid");
		return node_path.default.join(this.directory, `snapshot-${snapshotId}.json`);
	}
	async readAll() {
		await this.ensureDirectory();
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(this.directory, { withFileTypes: true });
		} catch {
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.readFailed");
		}
		const snapshots = [];
		try {
			for (const entry of entries) {
				if (!entry.isFile() || !SNAPSHOT_FILE_PATTERN.test(entry.name)) continue;
				const raw = await readJsonFile(node_path.default.join(this.directory, entry.name), SNAPSHOT_MAX_BYTES);
				const parsed = TweakSnapshotSchema.safeParse(raw);
				if (!parsed.success) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.invalid");
				snapshots.push(parsed.data);
			}
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.readFailed");
		}
		return snapshots.sort((a, b) => {
			const byDate = b.createdAt.localeCompare(a.createdAt);
			return byDate !== 0 ? byDate : b.id.localeCompare(a.id);
		});
	}
	async readById(snapshotId) {
		await this.ensureDirectory();
		const raw = await readJsonFile(this.filePath(snapshotId), SNAPSHOT_MAX_BYTES);
		if (raw === null) return null;
		const parsed = TweakSnapshotSchema.safeParse(raw);
		if (!parsed.success || parsed.data.id !== snapshotId) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.invalid");
		return parsed.data;
	}
};
// src/main/tweaks/networkInspector.ts
var POWERSHELL_PREFIX$1 = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference='Stop'"
].join("; ");
var ADAPTERS_SCRIPT = [
	POWERSHELL_PREFIX$1,
	[
		"function Get-PfNetworkKind($adapter) {",
		"if ($adapter.MediaType -match '802\\.11') { return 'wifi' }",
		"if ($adapter.MediaType -eq '802.3') { return 'ethernet' }",
		"if ($adapter.MediaType -match 'Tunnel') { return 'vpn' }",
		"return 'other'",
		"}"
	].join("; "),
	"$out=@()",
	"foreach ($adapter in @(Get-NetAdapter -Physical -ErrorAction Stop)) {",
	"$out += [ordered]@{guid=([string]$adapter.InterfaceGuid).Trim([char[]]@(\"{\",\"}\")).ToLowerInvariant(); index=[int]$adapter.InterfaceIndex; kind=(Get-PfNetworkKind $adapter); status=[string]$adapter.Status; active=($adapter.Status -eq \"Up\")}",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
var ADAPTER_PROPERTY_SCRIPT = [
	POWERSHELL_PREFIX$1,
	"$guids=@(($env:PF_NET_GUIDS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($guid in $guids) {",
	"$adapter=Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@(\"{\",\"}\")).ToLowerInvariant() -eq [string]$guid } | Select-Object -First 1",
	"if ($null -eq $adapter) { $out += [ordered]@{guid=[string]$guid;exists=$false}; continue }",
	"$property=$null",
	"try { $property=@($adapter | Get-NetAdapterAdvancedProperty -RegistryKeyword $env:PF_ADAPTER_KEYWORD -ErrorAction Stop) | Select-Object -First 1 } catch { $property=$null }",
	"if ($null -eq $property) { $out += [ordered]@{guid=[string]$guid;exists=$false}; continue }",
	"$values=@($property.RegistryValue)",
	"$value=$null",
	"if ($values.Count -gt 0) { $value=[string]$values[0] }",
	"$out += [ordered]@{guid=[string]$guid;exists=$true;value=$value}",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
var TCP_INTERFACE_SCRIPT = [
	POWERSHELL_PREFIX$1,
	"$guids=@(($env:PF_NET_GUIDS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($guid in $guids) {",
	"$item=[ordered]@{guid=[string]$guid;exists=$true;nagleEnabled=$null}",
	"$key=\"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\{\"+[string]$guid+\"}\"",
	"if (-not (Test-Path -LiteralPath $key)) { $out += $item; continue }",
	"try {",
	"$registryKey=Get-Item -LiteralPath $key -ErrorAction Stop",
	"$names=@($registryKey.GetValueNames())",
	"$valid=$true",
	"$values=[ordered]@{}",
	"foreach ($name in @(\"TcpAckFrequency\",\"TCPNoDelay\",\"TcpDelAckTicks\")) {",
	"if ($names -contains $name) {",
	"$raw=$registryKey.GetValue($name,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"if ($raw -is [int] -or $raw -is [long] -or $raw -is [uint32] -or $raw -is [uint64]) { $values[$name]=[int64]$raw } else { $valid=$false }",
	"}",
	"}",
	"if ($valid) {",
	"$ack=$null; $nodelay=$null; $delack=$null",
	"if ($values.Contains(\"TcpAckFrequency\")) { $ack=[int64]$values[\"TcpAckFrequency\"]; $item[\"tcpAckFrequency\"]=[int]$ack }",
	"if ($values.Contains(\"TCPNoDelay\")) { $nodelay=[int64]$values[\"TCPNoDelay\"]; $item[\"tcpNoDelay\"]=[int]$nodelay }",
	"if ($values.Contains(\"TcpDelAckTicks\")) { $delack=[int64]$values[\"TcpDelAckTicks\"]; $item[\"tcpDelAckTicks\"]=[int]$delack }",
	"$item[\"nagleEnabled\"]=-not ($null -ne $ack -and $null -ne $nodelay -and $null -ne $delack -and $ack -eq 1 -and $nodelay -eq 1 -and $delack -eq 0)",
	"}",
	"} catch { $item[\"exists\"]=$false }",
	"$out += $item",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
var ADAPTER_POWER_SCRIPT = [
	POWERSHELL_PREFIX$1,
	"$guids=@(($env:PF_NET_GUIDS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($guid in $guids) {",
	"$item=[ordered]@{guid=[string]$guid;exists=$true;powerSavingEnabled=$null}",
	"$adapter=Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@(\"{\",\"}\")).ToLowerInvariant() -eq [string]$guid } | Select-Object -First 1",
	"if ($null -eq $adapter) { $item[\"exists\"]=$false; $out += $item; continue }",
	"try {",
	"$management=@($adapter | Get-NetAdapterPowerManagement -ErrorAction Stop) | Select-Object -First 1",
	"if ($null -ne $management) {",
	"$raw=[string](@($management.SelectiveSuspend) | Select-Object -First 1)",
	"if ($raw -eq 'Enabled') { $item['powerSavingEnabled']=$true }",
	"elseif ($raw -eq 'Disabled') { $item['powerSavingEnabled']=$false }",
	"}",
	"} catch { $item[\"powerSavingEnabled\"]=$null }",
	"$out += $item",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
var DNS_SCRIPT = [
	POWERSHELL_PREFIX$1,
	"$guids=@(($env:PF_NET_GUIDS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($guid in $guids) {",
	"$item=[ordered]@{guid=[string]$guid;exists=$true;automatic=$true;ipv4Servers=@();ipv6Servers=@()}",
	"$adapter=Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object { ([string]$_.InterfaceGuid).Trim([char[]]@(\"{\",\"}\")).ToLowerInvariant() -eq [string]$guid } | Select-Object -First 1",
	"if ($null -eq $adapter) { $item[\"exists\"]=$false; $out += $item; continue }",
	"$v4Key=\"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\{\"+[string]$guid+\"}\"",
	"$v6Key=\"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip6\\Parameters\\Interfaces\\{\"+[string]$guid+\"}\"",
	"$name4=$null; $name6=$null",
	"if (Test-Path -LiteralPath $v4Key) { $name4=(Get-ItemProperty -LiteralPath $v4Key -Name NameServer -ErrorAction SilentlyContinue).NameServer }",
	"if (Test-Path -LiteralPath $v6Key) { $name6=(Get-ItemProperty -LiteralPath $v6Key -Name NameServer -ErrorAction SilentlyContinue).NameServer }",
	"$automatic=([string]::IsNullOrWhiteSpace([string]$name4) -and [string]::IsNullOrWhiteSpace([string]$name6))",
	"$item[\"automatic\"]=$automatic",
	"if (-not $automatic) {",
	"$addresses=@(Get-DnsClientServerAddress -InterfaceIndex $adapter.InterfaceIndex -ErrorAction SilentlyContinue)",
	"$v4=@($addresses | Where-Object { $_.AddressFamily -eq 2 } | ForEach-Object { @($_.Servers) } | Where-Object { $_ -and $_ -ne \"0.0.0.0\" } | Select-Object -Unique)",
	"$v6=@($addresses | Where-Object { $_.AddressFamily -eq 23 } | ForEach-Object { @($_.Servers) } | Where-Object { $_ -and $_ -ne \"::\" } | Select-Object -Unique)",
	"$item[\"ipv4Servers\"]=@($v4)",
	"$item[\"ipv6Servers\"]=@($v6)",
	"}",
	"$out += $item",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 5"
].join("; ");
var AdapterPayloadSchema = zod.z.object({
	guid: zod.z.string().uuid(),
	index: zod.z.number().int().nonnegative(),
	kind: NetworkInterfaceKindSchema,
	status: zod.z.string().max(64),
	active: zod.z.boolean()
}).strict();
var PropertyPayloadSchema = zod.z.object({
	guid: zod.z.string().uuid(),
	exists: zod.z.boolean(),
	value: zod.z.string().max(512).nullable().optional()
}).strict();
var TcpPayloadSchema = zod.z.object({
	guid: zod.z.string().uuid(),
	exists: zod.z.boolean(),
	nagleEnabled: zod.z.boolean().nullable().optional(),
	tcpAckFrequency: zod.z.number().int().nonnegative().optional(),
	tcpNoDelay: zod.z.number().int().nonnegative().optional(),
	tcpDelAckTicks: zod.z.number().int().nonnegative().optional()
}).strict();
var PowerPayloadSchema = zod.z.object({
	guid: zod.z.string().uuid(),
	exists: zod.z.boolean(),
	powerSavingEnabled: zod.z.boolean().nullable().optional()
}).strict();
var DnsPayloadSchema = zod.z.object({
	guid: zod.z.string().uuid(),
	exists: zod.z.boolean(),
	automatic: zod.z.boolean(),
	ipv4Servers: zod.z.array(IpAddressSchema).max(8).prefault([]),
	ipv6Servers: zod.z.array(IpAddressSchema).max(8).prefault([])
}).strict();
function unsupported$2(reason) {
	return {
		kind: "unsupported",
		reason
	};
}
function safeJson$2(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
function jsonArray$1(value) {
	if (Array.isArray(value)) return value;
	if (value === null || value === void 0) return [];
	return [value];
}
var STATE_TTL_MS = 3e4;
function operationCacheKey$1(operation) {
	return JSON.stringify(operation);
}
function selectorKey(operation) {
	return operation.selector.mode === "interface-guid" ? `guid:${operation.selector.interfaceGuid.toLowerCase()}` : `active:${[...operation.selector.kinds].sort().join(",")}`;
}
var NetworkStateInspector = class {
	executor;
	cache = /* @__PURE__ */ new Map();
	prefetched = /* @__PURE__ */ new Map();
	allAdapters = null;
	constructor(options) {
		this.executor = options.executor;
	}
	clear() {
		this.cache.clear();
		this.prefetched.clear();
		this.allAdapters = null;
	}
	/**
	* Aquece todos os alvos de rede em poucos processos. As consultas usam o
	* mesmo script fixo da inspeção individual, apenas com a lista completa de
	* adaptadores e em paralelo.
	*/
	async prime(operations) {
		if (operations.length === 0) return;
		const all = await this.loadAllAdapters();
		if (all === null || all.length === 0 || all.length > 32) return;
		const guids = all.map((adapter) => adapter.guid);
		const keywords = [...new Set(operations.flatMap((operation) => operation.kind === "netAdapterProperty" ? [operation.registryKeyword] : []))];
		const [properties, tcpResult, powerResult, dnsResult] = await Promise.all([
			Promise.all(keywords.map(async (keyword) => ({
				keyword,
				payloads: await this.inspectPropertyPayloads(guids, keyword)
			}))),
			operations.some((operation) => operation.kind === "tcpInterfaceSetting") ? this.runPowerShell(TCP_INTERFACE_SCRIPT, "tweak.state.network.tcp", { PF_NET_GUIDS: JSON.stringify(guids) }) : Promise.resolve(null),
			operations.some((operation) => operation.kind === "netAdapterPowerManagement") ? this.runPowerShell(ADAPTER_POWER_SCRIPT, "tweak.state.network.adapter-power", { PF_NET_GUIDS: JSON.stringify(guids) }) : Promise.resolve(null),
			operations.some((operation) => operation.kind === "dnsServers") ? this.runPowerShell(DNS_SCRIPT, "tweak.state.network.dns", { PF_NET_GUIDS: JSON.stringify(guids) }) : Promise.resolve(null)
		]);
		const propertyMaps = /* @__PURE__ */ new Map();
		for (const { keyword, payloads } of properties) {
			if (!payloads) continue;
			propertyMaps.set(keyword, new Map(payloads.map((payload) => [payload.guid, payload])));
		}
		const tcpPayloads = tcpResult ? this.parsePayloads(TcpPayloadSchema, tcpResult, guids.length) : null;
		const powerPayloads = powerResult ? this.parsePayloads(PowerPayloadSchema, powerResult, guids.length) : null;
		const dnsPayloads = dnsResult ? this.parsePayloads(DnsPayloadSchema, dnsResult, guids.length) : null;
		const tcpMap = tcpPayloads ? new Map(tcpPayloads.map((payload) => [payload.guid, payload])) : null;
		const powerMap = powerPayloads ? new Map(powerPayloads.map((payload) => [payload.guid, payload])) : null;
		const dnsMap = dnsPayloads ? new Map(dnsPayloads.map((payload) => [payload.guid, payload])) : null;
		const expiresAt = Date.now() + STATE_TTL_MS;
		for (const operation of operations) {
			const selected = this.selectAdapters(all, operation.selector);
			this.cache.set(selectorKey(operation), {
				adapters: selected,
				expiresAt
			});
			let state = null;
			switch (operation.kind) {
				case "netAdapterProperty": {
					const map = propertyMaps.get(operation.registryKeyword);
					if (!map) break;
					const payloads = selected.flatMap((adapter) => {
						const payload = map.get(adapter.interfaceGuid);
						return payload ? [payload] : [];
					});
					if (payloads.length !== selected.length) break;
					state = {
						kind: "network-adapter-property",
						adapters: payloads.map((payload) => ({
							interfaceGuid: payload.guid,
							exists: payload.exists,
							...typeof payload.value === "string" ? { value: payload.value } : {}
						}))
					};
					break;
				}
				case "tcpInterfaceSetting": {
					if (!tcpMap) break;
					const payloads = selected.flatMap((adapter) => {
						const payload = tcpMap.get(adapter.interfaceGuid);
						return payload ? [payload] : [];
					});
					if (payloads.length !== selected.length) break;
					state = {
						kind: "tcp-interface",
						adapters: payloads.map((payload) => ({
							interfaceGuid: payload.guid,
							exists: payload.exists,
							...typeof payload.nagleEnabled === "boolean" ? { nagleEnabled: payload.nagleEnabled } : {},
							...typeof payload.tcpAckFrequency === "number" ? { tcpAckFrequency: payload.tcpAckFrequency } : {},
							...typeof payload.tcpNoDelay === "number" ? { tcpNoDelay: payload.tcpNoDelay } : {},
							...typeof payload.tcpDelAckTicks === "number" ? { tcpDelAckTicks: payload.tcpDelAckTicks } : {}
						}))
					};
					break;
				}
				case "netAdapterPowerManagement": {
					if (!powerMap) break;
					const payloads = selected.flatMap((adapter) => {
						const payload = powerMap.get(adapter.interfaceGuid);
						return payload ? [payload] : [];
					});
					if (payloads.length !== selected.length) break;
					state = {
						kind: "network-adapter-power",
						adapters: payloads.map((payload) => ({
							interfaceGuid: payload.guid,
							exists: payload.exists,
							...typeof payload.powerSavingEnabled === "boolean" ? { powerSavingEnabled: payload.powerSavingEnabled } : {}
						}))
					};
					break;
				}
				case "dnsServers": {
					if (!dnsMap) break;
					const payloads = selected.flatMap((adapter) => {
						const payload = dnsMap.get(adapter.interfaceGuid);
						return payload ? [payload] : [];
					});
					if (payloads.length !== selected.length) break;
					state = {
						kind: "dns-servers",
						adapters: payloads.map((payload) => ({
							interfaceGuid: payload.guid,
							exists: payload.exists,
							automatic: payload.automatic,
							ipv4Servers: [...payload.ipv4Servers],
							ipv6Servers: [...payload.ipv6Servers]
						}))
					};
					break;
				}
			}
			if (state) this.prefetched.set(operationCacheKey$1(operation), {
				state,
				expiresAt
			});
		}
	}
	async inspect(operation) {
		const cached = this.prefetched.get(operationCacheKey$1(operation));
		if (cached && cached.expiresAt > Date.now()) return cached.state;
		if (cached) this.prefetched.delete(operationCacheKey$1(operation));
		try {
			const adapters = await this.resolveAdapters(operation);
			if (adapters === null) return unsupported$2("inspection-failed");
			const guids = adapters.map((adapter) => adapter.interfaceGuid);
			if (guids.length > 32) return unsupported$2("invalid-output");
			switch (operation.kind) {
				case "netAdapterProperty": return await this.inspectAdapterProperty(operation, guids);
				case "tcpInterfaceSetting": return await this.inspectTcpInterface(guids);
				case "netAdapterPowerManagement": return await this.inspectAdapterPower(guids);
				case "dnsServers": return await this.inspectDns(guids);
				default: return operation;
			}
		} catch {
			return unsupported$2("inspection-failed");
		}
	}
	async loadAllAdapters() {
		if (this.allAdapters && this.allAdapters.expiresAt > Date.now()) return this.allAdapters.adapters;
		const result = await this.runPowerShell(ADAPTERS_SCRIPT, "tweak.state.network.adapters", {});
		if (!result) return null;
		const payloads = jsonArray$1(safeJson$2(result.stdout));
		const parsed = [];
		for (const payload of payloads) {
			const item = AdapterPayloadSchema.safeParse(payload);
			if (!item.success) return null;
			parsed.push(item.data);
		}
		this.allAdapters = {
			adapters: parsed,
			expiresAt: Date.now() + STATE_TTL_MS
		};
		return parsed;
	}
	selectAdapters(all, selector) {
		return (selector.mode === "interface-guid" ? all.filter((adapter) => adapter.guid === selector.interfaceGuid.toLowerCase()) : all.filter((adapter) => adapter.active && selector.kinds.includes(adapter.kind))).map((adapter) => ({
			interfaceGuid: adapter.guid,
			interfaceIndex: adapter.index
		}));
	}
	async inspectPropertyPayloads(guids, keyword) {
		const result = await this.runPowerShell(ADAPTER_PROPERTY_SCRIPT, "tweak.state.network.adapter-property", {
			PF_NET_GUIDS: JSON.stringify(guids),
			PF_ADAPTER_KEYWORD: keyword
		});
		if (!result) return null;
		return this.parsePayloads(PropertyPayloadSchema, result, guids.length);
	}
	async resolveAdapters(operation) {
		const key = selectorKey(operation);
		const cached = this.cache.get(key);
		if (cached && cached.expiresAt > Date.now()) return cached.adapters;
		const all = await this.loadAllAdapters();
		if (all === null) return null;
		const adapters = this.selectAdapters(all, operation.selector);
		this.cache.set(key, {
			adapters,
			expiresAt: Date.now() + STATE_TTL_MS
		});
		return adapters;
	}
	async inspectAdapterProperty(operation, guids) {
		const result = await this.runPowerShell(ADAPTER_PROPERTY_SCRIPT, "tweak.state.network.adapter-property", {
			PF_NET_GUIDS: JSON.stringify(guids),
			PF_ADAPTER_KEYWORD: operation.registryKeyword
		});
		if (!result) return unsupported$2("inspection-failed");
		const payloads = this.parsePayloads(PropertyPayloadSchema, result, guids.length);
		if (!payloads) return unsupported$2("invalid-output");
		return {
			kind: "network-adapter-property",
			adapters: payloads.map((payload) => ({
				interfaceGuid: payload.guid,
				exists: payload.exists,
				...typeof payload.value === "string" ? { value: payload.value } : {}
			}))
		};
	}
	async inspectTcpInterface(guids) {
		const result = await this.runPowerShell(TCP_INTERFACE_SCRIPT, "tweak.state.network.tcp", { PF_NET_GUIDS: JSON.stringify(guids) });
		if (!result) return unsupported$2("inspection-failed");
		const payloads = this.parsePayloads(TcpPayloadSchema, result, guids.length);
		if (!payloads) return unsupported$2("invalid-output");
		return {
			kind: "tcp-interface",
			adapters: payloads.map((payload) => ({
				interfaceGuid: payload.guid,
				exists: payload.exists,
				...typeof payload.nagleEnabled === "boolean" ? { nagleEnabled: payload.nagleEnabled } : {},
				...typeof payload.tcpAckFrequency === "number" ? { tcpAckFrequency: payload.tcpAckFrequency } : {},
				...typeof payload.tcpNoDelay === "number" ? { tcpNoDelay: payload.tcpNoDelay } : {},
				...typeof payload.tcpDelAckTicks === "number" ? { tcpDelAckTicks: payload.tcpDelAckTicks } : {}
			}))
		};
	}
	async inspectAdapterPower(guids) {
		const result = await this.runPowerShell(ADAPTER_POWER_SCRIPT, "tweak.state.network.adapter-power", { PF_NET_GUIDS: JSON.stringify(guids) });
		if (!result) return unsupported$2("inspection-failed");
		const payloads = this.parsePayloads(PowerPayloadSchema, result, guids.length);
		if (!payloads) return unsupported$2("invalid-output");
		return {
			kind: "network-adapter-power",
			adapters: payloads.map((payload) => ({
				interfaceGuid: payload.guid,
				exists: payload.exists,
				...typeof payload.powerSavingEnabled === "boolean" ? { powerSavingEnabled: payload.powerSavingEnabled } : {}
			}))
		};
	}
	async inspectDns(guids) {
		const result = await this.runPowerShell(DNS_SCRIPT, "tweak.state.network.dns", { PF_NET_GUIDS: JSON.stringify(guids) });
		if (!result) return unsupported$2("inspection-failed");
		const payloads = this.parsePayloads(DnsPayloadSchema, result, guids.length);
		if (!payloads) return unsupported$2("invalid-output");
		return {
			kind: "dns-servers",
			adapters: payloads.map((payload) => ({
				interfaceGuid: payload.guid,
				exists: payload.exists,
				automatic: payload.automatic,
				ipv4Servers: [...payload.ipv4Servers],
				ipv6Servers: [...payload.ipv6Servers]
			}))
		};
	}
	parsePayloads(schema, result, expectedLength) {
		const payloads = jsonArray$1(safeJson$2(result.stdout));
		if (payloads.length !== expectedLength) return null;
		const parsed = [];
		for (const payload of payloads) {
			const item = schema.safeParse(payload);
			if (!item.success) return null;
			parsed.push(item.data);
		}
		return parsed;
	}
	async runPowerShell(script, purpose, env) {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				script
			],
			purpose,
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env
		};
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0 || result.timedOut) return null;
			return result;
		} catch {
			return null;
		}
	}
};
// src/main/tweaks/startupInspector.ts
var STARTUP_SCRIPT = [
	[
		"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
		"$ProgressPreference='SilentlyContinue'",
		"$ErrorActionPreference='Stop'"
	].join("; "),
	"$identifier=$env:PF_STARTUP_ID",
	"$isUser=($env:PF_STARTUP_SCOPE -eq \"user\")",
	"$root=if ($isUser) { \"HKCU:\" } else { \"HKLM:\" }",
	"if ($env:PF_STARTUP_SOURCE -eq \"registry-run\") {",
	"$runPath=$root+\"\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\"",
	"$runKey=Get-Item -LiteralPath $runPath -ErrorAction SilentlyContinue",
	"$exists=($null -ne $runKey) -and (@($runKey.GetValueNames()) -contains $identifier)",
	"$approvalPath=$root+\"\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run\"",
	"} else {",
	"$base=if ($isUser) { $env:APPDATA } else { $env:ProgramData }",
	"$folder=Join-Path $base \"Microsoft\\Windows\\Start Menu\\Programs\\Startup\"",
	"$exists=Test-Path -LiteralPath (Join-Path $folder $identifier) -PathType Leaf",
	"$approvalPath=$root+\"\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\StartupFolder\"",
	"}",
	"$enabled=$true",
	"$approvalHex=$null",
	"$valid=$true",
	"$approvalKey=Get-Item -LiteralPath $approvalPath -ErrorAction SilentlyContinue",
	"if ($null -ne $approvalKey) {",
	"$names=@($approvalKey.GetValueNames())",
	"if ($names -contains $identifier) {",
	"try {",
	"$kind=$approvalKey.GetValueKind($identifier).ToString()",
	"if ($kind -eq 'Binary') {",
	"$bytes=$approvalKey.GetValue($identifier,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"if ($bytes.Length -gt 0) {",
	"$approvalHex=-join ($bytes | ForEach-Object { $_.ToString(\"X2\") })",
	"$enabled=(($bytes[0] -band 1) -eq 0)",
	"} else { $enabled=$null; $valid=$false }",
	"} else { $enabled=$null; $valid=$false }",
	"} catch { $enabled=$null; $valid=$false }",
	"}",
	"}",
	"if (-not $valid) { $approvalHex=$null }",
	"[ordered]@{exists=$exists;enabled=$enabled;approval=$approvalHex}|ConvertTo-Json -Compress"
].join("; ");
var StartupPayloadSchema = zod.z.object({
	exists: zod.z.boolean(),
	enabled: zod.z.boolean().nullable().optional(),
	approval: zod.z.string().max(256).regex(/^(?:[0-9A-Fa-f]{2})*$/).nullable().optional()
}).strict();
function unsupported$1(reason) {
	return {
		kind: "unsupported",
		reason
	};
}
function safeJson$1(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
var StartupStateInspector = class {
	executor;
	constructor(options) {
		this.executor = options.executor;
	}
	async inspect(operation) {
		try {
			const result = await this.runPowerShell(operation);
			if (!result) return unsupported$1("inspection-failed");
			const payload = StartupPayloadSchema.safeParse(safeJson$1(result.stdout));
			if (!payload.success) return unsupported$1("invalid-output");
			const approvalValue = typeof payload.data.approval === "string" && payload.data.approval.length > 0 ? payload.data.approval : void 0;
			return {
				kind: "startup-item",
				exists: payload.data.exists,
				...typeof payload.data.enabled === "boolean" ? { enabled: payload.data.enabled } : {},
				...approvalValue ? { approvalValue } : {}
			};
		} catch {
			return unsupported$1("inspection-failed");
		}
	}
	runPowerShell(operation) {
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				STARTUP_SCRIPT
			],
			purpose: "tweak.state.startup-item",
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env: {
				PF_STARTUP_SOURCE: operation.source,
				PF_STARTUP_SCOPE: operation.scope,
				PF_STARTUP_ID: operation.identifier
			}
		};
		return this.executor.run(request).then((result) => result.exitCode === 0 && !result.timedOut ? result : null, () => null);
	}
};
// src/main/tweaks/stateInspector.ts
var POWERSHELL_PREFIX = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$ErrorActionPreference='Stop'"
].join("; ");
var REGISTRY_VALUE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$path='Registry::'+$env:PF_REGISTRY_KEY",
	"$key=Get-Item -LiteralPath $path -ErrorAction SilentlyContinue",
	"if ($null -eq $key) { [ordered]@{keyExists=$false;valueExists=$false}|ConvertTo-Json -Compress; exit 0 }",
	"$name=$env:PF_REGISTRY_VALUE",
	"$out=[ordered]@{keyExists=$true;valueExists=$false}",
	"$names=@($key.GetValueNames())",
	"$out['valueExists']=$names -contains $name",
	"if ($out['valueExists']) {",
	"$kind=$key.GetValueKind($name).ToString()",
	"$raw=$key.GetValue($name,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"$out['kind']=$kind",
	"switch ($kind) { 'DWord' { $out['data']=[uint32]([int64]$raw -band 0xFFFFFFFF) } 'QWord' { $out['data']=[System.BitConverter]::ToUInt64([System.BitConverter]::GetBytes([int64]$raw),0).ToString() } 'Binary' { $out['data']=-join ($raw|ForEach-Object { $_.ToString('X2') }) } 'MultiString' { $out['data']=@($raw) } 'String' { $out['data']=[string]$raw } 'ExpandString' { $out['data']=[string]$raw } default { $out['unknownType']=$kind } }",
	"}",
	"$out|ConvertTo-Json -Compress"
].join("; ");
var REGISTRY_KEY_SCRIPT = [
	POWERSHELL_PREFIX,
	"$path='Registry::'+$env:PF_REGISTRY_KEY",
	"$key=Get-Item -LiteralPath $path -ErrorAction SilentlyContinue",
	"if ($null -eq $key) { [ordered]@{exists=$false;hasSubKeys=$false;valueCount=0}|ConvertTo-Json -Compress; exit 0 }",
	"$names=@($key.GetValueNames())",
	"$subs=@($key.GetSubKeyNames())",
	"$out=[ordered]@{exists=$true;hasSubKeys=($subs.Count -gt 0);valueCount=$names.Count}",
	"if ($names.Count -eq 1 -and $names[0] -eq '') {",
	"$kind=$key.GetValueKind('').ToString()",
	"$raw=$key.GetValue('',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"$out['defaultKind']=$kind",
	"switch ($kind) { 'DWord' { $out['defaultData']=[uint32]([int64]$raw -band 0xFFFFFFFF) } 'QWord' { $out['defaultData']=[System.BitConverter]::ToUInt64([System.BitConverter]::GetBytes([int64]$raw),0).ToString() } 'Binary' { $out['defaultData']=-join ($raw|ForEach-Object { $_.ToString('X2') }) } 'MultiString' { $out['defaultData']=@($raw) } 'String' { $out['defaultData']=[string]$raw } 'ExpandString' { $out['defaultData']=[string]$raw } default { $out['unknownType']=$kind } }",
	"} elseif ($names.Count -gt 0) { $out['unknownType']='multiple-values' }",
	"$out|ConvertTo-Json -Compress"
].join("; ");
var SERVICE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$key='HKLM:\\SYSTEM\\CurrentControlSet\\Services\\'+$env:PF_SERVICE_NAME",
	"if (-not (Test-Path -LiteralPath $key)) { [ordered]@{exists=$false}|ConvertTo-Json -Compress; exit 0 }",
	"$start=(Get-ItemProperty -LiteralPath $key -Name Start -ErrorAction SilentlyContinue).Start",
	"$delayed=(Get-ItemProperty -LiteralPath $key -Name DelayedAutostart -ErrorAction SilentlyContinue).DelayedAutostart",
	"[ordered]@{exists=$true;start=$start;delayed=$delayed}|ConvertTo-Json -Compress"
].join("; ");
var TASK_SCRIPT = [
	POWERSHELL_PREFIX,
	"$task=Get-ScheduledTask -TaskPath $env:PF_TASK_PATH -TaskName $env:PF_TASK_NAME -ErrorAction SilentlyContinue",
	"if ($null -eq $task) { [ordered]@{exists=$false}|ConvertTo-Json -Compress; exit 0 }",
	"[ordered]@{exists=$true;state=[string]$task.State}|ConvertTo-Json -Compress"
].join("; ");
var HIBERNATE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$key='HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Power'",
	"$enabled=(Get-ItemProperty -LiteralPath $key -Name HibernateEnabled -ErrorAction SilentlyContinue).HibernateEnabled",
	"if ($null -eq $enabled) { $enabled=(Get-ItemProperty -LiteralPath $key -Name HibernateEnabledDefault -ErrorAction SilentlyContinue).HibernateEnabledDefault }",
	"[ordered]@{enabled=$enabled}|ConvertTo-Json -Compress"
].join("; ");
var BULK_REGISTRY_VALUE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$targets=@(($env:PF_REGISTRY_TARGETS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($target in $targets) {",
	"$path='Registry::'+[string]$target.key",
	"$key=Get-Item -LiteralPath $path -ErrorAction SilentlyContinue",
	"if ($null -eq $key) { $out += [ordered]@{keyExists=$false;valueExists=$false}; continue }",
	"$name=[string]$target.value",
	"$names=@($key.GetValueNames())",
	"$item=[ordered]@{keyExists=$true;valueExists=($names -contains $name)}",
	"if ($item['valueExists']) {",
	"$kind=$key.GetValueKind($name).ToString()",
	"$raw=$key.GetValue($name,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
	"$item['kind']=$kind",
	"switch ($kind) { 'DWord' { $item['data']=[uint32]([int64]$raw -band 0xFFFFFFFF) } 'QWord' { $item['data']=[System.BitConverter]::ToUInt64([System.BitConverter]::GetBytes([int64]$raw),0).ToString() } 'Binary' { $item['data']=-join ($raw|ForEach-Object { $_.ToString('X2') }) } 'MultiString' { $item['data']=@($raw) } 'String' { $item['data']=[string]$raw } 'ExpandString' { $item['data']=[string]$raw } default { $item['unknownType']=$kind } }",
	"}",
	"$out += $item",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 6"
].join("; ");
var BULK_SERVICE_SCRIPT = [
	POWERSHELL_PREFIX,
	"$names=@(($env:PF_SERVICE_NAMES|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($name in $names) {",
	"$key='HKLM:\\SYSTEM\\CurrentControlSet\\Services\\'+[string]$name",
	"if (-not (Test-Path -LiteralPath $key)) { $out += [ordered]@{exists=$false}; continue }",
	"$start=(Get-ItemProperty -LiteralPath $key -Name Start -ErrorAction SilentlyContinue).Start",
	"$delayed=(Get-ItemProperty -LiteralPath $key -Name DelayedAutostart -ErrorAction SilentlyContinue).DelayedAutostart",
	"$out += [ordered]@{exists=$true;start=$start;delayed=$delayed}",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
var BULK_TASK_SCRIPT = [
	POWERSHELL_PREFIX,
	"$targets=@(($env:PF_TASK_TARGETS|ConvertFrom-Json))",
	"$out=@()",
	"foreach ($target in $targets) {",
	"$task=Get-ScheduledTask -TaskPath ([string]$target.path) -TaskName ([string]$target.name) -ErrorAction SilentlyContinue",
	"if ($null -eq $task) { $out += [ordered]@{exists=$false}; continue }",
	"$out += [ordered]@{exists=$true;state=[string]$task.State}",
	"}",
	"$out|ConvertTo-Json -Compress -Depth 4"
].join("; ");
function unsupported(reason) {
	return {
		kind: "unsupported",
		reason
	};
}
function isNetworkOperation(operation) {
	switch (operation.kind) {
		case "netAdapterProperty":
		case "tcpInterfaceSetting":
		case "netAdapterPowerManagement":
		case "dnsServers": return true;
		default: return false;
	}
}
function mapRegistryValue(kind, data) {
	if (typeof kind !== "string") return null;
	let candidate;
	switch (kind) {
		case "String":
			candidate = {
				type: "REG_SZ",
				data
			};
			break;
		case "ExpandString":
			candidate = {
				type: "REG_EXPAND_SZ",
				data
			};
			break;
		case "DWord":
			candidate = {
				type: "REG_DWORD",
				data
			};
			break;
		case "QWord":
			candidate = {
				type: "REG_QWORD",
				data
			};
			break;
		case "Binary":
			candidate = {
				type: "REG_BINARY",
				data
			};
			break;
		case "MultiString":
			candidate = {
				type: "REG_MULTI_SZ",
				data
			};
			break;
		default: return null;
	}
	const parsed = RegistryValueSchema.safeParse(candidate);
	return parsed.success ? parsed.data : null;
}
function safeJson(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {
		return null;
	}
}
function splitTaskPath(taskPath) {
	const lastSeparator = taskPath.lastIndexOf("\\");
	return {
		folder: taskPath.slice(0, lastSeparator + 1),
		name: taskPath.slice(lastSeparator + 1)
	};
}
function parseHexValues(stdout) {
	const values = [];
	for (const match of stdout.matchAll(/0x([0-9a-fA-F]{1,8})\b/g)) {
		const value = Number.parseInt(match[1] ?? "", 16);
		if (Number.isSafeInteger(value) && value >= 0 && value <= 4294967295) values.push(value);
	}
	return values;
}
var STATE_CACHE_TTL_MS = 3e4;
var TARGET_CHUNK_BYTES = 3800;
function operationCacheKey(operation) {
	return JSON.stringify(operation);
}
function jsonArray(value) {
	if (Array.isArray(value)) return value;
	if (value === null || value === void 0) return [];
	return [value];
}
function chunkByJsonSize(items, serialize, maxBytes = TARGET_CHUNK_BYTES) {
	const chunks = [];
	let current = [];
	let currentBytes = 2;
	for (const item of items) {
		const itemBytes = Buffer.byteLength(serialize(item), "utf8") + 1;
		if (current.length > 0 && currentBytes + itemBytes > maxBytes) {
			chunks.push(current);
			current = [];
			currentBytes = 2;
		}
		current.push(item);
		currentBytes += itemBytes;
	}
	if (current.length > 0) chunks.push(current);
	return chunks;
}
async function runLimited(tasks, limit) {
	let next = 0;
	async function worker() {
		while (next < tasks.length) {
			const index = next;
			next += 1;
			try {
				await tasks[index]?.();
			} catch {}
		}
	}
	await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, () => worker()));
}
function registryValueStateFromPayload(payload) {
	if (!payload || typeof payload.keyExists !== "boolean" || typeof payload.valueExists !== "boolean") return null;
	if (!payload.valueExists) return {
		kind: "registry-value",
		keyExists: payload.keyExists,
		valueExists: false
	};
	if (typeof payload.unknownType === "string") return {
		kind: "registry-value",
		keyExists: true,
		valueExists: true,
		unknownValueType: payload.unknownType.slice(0, 40)
	};
	const value = mapRegistryValue(payload.kind, payload.data);
	if (!value) return null;
	return {
		kind: "registry-value",
		keyExists: true,
		valueExists: true,
		value
	};
}
function serviceStateFromPayload(payload) {
	if (!payload || typeof payload.exists !== "boolean") return null;
	if (!payload.exists) return {
		kind: "service",
		exists: false
	};
	const start = typeof payload.start === "number" ? payload.start : null;
	const delayed = payload.delayed === 1;
	const startType = start === 2 ? delayed ? "delayed-auto" : "auto" : start === 3 ? "demand" : start === 4 ? "disabled" : void 0;
	return {
		kind: "service",
		exists: true,
		...startType ? { startType } : {},
		...start !== null && start >= 0 && start <= 10 ? { rawStart: start } : {}
	};
}
function taskStateFromPayload(payload) {
	if (!payload || typeof payload.exists !== "boolean") return null;
	if (!payload.exists) return {
		kind: "scheduled-task",
		exists: false
	};
	const rawState = typeof payload.state === "string" ? payload.state.toLowerCase() : "";
	return {
		kind: "scheduled-task",
		exists: true,
		state: rawState === "disabled" ? "disabled" : rawState === "ready" || rawState === "running" || rawState === "queued" ? "enabled" : "unknown"
	};
}
var WindowsStateInspector = class {
	executor;
	cache = /* @__PURE__ */ new Map();
	network;
	startup;
	constructor(options) {
		this.executor = options.executor;
		this.network = new NetworkStateInspector({ executor: options.executor });
		this.startup = new StartupStateInspector({ executor: options.executor });
	}
	clear() {
		this.cache.clear();
		this.network.clear();
	}
	/**
	* Consulta vários alvos em poucos processos. É best-effort: o que não puder
	* ser aquecido cai na inspeção individual normal.
	*/
	async prime(operations) {
		const pending = /* @__PURE__ */ new Map();
		const now = Date.now();
		for (const operation of operations) {
			const key = operationCacheKey(operation);
			const cached = this.cache.get(key);
			if (cached && cached.expiresAt > now) continue;
			pending.set(key, operation);
		}
		if (pending.size === 0) return;
		const registryValues = [];
		const services = [];
		const tasks = [];
		const networkOperations = [];
		for (const operation of pending.values()) if (operation.kind === "registrySet" || operation.kind === "registryDelete") registryValues.push(operation);
		else if (operation.kind === "serviceStartType") services.push(operation);
		else if (operation.kind === "scheduledTaskState") tasks.push(operation);
		else if (isNetworkOperation(operation)) networkOperations.push(operation);
		await Promise.allSettled([
			this.primeRegistryValues(registryValues),
			this.primeServices(services),
			this.primeTasks(tasks),
			this.network.prime(networkOperations)
		]);
		await runLimited([...pending.values()].filter((operation) => {
			const cached = this.cache.get(operationCacheKey(operation));
			return !cached || cached.expiresAt <= Date.now();
		}).map((operation) => async () => {
			const state = await this.inspectUncached(operation);
			this.cacheState(operation, state);
		}), 4);
	}
	async inspect(operation) {
		const key = operationCacheKey(operation);
		const cached = this.cache.get(key);
		if (cached && cached.expiresAt > Date.now()) return cached.state;
		if (cached) this.cache.delete(key);
		return this.inspectUncached(operation);
	}
	async inspectUncached(operation) {
		if (!isOperationSupported(operation)) return unsupported("operation-unsupported");
		try {
			switch (operation.kind) {
				case "registrySet":
				case "registryDelete": return await this.inspectRegistryValue(operation);
				case "registryDeleteKey": return await this.inspectRegistryKey(operation);
				case "serviceStartType": return await this.inspectService(operation);
				case "scheduledTaskState": return await this.inspectTask(operation);
				case "powercfgSetting": return await this.inspectPowercfgSetting(operation);
				case "powercfgScheme": return await this.inspectPowerScheme();
				case "powercfgHibernate": return await this.inspectHibernate();
				case "netAdapterProperty":
				case "tcpInterfaceSetting":
				case "netAdapterPowerManagement":
				case "dnsServers": return await this.network.inspect(operation);
				case "startupItemState": return await this.startup.inspect(operation);
				case "appxRemove":
				case "fileCleanup": return unsupported("operation-unsupported");
				default: return unsupported("operation-unsupported");
			}
		} catch {
			return unsupported("inspection-failed");
		}
	}
	cacheState(operation, state) {
		this.cache.set(operationCacheKey(operation), {
			state,
			expiresAt: Date.now() + STATE_CACHE_TTL_MS
		});
	}
	async primeRegistryValues(operations) {
		const items = operations.flatMap((operation) => operation.kind === "registrySet" || operation.kind === "registryDelete" ? [{
			operation,
			target: {
				key: `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`,
				value: operation.valueName
			}
		}] : []);
		for (const chunk of chunkByJsonSize(items, (item) => JSON.stringify(item.target))) {
			const result = await this.runPowerShell(BULK_REGISTRY_VALUE_SCRIPT, "tweak.state.registry-values", { PF_REGISTRY_TARGETS: JSON.stringify(chunk.map((item) => item.target)) });
			if (!result) continue;
			const payloads = jsonArray(safeJson(result.stdout));
			if (payloads.length !== chunk.length) continue;
			for (const [index, item] of chunk.entries()) {
				const state = registryValueStateFromPayload(payloads[index]);
				if (state) this.cacheState(item.operation, state);
			}
		}
	}
	async primeServices(operations) {
		const items = operations.flatMap((operation) => operation.kind === "serviceStartType" ? [{
			operation,
			target: operation.serviceName
		}] : []);
		for (const chunk of chunkByJsonSize(items, (item) => JSON.stringify(item.target))) {
			const result = await this.runPowerShell(BULK_SERVICE_SCRIPT, "tweak.state.services", { PF_SERVICE_NAMES: JSON.stringify(chunk.map((item) => item.target)) });
			if (!result) continue;
			const payloads = jsonArray(safeJson(result.stdout));
			if (payloads.length !== chunk.length) continue;
			for (const [index, item] of chunk.entries()) {
				const state = serviceStateFromPayload(payloads[index]);
				if (state) this.cacheState(item.operation, state);
			}
		}
	}
	async primeTasks(operations) {
		const items = operations.flatMap((operation) => {
			if (operation.kind !== "scheduledTaskState") return [];
			const { folder, name } = splitTaskPath(operation.taskPath);
			return [{
				operation,
				target: {
					path: folder,
					name
				}
			}];
		});
		for (const chunk of chunkByJsonSize(items, (item) => JSON.stringify(item.target))) {
			const result = await this.runPowerShell(BULK_TASK_SCRIPT, "tweak.state.tasks", { PF_TASK_TARGETS: JSON.stringify(chunk.map((item) => item.target)) });
			if (!result) continue;
			const payloads = jsonArray(safeJson(result.stdout));
			if (payloads.length !== chunk.length) continue;
			for (const [index, item] of chunk.entries()) {
				const state = taskStateFromPayload(payloads[index]);
				if (state) this.cacheState(item.operation, state);
			}
		}
	}
	async runPowerShell(script, purpose, env) {
		return this.runSafely({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				script
			],
			purpose,
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env
		});
	}
	async runSafely(request) {
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0 || result.timedOut) return null;
			return result;
		} catch {
			return null;
		}
	}
	async inspectRegistryValue(operation) {
		const result = await this.runPowerShell(REGISTRY_VALUE_SCRIPT, "tweak.state.registry-value", {
			PF_REGISTRY_KEY: `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}`,
			PF_REGISTRY_VALUE: operation.valueName
		});
		if (!result) return unsupported("inspection-failed");
		return registryValueStateFromPayload(safeJson(result.stdout)) ?? unsupported("invalid-output");
	}
	async inspectRegistryKey(operation) {
		const result = await this.runPowerShell(REGISTRY_KEY_SCRIPT, "tweak.state.registry-key", { PF_REGISTRY_KEY: `${FULL_REGISTRY_HIVES[operation.hive]}\\${operation.key}` });
		if (!result) return unsupported("inspection-failed");
		const payload = safeJson(result.stdout);
		if (!payload || typeof payload.exists !== "boolean" || typeof payload.hasSubKeys !== "boolean" || typeof payload.valueCount !== "number" || !Number.isInteger(payload.valueCount) || payload.valueCount < 0) return unsupported("invalid-output");
		if (!payload.exists) return {
			kind: "registry-key",
			exists: false,
			hasSubKeys: false,
			valueCount: 0
		};
		if (typeof payload.unknownType === "string") return {
			kind: "registry-key",
			exists: true,
			hasSubKeys: payload.hasSubKeys,
			valueCount: payload.valueCount,
			unknownValueType: payload.unknownType.slice(0, 40)
		};
		const defaultValue = payload.valueCount === 1 ? mapRegistryValue(payload.defaultKind, payload.defaultData) : null;
		return {
			kind: "registry-key",
			exists: true,
			hasSubKeys: payload.hasSubKeys,
			valueCount: payload.valueCount,
			...defaultValue ? { defaultValue } : {}
		};
	}
	async inspectService(operation) {
		const result = await this.runPowerShell(SERVICE_SCRIPT, "tweak.state.service", { PF_SERVICE_NAME: operation.serviceName });
		if (!result) return unsupported("inspection-failed");
		return serviceStateFromPayload(safeJson(result.stdout)) ?? unsupported("invalid-output");
	}
	async inspectTask(operation) {
		const { folder, name } = splitTaskPath(operation.taskPath);
		const result = await this.runPowerShell(TASK_SCRIPT, "tweak.state.scheduled-task", {
			PF_TASK_PATH: folder,
			PF_TASK_NAME: name
		});
		if (!result) return unsupported("inspection-failed");
		return taskStateFromPayload(safeJson(result.stdout)) ?? unsupported("invalid-output");
	}
	async inspectPowercfgSetting(operation) {
		const result = await this.runSafely({
			executable: "powercfg.exe",
			args: [
				"/query",
				"SCHEME_CURRENT",
				operation.subgroupGuid,
				operation.settingGuid
			],
			purpose: "tweak.state.powercfg-setting",
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env: {}
		});
		if (!result) return unsupported("inspection-failed");
		const values = parseHexValues(result.stdout);
		const valueAc = values.at(-2);
		const valueDc = values.at(-1);
		if (valueAc === void 0 || valueDc === void 0) return unsupported("invalid-output");
		return {
			kind: "powercfg-setting",
			exists: true,
			valueAc,
			valueDc
		};
	}
	async inspectPowerScheme() {
		const result = await this.runSafely({
			executable: "powercfg.exe",
			args: ["/getactivescheme"],
			purpose: "tweak.state.powercfg-scheme",
			requiresElevation: false,
			timeoutMs: 2e4,
			sensitiveOutput: true,
			env: {}
		});
		if (!result) return unsupported("inspection-failed");
		const guid = result.stdout.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0];
		if (!guid) return unsupported("invalid-output");
		return {
			kind: "powercfg-scheme",
			schemeGuid: guid.toLowerCase()
		};
	}
	async inspectHibernate() {
		const result = await this.runPowerShell(HIBERNATE_SCRIPT, "tweak.state.hibernate", {});
		if (!result) return unsupported("inspection-failed");
		const payload = safeJson(result.stdout);
		if (!payload || typeof payload !== "object") return unsupported("invalid-output");
		if (payload.enabled === 0 || payload.enabled === 1) return {
			kind: "hibernate",
			enabled: payload.enabled === 1
		};
		return { kind: "hibernate" };
	}
};
// src/main/tweaks/tweakEngine.ts
var NOOP_LOGGER = {
	info: () => void 0,
	warn: () => void 0
};
function invalidRequest(messageKey, params = {}) {
	return new AppErrorException(createAppError({
		code: "VALIDATION",
		messageKey,
		params,
		retryable: false
	}));
}
function notFound(tweakId) {
	return new AppErrorException(createAppError({
		code: "NOT_FOUND",
		messageKey: "errors.tweak.notFound",
		params: { tweakId },
		retryable: false
	}));
}
function unsupportedError(issue) {
	return createAppError({
		code: "UNSUPPORTED",
		messageKey: issue.messageKey,
		params: issue.params,
		retryable: false
	});
}
function snapshotError(messageKey) {
	return createAppError({
		code: "SNAPSHOT_FAILED",
		messageKey,
		retryable: true
	});
}
function notRestorableIssue(operation) {
	return {
		code: "not-restorable",
		messageKey: "tweaks.compatibility.notRestorable",
		params: { kind: operation.kind }
	};
}
function killSwitchIssue(tweakId) {
	return {
		code: "kill-switch",
		messageKey: "tweaks.compatibility.killSwitch",
		params: { tweakId }
	};
}
function issueForState(operation, state) {
	if (!isOperationSupported(operation) || state.kind === "unsupported") return {
		code: "unsupported-operation",
		messageKey: state.kind === "unsupported" && state.reason === "operation-unsupported" ? "tweaks.compatibility.operationUnsupported" : "tweaks.compatibility.stateUnknown",
		params: { kind: operation.kind }
	};
	if (!isUsableState(operation, state)) return {
		code: "state-unknown",
		messageKey: "tweaks.compatibility.stateUnknown",
		params: { kind: operation.kind }
	};
	return null;
}
function checkDetailForState(operation, operationIndex, state) {
	const expected = desiredDisplay(operation);
	if (!isOperationSupported(operation) || state.kind === "unsupported") return {
		operationIndex,
		operationKind: operation.kind,
		status: state.kind === "unsupported" && state.reason === "operation-unsupported" ? "not-applicable" : "unknown",
		expected,
		messageKey: state.kind === "unsupported" && state.reason === "operation-unsupported" ? "tweaks.check.operationUnsupported" : state.kind === "unsupported" && state.reason === "invalid-output" ? "tweaks.check.invalidState" : "tweaks.check.inspectionFailed"
	};
	if (!isUsableState(operation, state)) return {
		operationIndex,
		operationKind: operation.kind,
		status: "unknown",
		expected,
		messageKey: state.kind === "registry-value" || state.kind === "registry-key" ? "tweaks.check.valueTypeUnsupported" : "tweaks.check.inspectionFailed"
	};
	const current = currentDisplay(state);
	return {
		operationIndex,
		operationKind: operation.kind,
		status: operationMatchesState(operation, state) ? "matches" : "differs",
		...current ? { current } : {},
		expected
	};
}
function aggregateCheckStatus(details) {
	const matches = details.filter((detail) => detail.status === "matches").length;
	const differs = details.filter((detail) => detail.status === "differs").length;
	if (details.filter((detail) => detail.status === "unknown" || detail.status === "not-applicable").length > 0) return matches > 0 ? "partial" : "unknown";
	if (matches === details.length) return "applied";
	if (differs > 0) return matches > 0 ? "partial" : "not-applied";
	return "unknown";
}
function step(tweakId, status, options = {}) {
	return {
		tweakId,
		status,
		...options.messageKey ? { messageKey: options.messageKey } : {},
		...options.error ? { error: options.error } : {},
		...options.durationMs !== void 0 ? { durationMs: Math.max(0, options.durationMs) } : {}
	};
}
function uniqueIds(ids) {
	return [...new Set(ids)];
}
var DefaultTweakEngine = class {
	definitions;
	definitionById;
	/** Definições já vistas, inclusive retiradas do catálogo, para reverter snapshots. */
	knownDefinitionById;
	killSwitchByTweak;
	inspector;
	executor;
	snapshots;
	history;
	compatibility;
	restorePoints;
	recoveryExporter;
	appVersion;
	clock;
	ids;
	logger;
	mutationChain = Promise.resolve();
	constructor(options) {
		this.definitions = Object.freeze([...options.definitions]);
		this.definitionById = new Map(this.definitions.map((definition) => [definition.id, definition]));
		this.knownDefinitionById = new Map(this.definitionById);
		this.killSwitchByTweak = this.buildKillSwitchMap(options.killedTweaks ?? []);
		this.inspector = options.inspector;
		this.executor = options.executor;
		this.snapshots = options.snapshots;
		this.history = options.history;
		this.compatibility = options.compatibility;
		this.restorePoints = options.restorePoints;
		this.recoveryExporter = options.recoveryExporter;
		this.appVersion = options.appVersion;
		this.clock = options.clock;
		this.ids = options.ids;
		this.logger = options.logger ?? NOOP_LOGGER;
	}
	/**
	* Troca o catálogo ativo. Definições retiradas continuam no mapa interno
	* apenas para permitir reverter snapshots existentes; não entram em list(),
	* planos ou aplicação.
	*/
	setCatalog(definitions, killedTweaks) {
		const nextDefinitions = Object.freeze([...definitions]);
		const nextDefinitionById = new Map(nextDefinitions.map((definition) => [definition.id, definition]));
		const nextKnown = new Map(this.knownDefinitionById);
		for (const definition of nextDefinitions) nextKnown.set(definition.id, definition);
		this.definitions = nextDefinitions;
		this.definitionById = nextDefinitionById;
		this.knownDefinitionById = nextKnown;
		this.killSwitchByTweak = this.buildKillSwitchMap(killedTweaks);
		this.logger.info("tweak.catalog_replaced", {
			definitions: nextDefinitions.length,
			killedTweaks: killedTweaks.length
		});
	}
	buildKillSwitchMap(killedTweaks) {
		return new Map(killedTweaks.map((entry) => [entry.tweakId, {
			reason: entry.reason,
			killedAt: entry.killedAt,
			...entry.replacementTweakId ? { replacementTweakId: entry.replacementTweakId } : {}
		}]));
	}
	async list() {
		await this.primeOperations(this.definitions.flatMap((definition) => definition.operations));
		const active = await this.snapshots.listAllActive();
		const latestByTweak = this.latestSnapshotByTweak(active);
		const views = [];
		for (const definition of this.definitions) {
			const check = await this.checkDefinition(definition);
			views.push(this.buildView(definition, check, latestByTweak.get(definition.id)));
		}
		return views;
	}
	async get(tweakId) {
		const definition = this.definitionById.get(tweakId);
		if (!definition) return null;
		await this.primeOperations(definition.operations);
		const check = await this.checkDefinition(definition);
		const latest = (await this.snapshots.listActive(tweakId))[0];
		return this.buildView(definition, check, latest);
	}
	async check(tweakId) {
		const definition = this.definitionById.get(tweakId);
		if (!definition) throw notFound(tweakId);
		await this.primeOperations(definition.operations);
		return this.checkDefinition(definition);
	}
	async checkAll() {
		await this.primeOperations(this.definitions.flatMap((definition) => definition.operations));
		const results = [];
		for (const definition of this.definitions) results.push(await this.checkDefinition(definition));
		return results;
	}
	async preview(tweakIds, rawOptions) {
		const definitions = this.resolveDefinitions(tweakIds);
		const options = TweakApplyOptionsSchema.parse(rawOptions ?? {});
		await this.primeOperations(definitions.flatMap((definition) => definition.operations));
		const changes = [];
		const unsupported = [];
		let requiresRestart = false;
		let requiresElevation = false;
		const irreversibleTweakIds = [];
		for (const definition of definitions) {
			const plan = await this.planTweak(definition);
			if (plan.issues.length > 0) {
				unsupported.push({
					tweakId: definition.id,
					issues: [...plan.issues]
				});
				continue;
			}
			if (plan.changes.length > 0 && definition.requiresRestart) requiresRestart = true;
			if (plan.changes.length > 0 && definition.irreversible) irreversibleTweakIds.push(definition.id);
			for (const change of plan.changes) {
				requiresElevation ||= change.requiresElevation;
				changes.push({
					tweakId: definition.id,
					operationIndex: change.operationIndex,
					operationKind: change.operation.kind,
					targetLabel: targetLabel(change.operation),
					before: change.before,
					after: change.after,
					requiresElevation: change.requiresElevation,
					reversible: true
				});
			}
		}
		const restorePointPlan = options.createRestorePoint === false ? "disabled-by-user" : await this.restorePoints.getPlan();
		return TweakPreviewSchema.parse({
			createdAt: this.nowIso(),
			changes,
			unsupported,
			requiresRestart,
			requiresElevation,
			irreversibleTweakIds,
			restorePointPlan
		});
	}
	async apply(tweakIds, rawOptions) {
		const definitions = this.resolveDefinitions(tweakIds);
		const options = TweakApplyOptionsSchema.parse(rawOptions ?? {});
		return this.withMutation(() => this.applyInternal(definitions, options));
	}
	async revert(tweakIds, options) {
		const definitions = this.resolveDefinitions(tweakIds, true);
		const dryRun = options?.dryRun === true;
		return this.withMutation(() => this.revertInternal(definitions, dryRun));
	}
	async detectDrift() {
		const active = await this.snapshots.listAllActive();
		await this.primeOperations(active.flatMap((snapshot) => snapshot.entries.map((entry) => entry.operation)));
		const byTweak = /* @__PURE__ */ new Map();
		for (const snapshot of active) {
			const list = byTweak.get(snapshot.tweakId) ?? [];
			list.push(snapshot);
			byTweak.set(snapshot.tweakId, list);
		}
		const reports = [];
		for (const [tweakId, tweakSnapshots] of byTweak) {
			const details = [];
			for (const snapshot of tweakSnapshots) for (const entry of snapshot.entries) {
				const state = await this.inspectSafely(entry.operation);
				details.push(checkDetailForState(entry.operation, entry.operationIndex, state));
			}
			const actualStatus = aggregateCheckStatus(details);
			if (actualStatus === "applied") continue;
			const changedOperationIndexes = [...new Set(details.filter((detail) => detail.status !== "matches").map((detail) => detail.operationIndex))].sort((a, b) => a - b);
			reports.push({
				tweakId,
				expectedStatus: "applied",
				actualStatus,
				changedOperationIndexes,
				detectedAt: this.nowIso()
			});
		}
		return reports;
	}
	async exportRecovery() {
		return this.withMutation(async () => this.recoveryExporter.export(await this.snapshots.listAllActive()));
	}
	async getHistory(limit = 50) {
		if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw invalidRequest("errors.history.invalidLimit");
		return this.history.list(limit);
	}
	async undoBatch(batchId) {
		return this.withMutation(() => this.undoBatchInternal(batchId));
	}
	async undoAll() {
		return this.withMutation(() => this.undoAllInternal());
	}
	async checkDefinition(definition) {
		const hardwareCompatibility = await this.compatibility.evaluate(definition);
		const issues = [...hardwareCompatibility.issues];
		if (this.killSwitchByTweak.has(definition.id)) issues.push(killSwitchIssue(definition.id));
		const details = [];
		for (const [operationIndex, operation] of definition.operations.entries()) {
			const security = validateOperationSecurity(operation);
			if (!security.allowed) {
				issues.push({
					code: "security-blocked",
					messageKey: security.messageKey,
					params: { kind: operation.kind }
				});
				details.push({
					operationIndex,
					operationKind: operation.kind,
					status: "not-applicable",
					expected: desiredDisplay(operation),
					messageKey: security.messageKey
				});
				continue;
			}
			if (!planOperation(operation).ok) {
				issues.push({
					code: "unsupported-operation",
					messageKey: "tweaks.compatibility.operationUnsupported",
					params: { kind: operation.kind }
				});
				details.push({
					operationIndex,
					operationKind: operation.kind,
					status: "not-applicable",
					expected: desiredDisplay(operation),
					messageKey: "tweaks.check.operationUnsupported"
				});
				continue;
			}
			const state = await this.inspectSafely(operation);
			const stateIssue = issueForState(operation, state);
			details.push(checkDetailForState(operation, operationIndex, state));
			if (stateIssue) {
				issues.push(stateIssue);
				continue;
			}
			if (!operationMatchesState(operation, state)) {
				const restoreOperations = deriveRestoreOperations(operation, state);
				if (!isPreviousStateRestorable(operation, state) || restoreOperations.length === 0 || !restoreOperations.every((restoreOperation) => planOperation(restoreOperation).ok)) issues.push(notRestorableIssue(operation));
			}
		}
		const compatibility = {
			supported: hardwareCompatibility.supported && issues.length === 0,
			issues
		};
		const status = compatibility.supported ? aggregateCheckStatus(details) : "not-supported";
		return TweakCheckResultSchema.parse({
			tweakId: definition.id,
			status,
			compatibility,
			details,
			checkedAt: this.nowIso()
		});
	}
	buildView(definition, check, latestSnapshot) {
		const killSwitch = this.killSwitchByTweak.get(definition.id);
		return TweakViewSchema.parse({
			definition,
			status: check.status,
			compatibility: check.compatibility,
			...latestSnapshot ? { appliedAt: latestSnapshot.createdAt } : {},
			lastCheckedAt: check.checkedAt,
			drift: latestSnapshot !== void 0 && check.status !== "applied",
			...killSwitch ? { killSwitch } : {}
		});
	}
	latestSnapshotByTweak(snapshots) {
		const map = /* @__PURE__ */ new Map();
		for (const snapshot of snapshots) if (!map.has(snapshot.tweakId)) map.set(snapshot.tweakId, snapshot);
		return map;
	}
	async primeOperations(operations) {
		if (!this.inspector.prime || operations.length === 0) return;
		try {
			await this.inspector.prime(operations);
		} catch {}
	}
	clearInspectorCache() {
		this.inspector.clear?.();
	}
	async inspectSafely(operation) {
		try {
			return await this.inspector.inspect(operation);
		} catch {
			return {
				kind: "unsupported",
				reason: "inspection-failed"
			};
		}
	}
	resolveDefinitions(tweakIds, includeRetired = false) {
		if (tweakIds.length === 0) throw invalidRequest("errors.tweak.emptySelection");
		const seen = /* @__PURE__ */ new Set();
		const definitions = [];
		const source = includeRetired ? this.knownDefinitionById : this.definitionById;
		for (const tweakId of tweakIds) {
			if (seen.has(tweakId)) throw invalidRequest("errors.tweak.duplicateSelection", { tweakId });
			seen.add(tweakId);
			const definition = source.get(tweakId);
			if (!definition) throw notFound(tweakId);
			definitions.push(definition);
		}
		return definitions;
	}
	async planTweak(definition) {
		const compatibility = await this.compatibility.evaluate(definition);
		const issues = [...compatibility.issues];
		if (this.killSwitchByTweak.has(definition.id)) {
			issues.push(killSwitchIssue(definition.id));
			return {
				definition,
				compatibility: {
					supported: false,
					issues: [...issues]
				},
				changes: [],
				issues
			};
		}
		const changes = [];
		for (const [operationIndex, operation] of definition.operations.entries()) {
			const security = validateOperationSecurity(operation);
			if (!security.allowed) {
				issues.push({
					code: "security-blocked",
					messageKey: security.messageKey,
					params: { kind: operation.kind }
				});
				continue;
			}
			if (!planOperation(operation).ok) {
				issues.push({
					code: "unsupported-operation",
					messageKey: "tweaks.compatibility.operationUnsupported",
					params: { kind: operation.kind }
				});
				continue;
			}
			const state = await this.inspectSafely(operation);
			const stateIssue = issueForState(operation, state);
			if (stateIssue) {
				issues.push(stateIssue);
				continue;
			}
			if (operationMatchesState(operation, state)) continue;
			const restoreOperations = deriveRestoreOperations(operation, state);
			if (!isPreviousStateRestorable(operation, state) || restoreOperations.length === 0 || !restoreOperations.every((restoreOperation) => planOperation(restoreOperation).ok)) {
				issues.push(notRestorableIssue(operation));
				continue;
			}
			const before = currentDisplay(state) ?? {
				exists: false,
				display: "estado atual"
			};
			changes.push({
				operationIndex,
				operation,
				previous: state,
				before,
				after: desiredDisplay(operation),
				requiresElevation: operationRequiresElevation(operation)
			});
		}
		return {
			definition,
			compatibility,
			changes,
			issues
		};
	}
	async applyInternal(definitions, options) {
		const clock = this.batchClock();
		const batchId = this.ids.uuid();
		const selectedIds = definitions.map((definition) => definition.id);
		if (!options.allowAdvanced && definitions.some((definition) => definition.risk === "advanced")) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.tweak.advancedNotAllowed",
			retryable: false
		}));
		await this.primeOperations(definitions.flatMap((definition) => definition.operations));
		const plans = [];
		for (const definition of definitions) plans.push(await this.planTweak(definition));
		const unsupported = plans.filter((plan) => plan.issues.length > 0);
		if (unsupported.length > 0) {
			const steps = plans.map((plan) => plan.issues.length > 0 ? step(plan.definition.id, "failed", { error: unsupportedError(plan.issues[0]) }) : step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.unsupportedSelection" }));
			const firstError = unsupportedError(unsupported[0]?.issues[0] ?? {
				code: "unsupported-operation",
				messageKey: "errors.tweak.unsupported",
				params: {}
			});
			if (!options.dryRun) await this.recordHistory({
				batchId,
				action: "apply",
				tweakIds: selectedIds,
				status: "failed",
				error: firstError
			});
			return this.finishBatch({
				batchId,
				action: "apply",
				dryRun: options.dryRun,
				steps,
				success: false,
				rolledBack: false,
				clock
			});
		}
		const effectivePlans = plans.filter((plan) => plan.changes.length > 0);
		if (effectivePlans.length === 0) return this.finishBatch({
			batchId,
			action: "apply",
			dryRun: options.dryRun,
			steps: plans.map((plan) => step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.alreadyApplied" })),
			success: true,
			rolledBack: false,
			clock
		});
		if (options.dryRun) return this.finishBatch({
			batchId,
			action: "apply",
			dryRun: true,
			steps: plans.map((plan) => plan.changes.length > 0 ? step(plan.definition.id, "planned", { messageKey: "tweaks.batch.planned" }) : step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.alreadyApplied" })),
			success: true,
			rolledBack: false,
			clock
		});
		const restorePoint = options.createRestorePoint ? await this.restorePoints.createForApply() : void 0;
		const bundles = [];
		try {
			for (const plan of effectivePlans) bundles.push(await this.createSnapshot(batchId, plan));
		} catch {
			await this.markSnapshotsReverted(bundles.map((bundle) => bundle.snapshot.id), batchId);
			throw new AppErrorException(snapshotError("errors.snapshot.captureFailed"));
		}
		this.clearInspectorCache();
		const attempted = [];
		const steps = [];
		let failure = null;
		for (const plan of plans) {
			if (failure) {
				steps.push(step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.skippedAfterFailure" }));
				continue;
			}
			if (plan.changes.length === 0) {
				steps.push(step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.alreadyApplied" }));
				continue;
			}
			const startedMs = this.clock.now().getTime();
			try {
				for (const change of plan.changes) {
					attempted.push(change);
					await this.executor.execute(change.operation);
				}
				steps.push(step(plan.definition.id, "applied", {
					messageKey: "tweaks.batch.applied",
					durationMs: this.clock.now().getTime() - startedMs
				}));
			} catch (cause) {
				const error = toAppError(cause, "errors.tweak.applyFailed");
				failure = {
					tweakId: plan.definition.id,
					error
				};
				steps.push(step(plan.definition.id, "failed", {
					error,
					durationMs: this.clock.now().getTime() - startedMs
				}));
			}
		}
		if (failure) {
			const rollbackErrors = await this.rollbackChanges(attempted);
			const rolledBack = rollbackErrors.length === 0;
			if (rolledBack) await this.markSnapshotsReverted(bundles.map((bundle) => bundle.snapshot.id), batchId);
			else this.logger.warn("tweak.rollback_failed", { failedSteps: rollbackErrors.length });
			await this.recordHistory({
				batchId,
				action: "apply",
				tweakIds: selectedIds,
				status: rolledBack ? "rolled-back" : "failed",
				error: failure.error
			});
			return this.finishBatch({
				batchId,
				action: "apply",
				dryRun: false,
				steps,
				success: false,
				rolledBack,
				restorePoint,
				clock
			});
		}
		await this.recordHistory({
			batchId,
			action: "apply",
			tweakIds: selectedIds,
			status: "succeeded"
		});
		return this.finishBatch({
			batchId,
			action: "apply",
			dryRun: false,
			steps,
			success: true,
			rolledBack: false,
			restorePoint,
			clock
		});
	}
	async createSnapshot(batchId, plan) {
		const capturedAt = this.nowIso();
		const entries = plan.changes.map((change) => ({
			operationIndex: change.operationIndex,
			operation: change.operation,
			capturedAt,
			previous: change.previous,
			restorable: isPreviousStateRestorable(change.operation, change.previous)
		}));
		const snapshot = {
			schemaVersion: 1,
			id: this.ids.uuid(),
			batchId,
			tweakId: plan.definition.id,
			appVersion: this.appVersion,
			createdAt: capturedAt,
			entries
		};
		await this.snapshots.save(snapshot);
		return {
			snapshot,
			changes: plan.changes
		};
	}
	async rollbackChanges(changes) {
		const errors = [];
		for (const change of [...changes].reverse()) {
			const restoreOperations = deriveRestoreOperations(change.operation, change.previous);
			for (const operation of restoreOperations) try {
				await this.executeIfNeeded(operation);
			} catch (cause) {
				errors.push(toAppError(cause, "errors.tweak.rollbackFailed"));
				this.logger.warn("tweak.rollback_operation_failed", { kind: operation.kind });
			}
		}
		return errors;
	}
	/**
	* Evita comandos inúteis (e falhas de "já não existe") quando uma operação
	* anterior interrompeu o lote antes de mudar o estado. Se o inspetor não
	* conseguir confirmar, executa mesmo assim.
	*/
	async executeIfNeeded(operation) {
		const state = await this.inspectSafely(operation);
		if (state.kind !== "unsupported" && isUsableState(operation, state) && operationMatchesState(operation, state)) return;
		await this.executor.execute(operation);
	}
	async revertInternal(definitions, dryRun) {
		const clock = this.batchClock();
		const batchId = this.ids.uuid();
		const active = await this.snapshots.listAllActive();
		const selectedIds = new Set(definitions.map((definition) => definition.id));
		const relevant = active.filter((snapshot) => selectedIds.has(snapshot.tweakId));
		const basePlan = this.buildRestorePlan(relevant);
		const issues = [...basePlan.issues];
		for (const definition of definitions) if (!relevant.some((snapshot) => snapshot.tweakId === definition.id)) issues.push({
			tweakId: definition.id,
			error: snapshotError("errors.snapshot.notFound")
		});
		if (issues.length > 0) return this.failRestorePreflight({
			action: "revert",
			batchId,
			definitions,
			issues,
			dryRun,
			clock
		});
		const plan = {
			...basePlan,
			issues
		};
		return this.executeRestorePlan({
			action: "revert",
			batchId,
			plan,
			dryRun,
			clock
		});
	}
	async undoBatchInternal(batchId) {
		const clock = this.batchClock();
		const snapshots = await this.snapshots.listForBatch(batchId);
		if (snapshots.length === 0) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.tweak.batchNotFound",
			retryable: false
		}));
		const plan = this.buildRestorePlan(snapshots);
		if (plan.issues.length > 0) return this.failRestorePreflight({
			action: "undo-batch",
			batchId: this.ids.uuid(),
			definitions: this.definitionsForPlan(plan),
			issues: plan.issues,
			dryRun: false,
			clock
		});
		const undoBatchId = this.ids.uuid();
		return this.executeRestorePlan({
			action: "undo-batch",
			batchId: undoBatchId,
			plan,
			dryRun: false,
			clock
		});
	}
	async undoAllInternal() {
		const clock = this.batchClock();
		const batchId = this.ids.uuid();
		const active = await this.snapshots.listAllActive();
		if (active.length === 0) return this.finishBatch({
			batchId,
			action: "undo-all",
			dryRun: false,
			steps: [],
			success: true,
			rolledBack: false,
			clock
		});
		const plan = this.buildRestorePlan(active);
		if (plan.issues.length > 0) return this.failRestorePreflight({
			action: "undo-all",
			batchId,
			definitions: this.definitionsForPlan(plan),
			issues: plan.issues,
			dryRun: false,
			clock
		});
		return this.executeRestorePlan({
			action: "undo-all",
			batchId,
			plan,
			dryRun: false,
			clock
		});
	}
	buildRestorePlan(snapshots) {
		const byTweak = /* @__PURE__ */ new Map();
		for (const snapshot of snapshots) {
			const list = byTweak.get(snapshot.tweakId) ?? [];
			list.push(snapshot);
			byTweak.set(snapshot.tweakId, list);
		}
		const groups = [];
		const issues = [];
		const snapshotIds = [];
		for (const [tweakId, tweakSnapshots] of byTweak) {
			const sortedSnapshots = [...tweakSnapshots].sort((a, b) => {
				const byDate = b.createdAt.localeCompare(a.createdAt);
				return byDate !== 0 ? byDate : b.id.localeCompare(a.id);
			});
			const actions = [];
			const groupSnapshotIds = [];
			for (const snapshot of sortedSnapshots) {
				groupSnapshotIds.push(snapshot.id);
				snapshotIds.push(snapshot.id);
				const entries = [...snapshot.entries].sort((a, b) => b.operationIndex - a.operationIndex);
				for (const entry of entries) {
					const restoreOperations = deriveRestoreOperations(entry.operation, entry.previous);
					if (!entry.restorable || restoreOperations.length === 0 || !restoreOperations.every((operation) => planOperation(operation).ok)) {
						issues.push({
							tweakId,
							error: snapshotError("errors.snapshot.notRestorable")
						});
						continue;
					}
					actions.push({
						tweakId,
						snapshotId: snapshot.id,
						originalOperation: entry.operation,
						restoreOperations
					});
				}
			}
			if (actions.length > 0) groups.push({
				tweakId,
				actions,
				snapshotIds: groupSnapshotIds
			});
		}
		return {
			groups,
			issues,
			snapshotIds: [...new Set(snapshotIds)]
		};
	}
	definitionsForPlan(plan) {
		return [.../* @__PURE__ */ new Set([...plan.groups.map((group) => group.tweakId), ...plan.issues.map((issue) => issue.tweakId)])].flatMap((id) => {
			const definition = this.knownDefinitionById.get(id);
			return definition ? [definition] : [];
		});
	}
	async failRestorePreflight(input) {
		const issueById = new Map(input.issues.map((issue) => [issue.tweakId, issue]));
		const steps = input.definitions.map((definition) => {
			const issue = issueById.get(definition.id);
			return issue ? step(definition.id, "failed", { error: issue.error }) : step(definition.id, "skipped", { messageKey: "tweaks.batch.unsupportedSelection" });
		});
		if (!input.dryRun) await this.recordHistory({
			batchId: input.batchId,
			action: input.action,
			tweakIds: input.definitions.map((definition) => definition.id),
			status: "failed",
			error: input.issues[0]?.error
		});
		return this.finishBatch({
			batchId: input.batchId,
			action: input.action,
			dryRun: input.dryRun,
			steps,
			success: false,
			rolledBack: false,
			clock: input.clock
		});
	}
	async executeRestorePlan(input) {
		if (!input.dryRun) this.clearInspectorCache();
		const steps = [];
		const attempted = [];
		let failure = null;
		for (const group of input.plan.groups) {
			if (input.dryRun) {
				steps.push(step(group.tweakId, "planned", { messageKey: "tweaks.batch.planned" }));
				continue;
			}
			if (failure) {
				steps.push(step(group.tweakId, "skipped", { messageKey: "tweaks.batch.skippedAfterFailure" }));
				continue;
			}
			const startedMs = this.clock.now().getTime();
			try {
				for (const action of group.actions) {
					attempted.push(action);
					for (const operation of action.restoreOperations) await this.executeIfNeeded(operation);
				}
				steps.push(step(group.tweakId, "reverted", {
					messageKey: "tweaks.batch.reverted",
					durationMs: this.clock.now().getTime() - startedMs
				}));
			} catch (cause) {
				failure = toAppError(cause, "errors.tweak.revertFailed");
				steps.push(step(group.tweakId, "failed", {
					error: failure,
					durationMs: this.clock.now().getTime() - startedMs
				}));
			}
		}
		if (input.dryRun) return this.finishBatch({
			batchId: input.batchId,
			action: input.action,
			dryRun: true,
			steps,
			success: input.plan.issues.length === 0,
			rolledBack: false,
			clock: input.clock
		});
		if (failure) {
			const rollbackErrors = await this.rollbackRevert(attempted);
			const rolledBack = rollbackErrors.length === 0;
			this.logger.warn("tweak.revert_failed", {
				failedSteps: rollbackErrors.length,
				action: input.action
			});
			await this.recordHistory({
				batchId: input.batchId,
				action: input.action,
				tweakIds: input.plan.groups.map((group) => group.tweakId),
				status: rolledBack ? "rolled-back" : "failed",
				error: failure
			});
			return this.finishBatch({
				batchId: input.batchId,
				action: input.action,
				dryRun: false,
				steps,
				success: false,
				rolledBack,
				clock: input.clock
			});
		}
		await this.markSnapshotsReverted(input.plan.snapshotIds, input.batchId);
		await this.recordHistory({
			batchId: input.batchId,
			action: input.action,
			tweakIds: input.plan.groups.map((group) => group.tweakId),
			status: "succeeded"
		});
		return this.finishBatch({
			batchId: input.batchId,
			action: input.action,
			dryRun: false,
			steps,
			success: true,
			rolledBack: false,
			clock: input.clock
		});
	}
	/**
	* Se uma reversão falhar no meio, reaplica as operações originais já
	* processadas. O objetivo é nunca deixar um estado híbrido silencioso.
	*/
	async rollbackRevert(actions) {
		const errors = [];
		for (const action of [...actions].reverse()) try {
			await this.executeIfNeeded(action.originalOperation);
		} catch (cause) {
			errors.push(toAppError(cause, "errors.tweak.rollbackFailed"));
			this.logger.warn("tweak.revert_rollback_failed", { kind: action.originalOperation.kind });
		}
		return errors;
	}
	async markSnapshotsReverted(snapshotIds, byBatchId) {
		if (snapshotIds.length === 0) return;
		try {
			await this.snapshots.markReverted(uniqueIds(snapshotIds), byBatchId, this.nowIso());
		} catch {
			this.logger.warn("tweak.snapshot_mark_reverted_failed");
		}
	}
	async recordHistory(input) {
		try {
			await this.history.append({
				id: this.ids.uuid(),
				batchId: input.batchId,
				action: input.action,
				tweakIds: [...input.tweakIds],
				status: input.status,
				createdAt: this.nowIso(),
				...input.error ? { error: input.error } : {}
			});
		} catch {
			this.logger.warn("tweak.history_write_failed");
		}
	}
	finishBatch(input) {
		return TweakBatchResultSchema.parse({
			batchId: input.batchId,
			action: input.action,
			dryRun: input.dryRun,
			steps: input.steps,
			success: input.success,
			rolledBack: input.rolledBack,
			...input.restorePoint ? { restorePoint: input.restorePoint } : {},
			startedAt: input.clock.startedAt,
			finishedAt: this.nowIso()
		});
	}
	batchClock() {
		return { startedAt: this.nowIso() };
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
	withMutation(task) {
		const run = this.mutationChain.then(task, task);
		this.mutationChain = run.then(() => void 0, () => void 0);
		return run;
	}
};
// src/main/tweaks/index.ts
/**
* Composição do motor no processo main (NÃO elevado). Toda mutação local é
* feita com `allowElevation: false`; quando o plano exige privilégio, o
* `RoutedOperationRunner` delega ao helper, que revalida a operação.
*/
function createTweakEngine(options) {
	const clock = { now: () => /* @__PURE__ */ new Date() };
	const ids = { uuid: () => (0, node_crypto.randomUUID)() };
	const tweaksDirectory = node_path.default.join(options.userDataPath, "tweaks");
	const localExecutor = new NodeCommandExecutor({
		mode: "real",
		allowElevation: false
	});
	const snapshots = new FileSnapshotRepository(node_path.default.join(tweaksDirectory, "snapshots"));
	const history = new FileHistoryRepository(tweaksDirectory);
	const restorePoints = new RestorePointService({
		creator: new HelperRestorePointCreator(options.helper),
		stateDirectory: tweaksDirectory,
		clock,
		logger: options.logger
	});
	const recoveryExporter = new RecoveryExporter({
		rootDirectory: node_path.default.join(options.documentsPath, "PostFormat", "Recuperacao"),
		clock,
		appVersion: options.appVersion
	});
	return new DefaultTweakEngine({
		definitions: options.definitions ?? BUILT_IN_TWEAKS,
		...options.killedTweaks ? { killedTweaks: options.killedTweaks } : {},
		inspector: new WindowsStateInspector({ executor: localExecutor }),
		executor: new RoutedOperationRunner({
			localExecutor,
			helper: options.helper
		}),
		snapshots,
		history,
		compatibility: options.compatibility,
		restorePoints,
		recoveryExporter,
		appVersion: options.appVersion,
		clock,
		ids,
		logger: options.logger
	});
}
// src/main/uninstaller/uninstallerService.ts
var REGISTRY_SCAN_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$tokens=@($env:PF_TOKENS -split '\\|') | Where-Object { $_ }",
	"function Match-AppName([string]$name){ if(-not $name){return $false}; $n=$name.ToLowerInvariant(); foreach($t in $tokens){ if($t -and $n.Contains($t)){ return $true } }; return $false }",
	"$items=@()",
	"$uninstallRoots=@('HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall','HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall','HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall')",
	"foreach($root in $uninstallRoots){ Get-ChildItem $root -ErrorAction SilentlyContinue | ForEach-Object { $p=Get-ItemProperty $_.PSPath -ErrorAction SilentlyContinue; if($p.DisplayName -and (Match-AppName \"$($p.DisplayName) $($p.Publisher)\")){ $items += [pscustomobject]@{displayName=$p.DisplayName; publisher=$p.Publisher; keyPath=$_.PSPath.Replace(\"Microsoft.PowerShell.Core\\Registry::\",\"\")} } } }",
	"$softwareRoots=@('HKCU:\\Software','HKLM:\\Software','HKLM:\\Software\\WOW6432Node')",
	"foreach($root in $softwareRoots){ Get-ChildItem $root -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -and (Match-AppName $_.PSChildName) } | ForEach-Object { $items += [pscustomobject]@{displayName=$_.PSChildName; publisher=$null; keyPath=$_.PSPath.Replace(\"Microsoft.PowerShell.Core\\Registry::\",\"\")} } }",
	"$items | Sort-Object keyPath -Unique | ConvertTo-Json -Compress -Depth 4"
];
var GENERIC_TOKENS = /* @__PURE__ */ new Set([
	"microsoft",
	"windows",
	"corporation",
	"corp",
	"software",
	"limited",
	"company",
	"studio",
	"visual",
	"runtime",
	"update",
	"updater",
	"driver",
	"drivers",
	"security",
	"system",
	"service",
	"services",
	"launcher",
	"client",
	"desktop",
	"manager",
	"assistant"
]);
function uninstallerError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function isProtectedApp(displayName, publisher) {
	const name = displayName.toLowerCase();
	if (!(publisher ?? "").toLowerCase().includes("microsoft")) return false;
	return [
		"windows",
		"microsoft visual c++",
		"microsoft .net",
		".net runtime",
		"windows sdk",
		"windows driver",
		"microsoft edge",
		"microsoft store",
		"app installer"
	].some((marker) => name.includes(marker));
}
function appTokens(app) {
	const tokens = /* @__PURE__ */ new Set();
	const fullName = normalizeProgramName(app.displayName);
	if (fullName.length >= 5 && fullName.includes(" ")) tokens.add(fullName);
	const candidates = `${app.displayName} ${app.publisher ?? ""}`.split(/[^A-Za-z0-9]+/);
	for (const candidate of candidates) {
		const normalized = candidate.toLowerCase();
		if (normalized.length < 5) continue;
		if (GENERIC_TOKENS.has(normalized)) continue;
		if (/^\d+$/.test(normalized)) continue;
		tokens.add(normalized);
	}
	return [...tokens].slice(0, 8);
}
async function estimateDirectorySize(rootPath) {
	let bytes = 0;
	let count = 0;
	async function visit(directory, depth) {
		if (depth > 20 || count > 2e4) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			return;
		}
		for (const entry of entries) {
			if (entry.isSymbolicLink() || count > 2e4) continue;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			try {
				if (entry.isFile()) {
					const info = await (0, node_fs_promises.stat)(entryPath);
					bytes += info.size;
					count += 1;
				} else if (entry.isDirectory()) await visit(entryPath, depth + 1);
			} catch {}
		}
	}
	try {
		await visit(rootPath, 0);
		return bytes;
	} catch {
		return null;
	}
}
function registryScope(keyPath) {
	if (/^HKEY_CURRENT_USER\\/i.test(keyPath)) return {
		requiresElevation: false,
		valid: true
	};
	if (/^HKEY_LOCAL_MACHINE\\/i.test(keyPath)) return {
		requiresElevation: true,
		valid: true
	};
	return {
		requiresElevation: false,
		valid: false
	};
}
var DefaultUninstallerService = class {
	executor;
	winget;
	documentsPath;
	clock;
	logger;
	environment;
	scans = /* @__PURE__ */ new Map();
	constructor(options) {
		this.executor = options.executor;
		this.winget = options.winget;
		this.documentsPath = options.documentsPath;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		this.environment = options.environment ?? process.env;
	}
	async listInstalled() {
		return (await this.winget.getInstalled()).map((program) => ({
			id: program.id,
			displayName: program.displayName,
			publisher: program.publisher,
			version: program.version,
			installDate: program.installDate,
			estimatedSizeMb: program.estimatedSizeMb,
			protected: isProtectedApp(program.displayName, program.publisher) || !program.wingetId
		}));
	}
	async uninstall(rawRequest) {
		const request = UninstallRequestSchema.parse(rawRequest);
		const program = (await this.winget.getInstalled()).find((entry) => entry.id === request.appId);
		if (!program) throw uninstallerError("NOT_FOUND", "errors.uninstaller.appNotFound");
		if (isProtectedApp(program.displayName, program.publisher)) throw uninstallerError("PERMISSION_DENIED", "errors.uninstaller.protectedApp");
		if (!program.wingetId) throw uninstallerError("VALIDATION", "errors.uninstaller.noWingetId");
		return this.winget.startUninstall([program.wingetId]);
	}
	async scanLeftovers(appId) {
		const app = (await this.winget.getInstalled()).find((entry) => entry.id === appId);
		if (!app) throw uninstallerError("NOT_FOUND", "errors.uninstaller.appNotFound");
		const tokens = appTokens({
			id: app.id,
			displayName: app.displayName,
			publisher: app.publisher,
			version: app.version,
			installDate: app.installDate,
			estimatedSizeMb: app.estimatedSizeMb,
			protected: false
		});
		const folders = [];
		if (tokens.length > 0) {
			const roots = [
				this.environment["LOCALAPPDATA"],
				this.environment["APPDATA"],
				this.environment["LOCALAPPDATA"] ? node_path.default.win32.join(this.environment["LOCALAPPDATA"], "Programs") : void 0,
				this.environment["ProgramData"]
			].filter((entry) => Boolean(entry));
			const seen = /* @__PURE__ */ new Set();
			for (const rootPath of roots) {
				let entries;
				try {
					entries = await (0, node_fs_promises.readdir)(rootPath, { withFileTypes: true });
				} catch {
					continue;
				}
				for (const entry of entries) {
					if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
					const normalizedName = normalizeProgramName(entry.name);
					if (!tokens.some((token) => normalizedName.includes(token))) continue;
					const folderPath = node_path.default.win32.join(rootPath, entry.name);
					const key = folderPath.toLowerCase();
					if (seen.has(key)) continue;
					seen.add(key);
					const requiresElevation = folderPath.toLowerCase().startsWith((this.environment["ProgramData"] ?? "C:\\ProgramData").toLowerCase());
					folders.push({
						folderPath,
						item: {
							id: (0, node_crypto.randomUUID)(),
							kind: "folder",
							displayPath: folderPath,
							estimatedBytes: await estimateDirectorySize(folderPath),
							requiresElevation,
							selectedByDefault: false
						}
					});
				}
			}
		}
		const registryKeys = [];
		if (tokens.length > 0) {
			const raw = await runPowerShellJson(this.executor, REGISTRY_SCAN_SCRIPT, "uninstaller.registry-scan", {
				timeoutMs: 45e3,
				environment: { PF_TOKENS: tokens.join("|") }
			}).catch(() => null);
			for (const record of asRecordArray(raw).slice(0, 200)) {
				const keyPath = textValue(record["keyPath"], 500);
				const displayName = textValue(record["displayName"], 240);
				if (!keyPath || !displayName) continue;
				const scope = registryScope(keyPath);
				if (!scope.valid) continue;
				const normalized = normalizeProgramName(displayName);
				if (!tokens.some((token) => normalized.includes(token))) continue;
				registryKeys.push({
					keyPath,
					item: {
						id: (0, node_crypto.randomUUID)(),
						kind: "registry-key",
						displayPath: keyPath,
						estimatedBytes: null,
						requiresElevation: scope.requiresElevation,
						selectedByDefault: false
					}
				});
			}
		}
		const scanId = (0, node_crypto.randomUUID)();
		const scan = {
			schemaVersion: 1,
			scanId,
			appId: app.id,
			appName: app.displayName,
			folders: folders.map((candidate) => candidate.item).slice(0, 200),
			registryKeys: registryKeys.map((candidate) => candidate.item).slice(0, 200),
			createdAt: this.clock.now().toISOString(),
			warnings: ["uninstaller.warnings.review", ...registryKeys.some((candidate) => candidate.item.requiresElevation) ? ["uninstaller.warnings.elevation"] : []]
		};
		this.scans.set(scanId, {
			createdAt: Date.now(),
			app: {
				id: app.id,
				displayName: app.displayName,
				publisher: app.publisher,
				version: app.version,
				installDate: app.installDate,
				estimatedSizeMb: app.estimatedSizeMb,
				protected: false
			},
			folders: folders.filter((candidate) => scan.folders.some((item) => item.id === candidate.item.id)),
			registryKeys: registryKeys.filter((candidate) => scan.registryKeys.some((item) => item.id === candidate.item.id))
		});
		return scan;
	}
	async removeLeftovers(rawRequest) {
		const request = RemoveLeftoversRequestSchema.parse(rawRequest);
		const scan = this.scans.get(request.scanId);
		if (!scan) throw uninstallerError("NOT_FOUND", "errors.uninstaller.scanExpired");
		if (Date.now() - scan.createdAt > 18e5) {
			this.scans.delete(request.scanId);
			throw uninstallerError("NOT_FOUND", "errors.uninstaller.scanExpired");
		}
		const selectedIds = new Set(request.itemIds);
		const folders = scan.folders.filter((candidate) => selectedIds.has(candidate.item.id));
		const registryKeys = scan.registryKeys.filter((candidate) => selectedIds.has(candidate.item.id));
		if (folders.length + registryKeys.length !== selectedIds.size) throw uninstallerError("VALIDATION", "errors.uninstaller.itemNotInScan");
		if (registryKeys.some((candidate) => candidate.item.requiresElevation)) throw uninstallerError("PERMISSION_DENIED", "errors.uninstaller.elevationRequired");
		const backupDirectory = node_path.default.win32.join(this.documentsPath, "PostFormat", "Desinstalador", request.scanId);
		await (0, node_fs_promises.mkdir)(backupDirectory, {
			recursive: true,
			mode: 448
		});
		const manifestPath = node_path.default.win32.join(backupDirectory, "manifest.json");
		await (0, node_fs_promises.writeFile)(manifestPath, JSON.stringify({
			schemaVersion: 1,
			createdAt: this.clock.now().toISOString(),
			appName: scan.app.displayName,
			folders: folders.map((candidate) => candidate.folderPath),
			registryKeys: registryKeys.map((candidate) => candidate.keyPath),
			note: "Pastas vão para a Lixeira; chaves HKCU são exportadas para .reg antes da remoção."
		}, null, 2), {
			encoding: "utf8",
			mode: 384
		});
		for (const [index, candidate] of registryKeys.entries()) {
			const exportPath = node_path.default.win32.join(backupDirectory, `registro-${index + 1}.reg`);
			if ((await this.executor.run({
				executable: "reg.exe",
				args: [
					"export",
					candidate.keyPath,
					exportPath,
					"/y"
				],
				purpose: "uninstaller.registry-export",
				requiresElevation: false,
				timeoutMs: 3e4,
				sensitiveOutput: true,
				env: {}
			})).exitCode !== 0) throw uninstallerError("IO", "errors.uninstaller.registryBackupFailed");
			if ((await this.executor.run({
				executable: "reg.exe",
				args: [
					"delete",
					candidate.keyPath,
					"/f"
				],
				purpose: "uninstaller.registry-delete",
				requiresElevation: false,
				timeoutMs: 3e4,
				sensitiveOutput: true,
				env: {}
			})).exitCode !== 0) throw uninstallerError("IO", "errors.uninstaller.registryDeleteFailed");
		}
		for (const candidate of folders) if ((await this.executor.run({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				"Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($env:PF_TARGET,'OnlyErrorDialogs','SendToRecycleBin')"
			],
			purpose: "uninstaller.recycle-folder",
			requiresElevation: false,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: { PF_TARGET: candidate.folderPath }
		})).exitCode !== 0) throw uninstallerError("IO", "errors.uninstaller.recycleFailed");
		this.scans.delete(request.scanId);
		this.logger?.info("uninstaller.leftovers_removed", {
			folders: folders.length,
			registryKeys: registryKeys.length
		});
	}
};
// src/main/updates/updateAvailability.ts
var PLACEHOLDER_OWNER = "SEU_USUARIO_GITHUB";
/**
* O electron-updater só verifica a assinatura do instalador quando o
* app-update.yml gerado pelo electron-builder contém `publisherName`. Sem essa
* linha, baixar e executar um instalador seria indistinguível de executar um
* arquivo não assinado; por isso o atualizador fica desativado.
*/
function publisherNameFromAppUpdateYaml(yaml) {
	if (!yaml) return null;
	const match = /^publisherName:\s*(.+)$/m.exec(yaml);
	if (!match) return null;
	const value = match[1]?.trim().replace(/^['"]|['"]$/g, "") ?? "";
	return value.length > 0 && value !== "null" && value !== "~" ? value : null;
}
function resolveUpdateAvailability(options) {
	if (!options.isPackaged) return {
		ready: false,
		phase: "unsupported",
		messageKey: "update.developmentBuild"
	};
	if (options.isPortable) return {
		ready: false,
		phase: "unsupported",
		messageKey: "update.portableBuild"
	};
	if (!options.enabled) return {
		ready: false,
		phase: "not-configured",
		messageKey: "update.disabled"
	};
	const owner = options.owner.trim();
	const repo = options.repo.trim();
	if (!owner || !repo || owner === PLACEHOLDER_OWNER) return {
		ready: false,
		phase: "not-configured",
		messageKey: "update.notConfigured"
	};
	if (options.requireSignedUpdates && publisherNameFromAppUpdateYaml(options.appUpdateYaml) === null) return {
		ready: false,
		phase: "not-configured",
		messageKey: "update.signingRequired"
	};
	return {
		ready: true,
		owner,
		repo
	};
}
// src/shared/updates.ts
/**
* Contrato do atualizador.
* A verificação é sempre iniciada pelo usuário; nada é baixado ou instalado
* automaticamente. O download só acontece em build empacotado com canal
* publicado e assinatura configurada (ver `publisherName` no app-update.yml).
*/
var UpdatePhaseSchema = zod.z.enum([
	"unsupported",
	"not-configured",
	"idle",
	"checking",
	"up-to-date",
	"available",
	"downloading",
	"downloaded",
	"installing",
	"error"
]);
var UpdateStatusSchema = zod.z.object({
	phase: UpdatePhaseSchema,
	currentVersion: SemverSchema,
	configured: zod.z.boolean(),
	canCheck: zod.z.boolean(),
	canDownload: zod.z.boolean(),
	canInstall: zod.z.boolean(),
	availableVersion: SemverSchema.nullable().prefault(null),
	releaseDate: IsoDateTimeSchema.nullable().prefault(null),
	progressPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	messageKey: zod.z.string().min(1).max(120),
	checkedAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
// src/main/updates/updateService.ts
function errorStatus(base, messageKey, now) {
	return UpdateStatusSchema.parse({
		...base,
		phase: "error",
		configured: true,
		canCheck: true,
		canDownload: false,
		canInstall: false,
		availableVersion: null,
		releaseDate: null,
		progressPercent: null,
		messageKey,
		checkedAt: now
	});
}
var DefaultUpdateService = class {
	options;
	clock;
	adapter;
	unsubProgress;
	unsubDownloaded;
	status;
	downloadInFlight = false;
	constructor(options) {
		this.options = options;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.adapter = options.availability.ready ? options.adapter : null;
		this.status = this.initialStatus();
		this.unsubProgress = this.adapter?.onProgress((percent) => {
			if (this.status.phase !== "downloading" || !Number.isFinite(percent)) return;
			this.patch({ progressPercent: Math.min(100, Math.max(0, Math.round(percent))) });
		}) ?? null;
		this.unsubDownloaded = this.adapter?.onDownloaded(() => {
			if (this.status.phase === "downloading") this.markDownloaded();
		}) ?? null;
	}
	dispose() {
		this.unsubProgress?.();
		this.unsubDownloaded?.();
	}
	getStatus() {
		return UpdateStatusSchema.parse(this.status);
	}
	async check() {
		if (!this.status.canCheck || !this.adapter) return this.getStatus();
		if (this.status.phase === "checking" || this.status.phase === "downloading" || this.status.phase === "installing") return this.getStatus();
		this.patch({
			phase: "checking",
			canCheck: false,
			canDownload: false,
			canInstall: false,
			availableVersion: null,
			releaseDate: null,
			progressPercent: null,
			messageKey: "update.checking",
			checkedAt: null
		});
		this.options.logger?.info("update.check_started");
		try {
			const info = await this.adapter.check();
			const checkedAt = this.clock.now().toISOString();
			if (!info) {
				this.patch({
					phase: "up-to-date",
					canCheck: true,
					canDownload: false,
					canInstall: false,
					availableVersion: null,
					releaseDate: null,
					progressPercent: null,
					messageKey: "update.upToDate",
					checkedAt
				});
				this.options.logger?.info("update.check_up_to_date");
				return this.getStatus();
			}
			const version = SemverSchema.safeParse(info.version);
			if (!version.success) throw new Error("invalid update version");
			const releaseDate = this.normalizeReleaseDate(info.releaseDate);
			this.patch({
				phase: "available",
				canCheck: false,
				canDownload: true,
				canInstall: false,
				availableVersion: version.data,
				releaseDate,
				progressPercent: null,
				messageKey: "update.available",
				checkedAt
			});
			this.options.logger?.info("update.available", { version: version.data });
			return this.getStatus();
		} catch {
			this.options.logger?.warn("update.check_failed");
			this.patch(errorStatus(this.status, "update.checkFailed", this.clock.now().toISOString()));
			return this.getStatus();
		}
	}
	async download() {
		if (!this.status.canDownload || !this.adapter || this.downloadInFlight) return this.getStatus();
		this.downloadInFlight = true;
		this.patch({
			phase: "downloading",
			canCheck: false,
			canDownload: false,
			canInstall: false,
			progressPercent: 0,
			messageKey: "update.downloading"
		});
		this.options.logger?.info("update.download_started");
		this.adapter.download().then(() => {
			this.downloadInFlight = false;
			if (this.status.phase === "downloading") this.markDownloaded();
		}).catch(() => {
			this.downloadInFlight = false;
			this.options.logger?.warn("update.download_failed");
			this.patch(errorStatus(this.status, "update.downloadFailed", this.clock.now().toISOString()));
		});
		return this.getStatus();
	}
	async install() {
		if (!this.status.canInstall || !this.adapter) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "update.notReady",
			retryable: false
		}));
		this.patch({
			phase: "installing",
			canCheck: false,
			canDownload: false,
			canInstall: false,
			messageKey: "update.installing"
		});
		this.options.logger?.info("update.install_started");
		this.adapter.install();
	}
	initialStatus() {
		const base = {
			currentVersion: this.options.currentVersion,
			configured: this.options.availability.ready && this.adapter !== null,
			canCheck: false,
			canDownload: false,
			canInstall: false,
			availableVersion: null,
			releaseDate: null,
			progressPercent: null,
			checkedAt: null
		};
		if (!this.options.availability.ready) return UpdateStatusSchema.parse({
			...base,
			configured: false,
			phase: this.options.availability.phase,
			messageKey: this.options.availability.messageKey
		});
		if (!this.adapter) return UpdateStatusSchema.parse({
			...base,
			configured: false,
			phase: "not-configured",
			messageKey: "update.notConfigured"
		});
		return UpdateStatusSchema.parse({
			...base,
			configured: true,
			phase: "idle",
			canCheck: true,
			messageKey: "update.idle"
		});
	}
	markDownloaded() {
		this.patch({
			phase: "downloaded",
			canCheck: false,
			canDownload: false,
			canInstall: true,
			progressPercent: 100,
			messageKey: "update.downloaded",
			checkedAt: this.clock.now().toISOString()
		});
	}
	normalizeReleaseDate(value) {
		if (!value) return null;
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? null : date.toISOString();
	}
	patch(patch) {
		this.status = UpdateStatusSchema.parse({
			...this.status,
			...patch
		});
	}
};
// src/main/vault/vaultService.ts
var PAYLOAD_AAD = "postformat:vault:payload:v1";
var WRAPPED_KEY_AAD = "postformat:vault:key:v1";
var VAULT_FILE = "vault.json";
var META_FILE = "vault-meta.json";
var VaultPayloadSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	entries: zod.z.array(VaultEntrySchema).max(1e4)
}).strict();
var VaultMetaSchema = zod.z.object({
	autoLockMinutes: zod.z.number().int().min(1).max(120),
	entryCount: zod.z.number().int().nonnegative()
}).strict();
var DEFAULT_META = {
	autoLockMinutes: 10,
	entryCount: 0
};
function vaultError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function entryTitle(entry) {
	switch (entry.content.type) {
		case "note": return entry.content.title;
		case "license": return entry.content.productName;
		case "account": return entry.content.service;
		case "recovery-code": return entry.content.service;
	}
}
var DefaultVaultService = class {
	directory;
	filePath;
	metaPath;
	clock;
	autoLockCheckMs;
	entries = [];
	dataKey = null;
	meta = DEFAULT_META;
	lastActivityAt = 0;
	timer = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "vault");
		this.filePath = node_path.default.join(this.directory, VAULT_FILE);
		this.metaPath = node_path.default.join(this.directory, META_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.autoLockCheckMs = options.autoLockCheckMs ?? 15e3;
	}
	async getState() {
		const initialized = await this.fileExists();
		const meta = await this.readMeta();
		return VaultStateSchema.parse({
			initialized,
			locked: this.dataKey === null,
			entryCount: this.dataKey ? this.entries.length : meta.entryCount,
			settings: { autoLockMinutes: meta.autoLockMinutes }
		});
	}
	async create(request) {
		if (await this.fileExists()) throw vaultError("VALIDATION", "errors.vault.alreadyInitialized");
		const dataKey = createDataKey();
		const kdf = createKdf();
		const wrappedKey = wrapDataKey(await deriveKey(request.secret.value, kdf), dataKey, WRAPPED_KEY_AAD);
		const payload = encryptAesGcm(dataKey, JSON.stringify({
			schemaVersion: 1,
			entries: []
		}), PAYLOAD_AAD);
		const now = this.clock.now().toISOString();
		const file = VaultFileSchema.parse({
			format: "postformat-vault",
			version: 1,
			createdAt: now,
			updatedAt: now,
			keyProtection: {
				mode: "passphrase",
				kdf,
				wrappedKey
			},
			payload
		});
		await writeJsonAtomic(this.filePath, file, this.directory);
		await this.writeMeta({
			autoLockMinutes: this.meta.autoLockMinutes,
			entryCount: 0
		});
		this.dataKey = dataKey;
		this.entries = [];
		this.touch();
		return this.getState();
	}
	async unlock(request) {
		const file = await this.readVaultFile();
		if (file.keyProtection.mode !== "passphrase") throw vaultError("PERMISSION_DENIED", "errors.vault.unsupportedProtection");
		try {
			const dataKey = unwrapDataKey(await deriveKey(request.secret.value, file.keyProtection.kdf), file.keyProtection.wrappedKey);
			const payload = VaultPayloadSchema.parse(JSON.parse(decryptAesGcm(dataKey, file.payload).toString("utf8")));
			this.dataKey = dataKey;
			this.entries = [...payload.entries];
			this.touch();
			await this.writeMeta({
				autoLockMinutes: this.meta.autoLockMinutes,
				entryCount: this.entries.length
			});
			return this.getState();
		} catch (cause) {
			if (cause instanceof AppErrorException && cause.appError.messageKey === "errors.vault.locked") throw cause;
			throw vaultError("PERMISSION_DENIED", "errors.vault.invalidSecret");
		}
	}
	async lock() {
		this.clearKey();
	}
	async listEntries() {
		this.assertUnlocked();
		this.touch();
		return [...this.entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((entry) => ({
			id: entry.id,
			type: entry.content.type,
			title: entryTitle(entry),
			updatedAt: entry.updatedAt
		}));
	}
	async getEntry(entryId) {
		this.assertUnlocked();
		this.touch();
		return this.entries.find((entry) => entry.id === entryId) ?? null;
	}
	async saveEntry(request) {
		this.assertUnlocked();
		this.touch();
		const now = this.clock.now().toISOString();
		const existingIndex = request.id ? this.entries.findIndex((entry) => entry.id === request.id) : -1;
		if (request.id && existingIndex < 0) throw vaultError("NOT_FOUND", "errors.vault.entryNotFound");
		const entry = VaultEntrySchema.parse({
			schemaVersion: 1,
			id: request.id ?? (0, node_crypto.randomUUID)(),
			content: request.content,
			createdAt: existingIndex >= 0 ? this.entries[existingIndex]?.createdAt ?? now : now,
			updatedAt: now
		});
		if (existingIndex >= 0) this.entries[existingIndex] = entry;
		else this.entries.push(entry);
		await this.persist();
		return entry;
	}
	async deleteEntry(request) {
		this.assertUnlocked();
		this.touch();
		const index = this.entries.findIndex((entry) => entry.id === request.id);
		if (index < 0) throw vaultError("NOT_FOUND", "errors.vault.entryNotFound");
		this.entries.splice(index, 1);
		await this.persist();
	}
	async changeSecret(request) {
		const file = await this.readVaultFile();
		if (file.keyProtection.mode !== "passphrase") throw vaultError("PERMISSION_DENIED", "errors.vault.unsupportedProtection");
		try {
			const dataKey = unwrapDataKey(await deriveKey(request.currentSecret.value, file.keyProtection.kdf), file.keyProtection.wrappedKey);
			const nextKdf = createKdf();
			const wrappedKey = wrapDataKey(await deriveKey(request.nextSecret.value, nextKdf), dataKey, WRAPPED_KEY_AAD);
			const now = this.clock.now().toISOString();
			const nextFile = VaultFileSchema.parse({
				...file,
				updatedAt: now,
				keyProtection: {
					mode: "passphrase",
					kdf: nextKdf,
					wrappedKey
				}
			});
			await writeJsonAtomic(this.filePath, nextFile, this.directory);
			this.dataKey = dataKey;
			this.entries = VaultPayloadSchema.parse(JSON.parse(decryptAesGcm(dataKey, file.payload).toString("utf8"))).entries;
			this.touch();
			await this.writeMeta({
				autoLockMinutes: this.meta.autoLockMinutes,
				entryCount: this.entries.length
			});
			return;
		} catch {
			throw vaultError("PERMISSION_DENIED", "errors.vault.invalidSecret");
		}
	}
	async updateSettings(settings) {
		const parsed = VaultSettingsSchema.parse(settings);
		await this.writeMeta({
			autoLockMinutes: parsed.autoLockMinutes,
			entryCount: this.dataKey ? this.entries.length : this.meta.entryCount
		});
		if (this.dataKey) this.touch();
		return this.getState();
	}
	async persist() {
		if (!this.dataKey) throw vaultError("PERMISSION_DENIED", "errors.vault.locked");
		const file = await this.readVaultFile();
		const payload = encryptAesGcm(this.dataKey, JSON.stringify({
			schemaVersion: 1,
			entries: this.entries
		}), PAYLOAD_AAD);
		const nextFile = VaultFileSchema.parse({
			...file,
			updatedAt: this.clock.now().toISOString(),
			payload
		});
		await writeJsonAtomic(this.filePath, nextFile, this.directory);
		await this.writeMeta({
			autoLockMinutes: this.meta.autoLockMinutes,
			entryCount: this.entries.length
		});
	}
	async readVaultFile() {
		const raw = await readJsonFile(this.filePath, brand.security.maxVaultBytes);
		if (raw === null) throw vaultError("NOT_FOUND", "errors.vault.notInitialized");
		const parsed = VaultFileSchema.safeParse(raw);
		if (!parsed.success) throw vaultError("VALIDATION", "errors.vault.invalidFile");
		return parsed.data;
	}
	async readMeta() {
		try {
			const raw = await readJsonFile(this.metaPath, 65536);
			if (raw === null) return this.meta;
			const parsed = VaultMetaSchema.safeParse(raw);
			this.meta = parsed.success ? parsed.data : this.meta;
		} catch {}
		return this.meta;
	}
	async writeMeta(meta) {
		this.meta = VaultMetaSchema.parse(meta);
		await writeJsonAtomic(this.metaPath, this.meta, this.directory);
	}
	async fileExists() {
		try {
			return (await (0, node_fs_promises.stat)(this.filePath)).isFile();
		} catch {
			return false;
		}
	}
	assertUnlocked() {
		if (!this.dataKey) throw vaultError("PERMISSION_DENIED", "errors.vault.locked");
	}
	touch() {
		this.lastActivityAt = this.clock.now().getTime();
		if (!this.timer) {
			this.timer = setInterval(() => this.checkAutoLock(), this.autoLockCheckMs);
			this.timer.unref?.();
		}
	}
	checkAutoLock() {
		if (!this.dataKey) return;
		if (this.clock.now().getTime() - this.lastActivityAt >= this.meta.autoLockMinutes * 6e4) this.clearKey();
	}
	clearKey() {
		this.dataKey = null;
		this.entries = [];
		this.lastActivityAt = 0;
		if (this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}
};
// src/main/window.ts
function createMainWindow(options) {
	const window = new electron.BrowserWindow({
		width: 1280,
		height: 820,
		minWidth: 980,
		minHeight: 640,
		show: false,
		backgroundColor: brand.colors.background,
		title: brand.name,
		autoHideMenuBar: true,
		webPreferences: {
			preload: options.preloadPath,
			contextIsolation: true,
			nodeIntegration: false,
			nodeIntegrationInWorker: false,
			nodeIntegrationInSubFrames: false,
			sandbox: true,
			webSecurity: true,
			allowRunningInsecureContent: false,
			webviewTag: false,
			navigateOnDragDrop: false,
			spellcheck: false,
			devTools: options.isDev
		}
	});
	window.once("ready-to-show", () => {
		if (!options.startHidden) window.show();
	});
	window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
	window.webContents.on("will-navigate", (event) => {
		event.preventDefault();
	});
	window.webContents.on("will-redirect", (event) => {
		event.preventDefault();
	});
	window.webContents.on("will-attach-webview", (event) => {
		event.preventDefault();
	});
	if (options.isDev && options.devUrl) window.loadURL(options.devUrl).catch(() => void 0);
	else window.loadFile(options.rendererIndexPath).catch(() => void 0);
	window.on("closed", options.onClosed);
	return window;
}
// src/main/index.ts
/**
* MAIN NÃO ELEVADO.
* O helper privilegiado é um processo Node separado (out/helper/helper.cjs),
* iniciado sob demanda e atrás de UAC. O renderer só envia IDs de tweaks e
* opções validadas; ele nunca recebe comandos nem acesso ao helper.
*/
electron.app.enableSandbox();
var rendererDevUrl = process.env["ELECTRON_RENDERER_URL"] ?? null;
var isDev = !electron.app.isPackaged && Boolean(rendererDevUrl);
var isPortable = Boolean(process.env["PORTABLE_EXECUTABLE_DIR"]);
var rendererIndexPath = node_path.default.join(__dirname, "../renderer/index.html");
var preloadPath = node_path.default.join(__dirname, "../preload/index.js");
function findProtocolUrl(argv) {
	return argv.find((argument) => argument.startsWith(`${brand.protocol}://`)) ?? null;
}
async function showSaveFileDialog(defaultFileName) {
	const options = {
		title: "Salvar arquivo do PostFormat",
		defaultPath: node_path.default.join(electron.app.getPath("documents"), defaultFileName),
		filters: [{
			name: "JSON PostFormat",
			extensions: ["json"]
		}],
		properties: ["createDirectory", "showOverwriteConfirmation"]
	};
	const result = mainWindow ? await electron.dialog.showSaveDialog(mainWindow, options) : await electron.dialog.showSaveDialog(options);
	return result.canceled || !result.filePath ? null : result.filePath;
}
async function showOpenProfileDialog() {
	const options = {
		title: "Abrir perfil exportado do PostFormat",
		filters: [{
			name: "Perfil PostFormat",
			extensions: ["json"]
		}],
		properties: ["openFile"]
	};
	const result = mainWindow ? await electron.dialog.showOpenDialog(mainWindow, options) : await electron.dialog.showOpenDialog(options);
	return result.canceled ? null : result.filePaths[0] ?? null;
}
function registerPostFormatProtocol() {
	if (process.env["POSTFORMAT_SKIP_PROTOCOL_REGISTRATION"] === "1") return;
	if (isPortable) return;
	if (!electron.app.isPackaged) {
		if (process.env["POSTFORMAT_DEV_PROTOCOL"] !== "1" || !process.argv[1]) return;
		electron.app.setAsDefaultProtocolClient(brand.protocol, process.execPath, [node_path.default.resolve(process.argv[1])]);
		return;
	}
	electron.app.setAsDefaultProtocolClient(brand.protocol);
}
async function handleProtocolUrl(url) {
	if (!authService) {
		pendingProtocolUrl = url;
		return;
	}
	try {
		if (await authService.handleCallback(url)) showMainWindow();
	} catch {
		logger?.warn("auth.protocol_callback_failed");
	}
}
var mainWindow = null;
var logger = null;
var settings = null;
var helperClient = null;
var trayManager = null;
var overlayService = null;
var gameBoosterService = null;
var maintenanceService = null;
var profileService = null;
var authService = null;
var updateService = null;
var pendingProtocolUrl = null;
var quitting = false;
function hardenSession() {
	const csp = buildContentSecurityPolicy({
		dev: isDev,
		connectOrigins: brand.supabase.enabled && brand.supabase.url ? [brand.supabase.url] : []
	});
	const defaultSession = electron.session.defaultSession;
	defaultSession.webRequest.onHeadersReceived((details, callback) => {
		callback({ responseHeaders: {
			...details.responseHeaders,
			"Content-Security-Policy": [csp],
			"X-Content-Type-Options": ["nosniff"],
			"Referrer-Policy": ["no-referrer"],
			"Permissions-Policy": ["camera=(), microphone=(), geolocation=(), usb=(), serial=(), hid=()"]
		} });
	});
	defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
		callback(false);
	});
	defaultSession.setPermissionCheckHandler(() => false);
	defaultSession.setDevicePermissionHandler(() => false);
	defaultSession.on("will-download", (event) => {
		event.preventDefault();
	});
}
function trustedRendererContext() {
	return {
		getMainWindow: () => mainWindow,
		getOverlayWindow: () => overlayService?.getWindow() ?? null,
		isDev,
		devUrl: rendererDevUrl,
		rendererIndexPath
	};
}
function showMainWindow() {
	createWindow(true);
}
function createWindow(forceVisible = false) {
	if (mainWindow && !mainWindow.isDestroyed()) {
		if (mainWindow.isMinimized()) mainWindow.restore();
		mainWindow.show();
		mainWindow.focus();
		return;
	}
	const traySettings = settings?.getTraySettings();
	const startHidden = !forceVisible && Boolean(traySettings?.enabled && traySettings.startMinimized);
	const window = createMainWindow({
		preloadPath,
		rendererIndexPath,
		devUrl: rendererDevUrl,
		isDev,
		startHidden,
		onClosed: () => {
			mainWindow = null;
		}
	});
	window.on("minimize", () => {
		if (quitting) return;
		const current = settings?.getTraySettings();
		if (current?.enabled && current.minimizeToTray) window.hide();
	});
	window.on("close", (event) => {
		if (quitting) return;
		const current = settings?.getTraySettings();
		if (current?.enabled && current.closeToTray) {
			event.preventDefault();
			window.hide();
		}
	});
	mainWindow = window;
	logger?.info("app.window_created", { startHidden });
}
async function start() {
	logger = new RotatingLogger({ directory: node_path.default.join(electron.app.getPath("userData"), "logs") });
	logger.info("app.start", {
		version: electron.app.getVersion(),
		isPackaged: electron.app.isPackaged
	});
	hardenSession();
	settings = new SettingsService(resolveInitialLocale(electron.app.getLocale()));
	helperClient = new HelperClient({
		logger,
		userDataPath: electron.app.getPath("userData"),
		resourcesPath: process.resourcesPath,
		appPath: electron.app.getAppPath(),
		isPackaged: electron.app.isPackaged,
		appVersion: electron.app.getVersion()
	});
	const localReadExecutor = new NodeCommandExecutor({
		mode: "real",
		allowElevation: false
	});
	const runtimeClock = { now: () => /* @__PURE__ */ new Date() };
	const authGateway = new SupabaseAuthGateway({
		supabaseUrl: brand.supabase.url,
		anonKey: brand.supabase.anonKey,
		clock: runtimeClock,
		timeoutMs: 6e3
	});
	const auth = new DefaultAuthService({
		userDataPath: electron.app.getPath("userData"),
		supabaseUrl: brand.supabase.url,
		supabaseEnabled: brand.supabase.enabled,
		discordFeatureEnabled: brand.features.discordLogin,
		cloudFeatureEnabled: brand.features.cloudSync,
		portable: isPortable,
		redirectUrl: `${brand.protocol}://auth/callback`,
		gateway: authGateway,
		safeStorage: electronSafeStorage,
		openExternal: (url) => electron.shell.openExternal(url),
		saveFile: async (defaultFileName) => await showSaveFileDialog(defaultFileName),
		clock: runtimeClock,
		logger
	});
	authService = auth;
	if (pendingProtocolUrl) {
		const initialProtocolUrl = pendingProtocolUrl;
		pendingProtocolUrl = null;
		handleProtocolUrl(initialProtocolUrl);
	}
	const hardware = createHardwareService({
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger
	});
	const compatibility = new HardwareCompatibilityEvaluator({ hardware });
	const catalog = createCatalogService({
		url: brand.catalog.url,
		publicKeys: brand.catalog.publicKeys,
		maxBytes: brand.catalog.maxBytes,
		maxAgeHours: brand.catalog.maxAgeHours,
		enforceAntiRollback: brand.catalog.enforceAntiRollback,
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		http: new NodeCatalogHttpClient(),
		clock: runtimeClock,
		logger
	});
	try {
		await catalog.initialize();
	} catch {
		logger.warn("catalog.initialize_failed");
	}
	const activeCatalog = catalog.getPayload();
	const tweakEngine = createTweakEngine({
		helper: helperClient,
		logger,
		userDataPath: electron.app.getPath("userData"),
		documentsPath: electron.app.getPath("documents"),
		appVersion: electron.app.getVersion(),
		compatibility,
		definitions: activeCatalog.tweaks,
		killedTweaks: activeCatalog.killedTweaks
	});
	catalog.setUpdateListener((payload) => {
		tweakEngine.setCatalog(payload.tweaks, payload.killedTweaks);
	});
	const recommendation = createRecommendationService({
		hardware,
		tweaks: tweakEngine,
		executor: localReadExecutor,
		clock: runtimeClock,
		logger
	});
	const latency = createLatencyService({
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock
	});
	const overlayMetrics = new OverlayMetricsService({
		executor: localReadExecutor,
		latency,
		clock: runtimeClock
	});
	const overlay = new OverlayService({
		settings,
		preloadPath,
		rendererIndexPath,
		devUrl: rendererDevUrl,
		isDev,
		logger
	});
	const processes = new DefaultProcessService({
		executor: localReadExecutor,
		logger
	});
	const health = new DefaultHealthService({
		executor: localReadExecutor,
		hardware,
		documentsPath: electron.app.getPath("documents"),
		clock: runtimeClock,
		listProcesses: () => processes.list(),
		logger
	});
	const storage = new DefaultStorageService({
		executor: localReadExecutor,
		hardware,
		clock: runtimeClock,
		logger
	});
	const dialogs = new DefaultDialogService({ getMainWindow: () => mainWindow });
	const winget = new DefaultWingetService({
		executor: localReadExecutor,
		logger,
		clock: runtimeClock
	});
	const peripherals = new DefaultPeripheralService({
		userDataPath: electron.app.getPath("userData"),
		hardware,
		winget,
		openExternal: (url) => electron.shell.openExternal(url),
		clock: runtimeClock,
		logger
	});
	const uninstaller = new DefaultUninstallerService({
		executor: localReadExecutor,
		winget,
		documentsPath: electron.app.getPath("documents"),
		clock: runtimeClock,
		logger
	});
	const gameLibrary = new DefaultGameLibrary({
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger
	});
	const gameBooster = new DefaultGameBoosterService({
		library: gameLibrary,
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger,
		overlay,
		overlayMetrics,
		autoStart: true
	});
	gameBoosterService = gameBooster;
	const automation = new DefaultAutomationService({
		userDataPath: electron.app.getPath("userData"),
		hardware,
		gameBooster,
		executor: localReadExecutor,
		clock: runtimeClock,
		logger
	});
	const saves = new DefaultSavesService({
		userDataPath: electron.app.getPath("userData"),
		documentsPath: electron.app.getPath("documents"),
		games: gameLibrary,
		clock: runtimeClock,
		logger
	});
	const backup = new DefaultBackupService({
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		saves,
		clock: runtimeClock,
		logger
	});
	const vault = new DefaultVaultService({
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock
	});
	const checklist = new DefaultChecklistService({
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock
	});
	const restore = new DefaultRestoreService({
		userDataPath: electron.app.getPath("userData"),
		documentsPath: electron.app.getPath("documents"),
		winget,
		peripherals,
		backup,
		tweaks: tweakEngine,
		clock: runtimeClock,
		logger
	});
	const maintenance = new DefaultMaintenanceService({
		userDataPath: electron.app.getPath("userData"),
		tweaks: tweakEngine,
		storage,
		health,
		winget,
		clock: runtimeClock,
		notify: (notification) => {
			if (gameBooster.areNotificationsMuted()) return false;
			if (!electron.Notification.isSupported()) return false;
			new electron.Notification({
				title: notification.title,
				body: notification.body
			}).show();
			return true;
		},
		isGameActive: () => gameBooster.isMaintenancePaused(),
		logger,
		autoStart: true
	});
	maintenanceService = maintenance;
	const mascot = new DefaultMascotService({
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger,
		getHealthAlertCount: async () => (await health.getOverview()).alerts.length,
		getBackupCount: async () => (await backup.getHistory()).length
	});
	const achievements = new DefaultAchievementService({
		userDataPath: electron.app.getPath("userData"),
		mascot,
		clock: runtimeClock,
		logger
	});
	const profile = new DefaultProfileService({
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		safeStorage: electronSafeStorage,
		auth: { getOwner: () => auth.getOwner() },
		mascot: {
			getState: () => mascot.getProfileState(),
			replaceState: (state) => mascot.replaceProfileState(state)
		},
		achievements: {
			getProgress: () => achievements.getProgress(),
			replaceProgress: (progress) => achievements.replaceProgress(progress)
		},
		pickProfileFile: async () => await showOpenProfileDialog(),
		saveProfileFile: async (defaultFileName) => await showSaveFileDialog(defaultFileName),
		clock: runtimeClock,
		logger
	});
	profileService = profile;
	const cloud = new DefaultCloudService({
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		rest: new SupabaseCloudRest({
			supabaseUrl: brand.supabase.url,
			anonKey: brand.supabase.anonKey
		}),
		auth: {
			getAuthUser: () => auth.getAuthUser(),
			getAccessToken: () => auth.getAccessToken()
		},
		profile: {
			getActiveProfile: () => profile.getActiveProfile(),
			importRemoteProfile: (candidate, mode) => profile.importRemoteProfile(candidate, mode),
			sanitizeForTransfer: (candidate) => profile.sanitizeForTransfer(candidate)
		},
		cloudFeatureEnabled: brand.features.cloudSync,
		supabaseEnabled: brand.supabase.enabled,
		clock: runtimeClock,
		logger
	});
	auth.setAccountDataPort({
		exportAccountData: () => profile.exportAccountData(),
		deleteAllLocalData: () => profile.deleteAllLocalData()
	});
	auth.setCloudDataPort({
		wipeAccountData: () => cloud.wipeCloud(),
		clearSensitiveSession: () => cloud.clearSensitiveSession()
	});
	const tray = new TrayManager({
		getMainWindow: () => mainWindow,
		showMainWindow,
		onQuit: () => electron.app.quit(),
		settings,
		logger
	});
	overlayService = overlay;
	trayManager = tray;
	const appUpdateYaml = electron.app.isPackaged ? await (0, node_fs_promises.readFile)(node_path.default.join(process.resourcesPath, "app-update.yml"), "utf8").catch(() => null) : null;
	const updateAvailability = resolveUpdateAvailability({
		isPackaged: electron.app.isPackaged,
		isPortable,
		enabled: brand.update.enabled,
		owner: brand.update.owner,
		repo: brand.update.repo,
		requireSignedUpdates: brand.update.requireSignedUpdates,
		appUpdateYaml
	});
	let updateAdapter = null;
	if (updateAvailability.ready) try {
		const { ElectronUpdaterAdapter: Adapter } = await Promise.resolve().then(() => require("./chunks/electronUpdaterAdapter-DMwYJ-UF.js"));
		updateAdapter = new Adapter({
			owner: updateAvailability.owner,
			repo: updateAvailability.repo,
			logger
		});
	} catch {
		logger.warn("update.adapter_init_failed");
	}
	const updates = new DefaultUpdateService({
		currentVersion: electron.app.getVersion(),
		availability: updateAvailability,
		adapter: updateAdapter,
		clock: runtimeClock,
		logger
	});
	updateService = updates;
	const releaseSite = brand.links.website.trim();
	const releaseFeedUrl = releaseSite.startsWith("https://") ? new URL("/releases/latest.json", releaseSite).toString() : null;
	const releaseFeed = new DefaultReleaseFeedService({
		currentVersion: electron.app.getVersion(),
		siteUrl: releaseSite.startsWith("https://") ? releaseSite : null,
		feedUrl: releaseFeedUrl,
		clock: runtimeClock,
		logger
	});
	registerIpcHandlers({
		trustedRenderer: trustedRendererContext(),
		logger,
		settings,
		helper: helperClient,
		tweaks: tweakEngine,
		hardware,
		recommendation,
		latency,
		catalog,
		tray,
		overlay,
		overlayMetrics,
		dialogs,
		winget,
		peripherals,
		backup,
		games: gameLibrary,
		saves,
		vault,
		checklist,
		restore,
		health,
		processes,
		storage,
		uninstaller,
		maintenance,
		gameBooster,
		automation,
		mascot,
		achievements,
		profile,
		auth,
		cloud,
		updates,
		release: releaseFeed,
		showMainWindow
	});
	if (electron.app.isPackaged) electron.Menu.setApplicationMenu(null);
	createWindow();
	tray.apply();
	overlay.initialize();
	catalog.refresh().catch(() => void 0);
}
if (!electron.app.requestSingleInstanceLock()) electron.app.quit();
else {
	electron.app.setAppUserModelId(brand.appId);
	registerPostFormatProtocol();
	pendingProtocolUrl = findProtocolUrl(process.argv);
	electron.app.on("second-instance", (_event, argv) => {
		const protocolUrl = findProtocolUrl(argv);
		if (protocolUrl) handleProtocolUrl(protocolUrl);
		showMainWindow();
	});
	electron.app.on("open-url", (event, url) => {
		event.preventDefault();
		handleProtocolUrl(url);
	});
	electron.app.on("web-contents-created", (_event, contents) => {
		contents.setWindowOpenHandler(() => ({ action: "deny" }));
		contents.on("will-attach-webview", (event) => {
			event.preventDefault();
		});
	});
	electron.app.whenReady().then(start).catch(() => {
		electron.app.quit();
	});
	electron.app.on("activate", () => {
		showMainWindow();
	});
	electron.app.on("window-all-closed", () => {
		if (quitting) return;
		if (process.platform !== "darwin") electron.app.quit();
	});
	electron.app.on("before-quit", (event) => {
		if (quitting) return;
		event.preventDefault();
		quitting = true;
		(async () => {
			maintenanceService?.dispose();
			profileService?.dispose();
			updateService?.dispose();
			try {
				await gameBoosterService?.dispose();
			} catch {}
			try {
				overlayService?.dispose();
			} catch {}
			try {
				trayManager?.destroy();
			} catch {}
			try {
				await helperClient?.shutdown();
			} catch {}
			try {
				await logger?.flush();
			} catch {}
			electron.app.quit();
		})();
	});
}

