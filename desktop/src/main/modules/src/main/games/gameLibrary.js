// src/main/games/gameLibrary.ts
var LIBRARY_FILE = "library.json";
var LIBRARY_MAX_BYTES = 4194304;
var LibraryFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	scannedAt: zod.z.string().optional(),
	games: zod.z.array(GameSchema).max(2e3)
}).strict();
var DefaultGameLibrary = class {
	directory;
	filePath;
	context;
	clock;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "games");
		this.filePath = node_path.default.join(this.directory, LIBRARY_FILE);
		this.context = {
			executor: options.executor,
			...options.logger ? { logger: options.logger } : {}
		};
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async scan() {
		const manual = (await this.readLibrary()).games.filter((game) => game.launcher === "manual");
		const scanned = await scanLaunchers(this.context);
		const byId = /* @__PURE__ */ new Map();
		for (const game of manual) byId.set(game.id, game);
		for (const game of scanned.games) byId.set(game.id, game);
		const games = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
		const launchers = [...scanned.launchers, LauncherAvailabilitySchema.parse({
			launcher: "manual",
			detected: manual.length > 0,
			gamesFound: manual.length
		})];
		await this.writeLibrary({
			schemaVersion: 1,
			scannedAt: this.clock.now().toISOString(),
			games
		});
		return GameLibraryScanResultSchema.parse({
			games,
			launchers,
			scannedAt: this.clock.now().toISOString(),
			warnings: scanned.warnings
		});
	}
	async getLibrary() {
		return (await this.readLibrary()).games;
	}
	async addManual(rawInput) {
		const input = ManualGameInputSchema.parse(rawInput);
		const library = await this.readLibrary();
		const game = GameSchema.parse({
			id: `manual-${(0, node_crypto.randomUUID)()}`,
			name: input.name,
			launcher: "manual",
			installed: true,
			...input.installPath ? { installPath: input.installPath } : {},
			executableName: input.executableName,
			...input.coverUrl ? { coverUrl: input.coverUrl } : {},
			profileId: null
		});
		await this.writeLibrary({
			...library,
			games: [...library.games, game]
		});
		return game;
	}
	async removeGame(gameId) {
		const library = await this.readLibrary();
		const next = library.games.filter((game) => game.id !== gameId);
		if (next.length === library.games.length) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.games.notFound",
			retryable: false
		}));
		await this.writeLibrary({
			...library,
			games: next
		});
	}
	async readLibrary() {
		try {
			const raw = await readJsonFile(this.filePath, LIBRARY_MAX_BYTES);
			if (raw === null) return {
				schemaVersion: 1,
				games: []
			};
			const parsed = LibraryFileSchema.safeParse(raw);
			return parsed.success ? parsed.data : {
				schemaVersion: 1,
				games: []
			};
		} catch {
			return {
				schemaVersion: 1,
				games: []
			};
		}
	}
	async writeLibrary(library) {
		await writeJsonAtomic(this.filePath, LibraryFileSchema.parse(library), this.directory);
	}
};
var BUILT_IN_SAVE_GAMES = Object.freeze([
	{
		gameId: "steam-1091500",
		steamAppId: "1091500",
		name: "Cyberpunk 2077",
		locations: [{
			pathTemplate: "%USERPROFILE%/Saved Games/CD Projekt Red/Cyberpunk 2077",
			kind: "save"
		}, {
			pathTemplate: "%LOCALAPPDATA%/CD Projekt Red/Cyberpunk 2077",
			kind: "config"
		}]
	},
	{
		gameId: "steam-1245620",
		steamAppId: "1245620",
		name: "Elden Ring",
		locations: [{
			pathTemplate: "%APPDATA%/EldenRing",
			kind: "save"
		}]
	},
	{
		gameId: "steam-413150",
		steamAppId: "413150",
		name: "Stardew Valley",
		locations: [{
			pathTemplate: "%APPDATA%/StardewValley/Saves",
			kind: "save"
		}]
	},
	{
		gameId: "steam-489830",
		steamAppId: "489830",
		name: "The Elder Scrolls V: Skyrim Special Edition",
		locations: [{
			pathTemplate: "%DOCUMENTS%/My Games/Skyrim Special Edition",
			kind: "save"
		}]
	},
	{
		gameId: "steam-377160",
		steamAppId: "377160",
		name: "Fallout 4",
		locations: [{
			pathTemplate: "%DOCUMENTS%/My Games/Fallout4",
			kind: "save"
		}]
	},
	{
		gameId: "steam-292030",
		steamAppId: "292030",
		name: "The Witcher 3: Wild Hunt",
		locations: [{
			pathTemplate: "%DOCUMENTS%/The Witcher 3",
			kind: "save"
		}]
	},
	{
		gameId: "steam-1086940",
		steamAppId: "1086940",
		name: "Baldur's Gate 3",
		locations: [{
			pathTemplate: "%LOCALAPPDATA%/Larian Studios/Baldur's Gate 3",
			kind: "save"
		}]
	},
	{
		gameId: "steam-271590",
		steamAppId: "271590",
		name: "Grand Theft Auto V",
		locations: [{
			pathTemplate: "%DOCUMENTS%/Rockstar Games/GTA V",
			kind: "save"
		}]
	},
	{
		gameId: "steam-1145360",
		steamAppId: "1145360",
		name: "Hades",
		locations: [{
			pathTemplate: "%USERPROFILE%/Saved Games/Hades",
			kind: "save"
		}]
	},
	{
		gameId: "steam-367520",
		steamAppId: "367520",
		name: "Hollow Knight",
		locations: [{
			pathTemplate: "%USERPROFILE%/AppData/LocalLow/Team Cherry/Hollow Knight",
			kind: "save"
		}]
	},
	{
		gameId: "steam-105600",
		steamAppId: "105600",
		name: "Terraria",
		locations: [{
			pathTemplate: "%DOCUMENTS%/My Games/Terraria",
			kind: "save"
		}]
	},
	{
		gameId: "steam-1174180",
		steamAppId: "1174180",
		name: "Red Dead Redemption 2",
		locations: [{
			pathTemplate: "%DOCUMENTS%/Rockstar Games/Red Dead Redemption 2",
			kind: "save"
		}]
	}
].map((game) => SaveManifestGameSchema.parse({
	gameId: game.gameId,
	name: game.name,
	steamAppId: game.steamAppId,
	locations: game.locations.map((location) => ({ ...location }))
})));
function buildSaveManifest(now) {
	return SaveManifestSchema.parse({
		schemaVersion: 1,
		source: "ludusavi",
		sourceVersion: "subset-2026-10",
		fetchedAt: now.toISOString(),
		games: BUILT_IN_SAVE_GAMES
	});
}
function findSaveGameBySteamAppId(steamAppId) {
	return BUILT_IN_SAVE_GAMES.find((game) => game.steamAppId === steamAppId) ?? null;
}
