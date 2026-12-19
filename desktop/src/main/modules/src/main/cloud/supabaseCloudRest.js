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
