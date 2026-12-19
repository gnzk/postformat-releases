// src/main/games/launchers.ts
var MAX_STEAM_MANIFESTS = 2e3;
var MAX_EPIC_MANIFESTS = 1e3;
var MAX_METADATA_BYTES = 1048576;
function sanitizeGameId(prefix, raw) {
	let candidate = `${prefix}-${raw.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || (0, node_crypto.createHash)("sha256").update(raw).digest("hex").slice(0, 16)}`;
	candidate = candidate.slice(0, 240);
	if (GameSchema.shape.id.safeParse(candidate).success) return candidate;
	return `${prefix}-${(0, node_crypto.createHash)("sha256").update(raw).digest("hex").slice(0, 24)}`;
}
async function pathExists(targetPath) {
	try {
		return (await (0, node_fs_promises.lstat)(targetPath)).isDirectory();
	} catch {
		return false;
	}
}
async function readText(filePath) {
	try {
		const info = await (0, node_fs_promises.lstat)(filePath);
		if (!info.isFile() || info.size > MAX_METADATA_BYTES) return null;
		return await (0, node_fs_promises.readFile)(filePath, "utf8");
	} catch {
		return null;
	}
}
async function findSteamRoot(executor) {
	try {
		const result = await executor.run({
			executable: "reg.exe",
			args: [
				"query",
				"HKCU\\Software\\Valve\\Steam",
				"/v",
				"SteamPath"
			],
			purpose: "games.steam.path",
			requiresElevation: false,
			timeoutMs: 15e3,
			sensitiveOutput: true,
			env: {}
		});
		if (result.exitCode === 0) {
			const candidate = /SteamPath\s+REG_SZ\s+(.+)\s*$/im.exec(result.stdout)?.[1]?.trim().replace(/\//g, "\\");
			if (candidate && await pathExists(candidate)) return candidate;
		}
	} catch {}
	const fallbacks = [
		"C:\\Program Files (x86)\\Steam",
		"C:\\Program Files\\Steam",
		process.env["LOCALAPPDATA"] ? node_path.default.join(process.env["LOCALAPPDATA"], "Steam") : null
	].filter((value) => Boolean(value));
	for (const candidate of fallbacks) if (await pathExists(candidate)) return candidate;
	return null;
}
function parseSteamLibraryPaths(vdf, steamRoot) {
	const paths = /* @__PURE__ */ new Set([steamRoot]);
	const matches = vdf.matchAll(/"path"\s+"([^"]+)"/gi);
	for (const match of matches) {
		const raw = match[1]?.replace(/\\\\/g, "\\");
		if (raw) paths.add(raw);
	}
	return [...paths];
}
function parseAcf(content) {
	const values = {};
	const matches = content.matchAll(/"([^"]+)"\s+"([^"]*)"/g);
	for (const match of matches) {
		const key = match[1];
		const value = match[2];
		if (key && value !== void 0) values[key] = value;
	}
	return values;
}
async function scanSteam(context) {
	const root = await findSteamRoot(context.executor);
	if (!root) return {
		games: [],
		detected: false,
		warnings: []
	};
	const warnings = [];
	const libraryText = await readText(node_path.default.join(root, "steamapps", "libraryfolders.vdf"));
	const libraries = libraryText ? parseSteamLibraryPaths(libraryText, root) : [root];
	const games = [];
	for (const library of libraries) {
		const steamApps = node_path.default.join(library, "steamapps");
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(steamApps, { withFileTypes: true });
		} catch {
			continue;
		}
		const manifests = entries.filter((entry) => entry.isFile() && /^appmanifest_\d+\.acf$/i.test(entry.name)).slice(0, MAX_STEAM_MANIFESTS);
		for (const manifest of manifests) {
			const content = await readText(node_path.default.join(steamApps, manifest.name));
			if (!content) continue;
			const values = parseAcf(content);
			const appId = values["appid"];
			const name = values["name"]?.trim();
			const installDir = values["installdir"];
			if (!appId || !/^\d{1,12}$/.test(appId) || !name || !installDir) continue;
			const installPath = node_path.default.join(steamApps, "common", installDir);
			if (!await pathExists(installPath)) continue;
			const lastPlayedSeconds = Number(values["LastPlayed"]);
			const parsed = GameSchema.safeParse({
				id: sanitizeGameId("steam", appId),
				name,
				launcher: "steam",
				installed: true,
				installPath,
				...Number.isFinite(lastPlayedSeconds) && lastPlayedSeconds > 0 ? { lastPlayedAt: (/* @__PURE__ */ new Date(lastPlayedSeconds * 1e3)).toISOString() } : {},
				profileId: null
			});
			if (parsed.success) games.push(parsed.data);
		}
	}
	if (games.length === 0) warnings.push("Steam encontrado, mas nenhum jogo instalado foi lido.");
	return {
		games,
		detected: true,
		warnings
	};
}
async function scanEpic(_context) {
	const programData = process.env["PROGRAMDATA"];
	if (!programData) return {
		games: [],
		detected: false,
		warnings: []
	};
	const manifestsDir = node_path.default.join(programData, "Epic", "EpicGamesLauncher", "Data", "Manifests");
	let entries;
	try {
		entries = await (0, node_fs_promises.readdir)(manifestsDir, { withFileTypes: true });
	} catch {
		return {
			games: [],
			detected: false,
			warnings: []
		};
	}
	const warnings = [];
	const games = [];
	for (const entry of entries.filter((item) => item.isFile() && item.name.toLowerCase().endsWith(".item")).slice(0, MAX_EPIC_MANIFESTS)) {
		const content = await readText(node_path.default.join(manifestsDir, entry.name));
		if (!content) continue;
		let manifest;
		try {
			manifest = JSON.parse(content);
		} catch {
			continue;
		}
		const name = typeof manifest.DisplayName === "string" ? manifest.DisplayName.trim() : "";
		const installLocation = typeof manifest.InstallLocation === "string" ? manifest.InstallLocation.trim() : "";
		if (!name || !installLocation) continue;
		if (!await pathExists(installLocation)) continue;
		const rawId = typeof manifest.AppName === "string" && manifest.AppName ? manifest.AppName : typeof manifest.CatalogItemId === "string" && manifest.CatalogItemId ? manifest.CatalogItemId : entry.name;
		const parsed = GameSchema.safeParse({
			id: sanitizeGameId("epic", rawId),
			name,
			launcher: "epic",
			installed: true,
			installPath: installLocation,
			profileId: null
		});
		if (parsed.success) games.push(parsed.data);
	}
	if (games.length === 0) warnings.push("Epic Games Launcher encontrado, mas nenhum jogo instalado foi lido.");
	return {
		games,
		detected: true,
		warnings
	};
}
async function scanLaunchers(context) {
	const [steam, epic] = await Promise.all([scanSteam(context), scanEpic(context)]);
	return {
		games: [...steam.games, ...epic.games],
		launchers: [
			LauncherAvailabilitySchema.parse({
				launcher: "steam",
				detected: steam.detected,
				gamesFound: steam.games.length
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "epic",
				detected: epic.detected,
				gamesFound: epic.games.length
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "gog",
				detected: false,
				gamesFound: 0
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "battlenet",
				detected: false,
				gamesFound: 0
			}),
			LauncherAvailabilitySchema.parse({
				launcher: "xbox",
				detected: false,
				gamesFound: 0
			})
		],
		warnings: [
			...steam.warnings,
			...epic.warnings,
			...!steam.detected ? ["Steam não encontrado."] : [],
			...!epic.detected ? ["Epic Games Launcher não encontrado."] : [],
			"GOG, Battle.net e Xbox ainda não têm leitura de biblioteca nesta fase."
		].slice(0, 10)
	};
}
