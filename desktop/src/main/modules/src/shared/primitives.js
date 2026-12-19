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
