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
