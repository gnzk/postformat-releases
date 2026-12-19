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
