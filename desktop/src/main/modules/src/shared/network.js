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
