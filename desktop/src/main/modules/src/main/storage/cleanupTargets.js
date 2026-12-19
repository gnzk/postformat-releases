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
