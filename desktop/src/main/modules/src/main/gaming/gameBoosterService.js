// src/main/gaming/gameBoosterService.ts
var SETTINGS_FILE = "settings.json";
var PROFILES_FILE = "profiles.json";
var MAX_FILE_BYTES = 524288;
var POWER_SCHEME_GUIDS = {
	balanced: "381b4222-f694-41f0-9685-ff5bb260df2e",
	"high-performance": "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c",
	"ultimate-performance": "e9a42b02-d5df-448d-aa00-03f14749eb61"
};
var PROTECTED_CLOSE_NAMES = /* @__PURE__ */ new Set([
	"system",
	"registry",
	"smss",
	"csrss",
	"wininit",
	"services",
	"lsass",
	"winlogon",
	"dwm",
	"svchost",
	"fontdrvhost",
	"sihost",
	"ctfmon",
	"explorer",
	"electron",
	"postformat"
]);
var RUNNING_PROCESSES_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path } | Select-Object ProcessName,Path | ConvertTo-Json -Compress -Depth 3"
];
var CLOSE_PROCESS_SCRIPT = [
	"$ProgressPreference='SilentlyContinue'",
	"$name=$env:PF_NAME.ToLowerInvariant()",
	"$blocked=@('system','registry','smss','csrss','wininit','services','lsass','winlogon','dwm','svchost','fontdrvhost','sihost','ctfmon','explorer','electron','postformat')",
	"if($blocked -contains $name){exit 3}",
	"Get-Process -Name $env:PF_NAME -ErrorAction SilentlyContinue | Stop-Process -Force",
	"exit 0"
];
function boosterError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function normalizeProcessName(value) {
	return value.toLowerCase().replace(/\.exe$/i, "");
}
function isProcessForGame(process, game) {
	const processName = normalizeProcessName(process.name);
	if (game.executableName && normalizeProcessName(game.executableName) === processName) return true;
	if (game.installPath && process.path) {
		const root = node_path.default.win32.resolve(game.installPath).toLowerCase().replace(/[\\/]+$/, "");
		const candidate = node_path.default.win32.resolve(process.path).toLowerCase();
		return candidate === root || candidate.startsWith(`${root}\\`);
	}
	return false;
}
var DefaultGameBoosterService = class {
	library;
	executor;
	directory;
	settingsPath;
	profilesPath;
	clock;
	logger;
	overlay;
	overlayMetrics;
	ports;
	pollIntervalMs;
	timer = null;
	inFlight = false;
	disposed = false;
	session = null;
	settingsCache = null;
	profilesCache = null;
	constructor(options) {
		this.library = options.library;
		this.executor = options.executor;
		this.directory = node_path.default.join(options.userDataPath, "game-booster");
		this.settingsPath = node_path.default.join(this.directory, SETTINGS_FILE);
		this.profilesPath = node_path.default.join(this.directory, PROFILES_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.overlay) this.overlay = options.overlay;
		if (options.overlayMetrics) this.overlayMetrics = options.overlayMetrics;
		this.ports = options.ports ?? {};
		this.pollIntervalMs = options.pollIntervalMs ?? 12e3;
		if (options.autoStart) this.start();
	}
	start() {
		if (this.timer || this.disposed) return;
		this.timer = setInterval(() => {
			this.poll();
		}, this.pollIntervalMs);
		this.timer.unref?.();
	}
	async dispose() {
		this.disposed = true;
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
		try {
			await this.stopSession("shutdown");
		} catch {}
	}
	async getSettings() {
		if (this.settingsCache) return this.settingsCache;
		const raw = await readJsonFile(this.settingsPath, MAX_FILE_BYTES).catch(() => null);
		const parsed = GameBoosterSettingsSchema.safeParse(raw);
		this.settingsCache = parsed.success ? parsed.data : GameBoosterSettingsSchema.parse({});
		return this.settingsCache;
	}
	async saveSettings(rawSettings) {
		const settings = GameBoosterSettingsSchema.parse(rawSettings);
		await writeJsonAtomic(this.settingsPath, settings, this.directory);
		this.settingsCache = settings;
		return settings;
	}
	async getGameProfiles() {
		if (this.profilesCache) return this.profilesCache.map((profile) => ({ ...profile }));
		const raw = await readJsonFile(this.profilesPath, MAX_FILE_BYTES).catch(() => null);
		const profiles = [];
		if (raw && typeof raw === "object") {
			const record = raw;
			if (Array.isArray(record.profiles)) for (const entry of record.profiles.slice(0, 500)) {
				const parsed = GameProfileSchema.safeParse(entry);
				if (parsed.success) profiles.push(parsed.data);
			}
		}
		this.profilesCache = profiles;
		return profiles.map((profile) => ({ ...profile }));
	}
	async saveGameProfile(rawDraft, profileId) {
		const draft = GameProfileDraftSchema.parse(rawDraft);
		const profiles = await this.getGameProfiles();
		const now = this.clock.now().toISOString();
		if (profileId) {
			const validId = UuidSchema.parse(profileId);
			const index = profiles.findIndex((profile) => profile.id === validId);
			if (index < 0) throw boosterError("NOT_FOUND", "errors.gameBooster.profileNotFound");
			const current = profiles[index];
			if (!current) throw boosterError("NOT_FOUND", "errors.gameBooster.profileNotFound");
			const updated = GameProfileSchema.parse({
				...current,
				...draft,
				id: current.id,
				schemaVersion: 1,
				createdAt: current.createdAt,
				updatedAt: now
			});
			profiles[index] = updated;
			await this.persistProfiles(profiles);
			return { ...updated };
		}
		if (profiles.some((profile) => profile.gameId === draft.gameId)) throw boosterError("CONFLICT", "errors.gameBooster.profileExists");
		const profile = GameProfileSchema.parse({
			...draft,
			id: (0, node_crypto.randomUUID)(),
			schemaVersion: 1,
			createdAt: now,
			updatedAt: now
		});
		profiles.push(profile);
		await this.persistProfiles(profiles);
		return { ...profile };
	}
	async deleteGameProfile(profileId) {
		const validId = UuidSchema.parse(profileId);
		const profiles = await this.getGameProfiles();
		const next = profiles.filter((profile) => profile.id !== validId);
		if (next.length === profiles.length) throw boosterError("NOT_FOUND", "errors.gameBooster.profileNotFound");
		if (this.session?.profile.id === validId) await this.stopSession("profile-deleted");
		await this.persistProfiles(next);
	}
	async getActiveSession() {
		return this.session ? {
			...this.session.state,
			appliedActions: [...this.session.state.appliedActions]
		} : null;
	}
	async getLatestOverlayMetrics() {
		if (!this.overlayMetrics) return null;
		try {
			return await this.overlayMetrics.collect();
		} catch {
			return null;
		}
	}
	isGameActive() {
		return this.session !== null;
	}
	isMaintenancePaused() {
		return this.session?.profile.pauseMaintenance === true;
	}
	areNotificationsMuted() {
		return this.session?.profile.muteNotifications === true;
	}
	/** Público para testes e para o timer do serviço. Nunca lança. */
	async poll() {
		if (this.inFlight) return;
		this.inFlight = true;
		try {
			await this.pollInternal();
		} catch {
			this.logger?.warn("game_booster.poll_failed");
		} finally {
			this.inFlight = false;
		}
	}
	async pollInternal() {
		if (this.disposed) return;
		const settings = await this.getSettings();
		if (this.disposed) return;
		if (!settings.enabled) {
			if (this.session) await this.stopSession("disabled");
			return;
		}
		const processes = await this.listRunningProcesses();
		if (processes === null) return;
		if (this.session) {
			const game = (await this.library.getLibrary()).find((entry) => entry.id === this.session?.state.gameId);
			const profile = (await this.getGameProfiles()).find((entry) => entry.id === this.session?.profile.id);
			if (!(Boolean(game) && Boolean(profile?.enabled) && processes.some((process) => game && isProcessForGame(process, game)))) await this.stopSession("game-exited");
			return;
		}
		const [library, profiles] = await Promise.all([this.library.getLibrary(), this.getGameProfiles()]);
		const profileByGame = new Map(profiles.filter((profile) => profile.enabled).map((profile) => [profile.gameId, profile]));
		for (const game of library) {
			if (!game.installed) continue;
			const profile = profileByGame.get(game.id);
			if (!profile) continue;
			if (!processes.some((process) => isProcessForGame(process, game))) continue;
			await this.startSession(game, profile);
			return;
		}
	}
	async startSession(game, profile) {
		if (this.disposed) return;
		const appliedActions = [];
		let previousPowerScheme = null;
		let previousOverlayEnabled = null;
		if (profile.powerScheme !== "no-change") {
			const targetGuid = POWER_SCHEME_GUIDS[profile.powerScheme];
			if (targetGuid) {
				const previous = await this.getActivePowerScheme();
				if (await this.setPowerScheme(targetGuid)) {
					previousPowerScheme = previous;
					appliedActions.push(`power:${profile.powerScheme}`);
				}
			}
		}
		for (const processName of profile.closeProcessNames) {
			if (PROTECTED_CLOSE_NAMES.has(normalizeProcessName(processName))) continue;
			if (await this.closeProcess(processName)) appliedActions.push(`close:${processName.slice(0, 80)}`);
		}
		if (profile.overlayEnabled && this.overlay) try {
			const current = this.overlay.getSettings();
			if (current.acknowledgedAntiCheatNotice) {
				previousOverlayEnabled = current.enabled;
				this.overlay.updateSettings({
					...current,
					enabled: true
				});
				appliedActions.push("overlay:on");
			}
		} catch {
			this.logger?.warn("game_booster.overlay_apply_failed");
		}
		const state = {
			gameId: game.id,
			gameName: game.name,
			profileId: profile.id,
			startedAt: this.clock.now().toISOString(),
			active: true,
			appliedActions
		};
		this.session = {
			state,
			profile,
			previousPowerScheme,
			previousOverlayEnabled
		};
		this.logger?.info("game_booster.session_started", { actions: appliedActions.length });
	}
	async stopSession(reason) {
		const session = this.session;
		if (!session) return;
		if (session.previousPowerScheme) await this.setPowerScheme(session.previousPowerScheme);
		if (session.previousOverlayEnabled !== null && this.overlay) try {
			const current = this.overlay.getSettings();
			this.overlay.updateSettings({
				...current,
				enabled: session.previousOverlayEnabled
			});
		} catch {
			this.logger?.warn("game_booster.overlay_restore_failed");
		}
		this.session = null;
		this.logger?.info("game_booster.session_ended", { reason });
	}
	async listRunningProcesses() {
		if (this.ports.listRunningProcesses) return this.ports.listRunningProcesses();
		const raw = await runPowerShellJson(this.executor, RUNNING_PROCESSES_SCRIPT, "game-booster.processes", { timeoutMs: 3e4 }).catch(() => null);
		if (raw === null) return null;
		const snapshots = [];
		for (const record of asRecordArray(raw)) {
			const name = textValue(record["ProcessName"], 160);
			if (!name) continue;
			const processPath = textValue(record["Path"], 4096);
			snapshots.push({
				name,
				path: processPath
			});
		}
		return snapshots;
	}
	async getActivePowerScheme() {
		if (this.ports.getActivePowerScheme) return this.ports.getActivePowerScheme();
		try {
			return (await this.executor.run({
				executable: "powercfg.exe",
				args: ["/getactivescheme"],
				purpose: "game-booster.power-read",
				requiresElevation: false,
				timeoutMs: 15e3,
				sensitiveOutput: false,
				env: {}
			})).stdout.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/)?.[0] ?? null;
		} catch {
			return null;
		}
	}
	async setPowerScheme(guid) {
		if (!/^[0-9a-fA-F-]{36}$/.test(guid)) return false;
		if (this.ports.setPowerScheme) return this.ports.setPowerScheme(guid);
		try {
			return (await this.executor.run({
				executable: "powercfg.exe",
				args: ["/setactive", guid],
				purpose: "game-booster.power-apply",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: false,
				env: {}
			})).exitCode === 0;
		} catch {
			return false;
		}
	}
	async closeProcess(name) {
		if (this.ports.closeProcess) return this.ports.closeProcess(name);
		try {
			return (await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					CLOSE_PROCESS_SCRIPT.join("; ")
				],
				purpose: "game-booster.close-process",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: true,
				env: { PF_NAME: name.replace(/\.exe$/i, "") }
			})).exitCode === 0;
		} catch {
			return false;
		}
	}
	async persistProfiles(profiles) {
		const file = {
			schemaVersion: 1,
			profiles: [...profiles]
		};
		await writeJsonAtomic(this.profilesPath, file, this.directory);
		this.profilesCache = [...profiles];
	}
};
