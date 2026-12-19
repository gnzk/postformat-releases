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
