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
