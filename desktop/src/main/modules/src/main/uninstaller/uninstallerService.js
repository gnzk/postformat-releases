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
