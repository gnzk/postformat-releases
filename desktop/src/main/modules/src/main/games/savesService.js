// src/main/games/savesService.ts
var LAST_SCAN_FILE = "last-scan.json";
var LAST_SCAN_MAX_BYTES = 4194304;
var MAX_SCAN_FILES = 5e4;
var MAX_SCAN_DEPTH = 32;
var LastScanSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	capturedAt: zod.z.string(),
	saves: zod.z.array(DiscoveredSaveSchema).max(5e3)
}).strict();
function expandTemplate(template, documentsPath) {
	const home = node_os.default.homedir();
	const replacements = {
		"%USERPROFILE%": home,
		"%APPDATA%": process.env["APPDATA"] ?? node_path.default.join(home, "AppData", "Roaming"),
		"%LOCALAPPDATA%": process.env["LOCALAPPDATA"] ?? node_path.default.join(home, "AppData", "Local"),
		"%DOCUMENTS%": documentsPath,
		"%SAVEDGAMES%": node_path.default.join(home, "Saved Games")
	};
	let expanded = template;
	for (const [token, value] of Object.entries(replacements)) expanded = expanded.replace(new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), value);
	expanded = expanded.replace(/\//g, node_path.default.sep);
	const normalized = node_path.default.win32.normalize(expanded);
	if (!WindowsAbsolutePathSchema.safeParse(normalized).success) return null;
	return normalized;
}
async function directorySize(targetPath) {
	let total = 0;
	let visited = 0;
	const walk = async (current, depth) => {
		if (visited >= MAX_SCAN_FILES || depth > MAX_SCAN_DEPTH) return;
		let info;
		try {
			info = await (0, node_fs_promises.lstat)(current);
		} catch {
			return;
		}
		if (info.isSymbolicLink()) return;
		if (info.isFile()) {
			visited += 1;
			total += info.size;
			return;
		}
		if (!info.isDirectory()) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(current, { withFileTypes: true });
		} catch {
			return;
		}
		for (const entry of entries) {
			if (visited >= MAX_SCAN_FILES) return;
			if (entry.isSymbolicLink()) continue;
			await walk(node_path.default.join(current, entry.name), depth + 1);
		}
	};
	try {
		await walk(targetPath, 0);
		return total;
	} catch {
		return null;
	}
}
var DefaultSavesService = class {
	directory;
	filePath;
	documentsPath;
	games;
	clock;
	logger;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "saves");
		this.filePath = node_path.default.join(this.directory, LAST_SCAN_FILE);
		this.documentsPath = options.documentsPath;
		this.games = options.games;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async getManifest(_forceRefresh = false) {
		return buildSaveManifest(this.clock.now());
	}
	async detectForGames(gameIds) {
		const selected = new Set(gameIds);
		const library = await this.games.getLibrary();
		const saves = [];
		const seen = /* @__PURE__ */ new Set();
		for (const game of library) {
			if (!selected.has(game.id)) continue;
			const match = /^steam-(\d{1,12})$/.exec(game.id);
			if (!match?.[1]) continue;
			const manifestGame = findSaveGameBySteamAppId(match[1]);
			if (!manifestGame || seen.has(manifestGame.gameId)) continue;
			seen.add(manifestGame.gameId);
			const locations = [];
			for (const location of manifestGame.locations) {
				const expanded = expandTemplate(location.pathTemplate, this.documentsPath);
				if (!expanded) continue;
				let exists = false;
				try {
					const info = await (0, node_fs_promises.lstat)(expanded);
					exists = info.isDirectory() || info.isFile();
				} catch {
					exists = false;
				}
				locations.push({
					path: expanded,
					kind: location.kind,
					exists,
					totalBytes: exists ? await directorySize(expanded) : null
				});
			}
			const parsed = DiscoveredSaveSchema.safeParse({
				gameId: manifestGame.gameId,
				gameName: manifestGame.name,
				locations,
				selectedByDefault: locations.some((location) => location.exists)
			});
			if (parsed.success) saves.push(parsed.data);
		}
		await this.writeLastScan(saves);
		return saves;
	}
	async getLastDetected() {
		try {
			const raw = await readJsonFile(this.filePath, LAST_SCAN_MAX_BYTES);
			if (raw === null) return [];
			const parsed = LastScanSchema.safeParse(raw);
			return parsed.success ? parsed.data.saves : [];
		} catch {
			return [];
		}
	}
	async writeLastScan(saves) {
		const value = {
			schemaVersion: 1,
			capturedAt: this.clock.now().toISOString(),
			saves
		};
		try {
			await writeJsonAtomic(this.filePath, value, this.directory);
		} catch {
			this.logger?.warn("saves.last_scan_write_failed");
		}
	}
};
