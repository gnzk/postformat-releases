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
