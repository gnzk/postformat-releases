// src/main/mascot/mascotService.ts
var STATE_FILE$1 = "state.json";
var MAX_STATE_BYTES$1 = 262144;
var CONTEXT_CACHE_MS = 3e5;
function mascotError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function copyState(state) {
	return MascotProfileStateSchema.parse(state);
}
var DefaultMascotService = class {
	directory;
	filePath;
	clock;
	logger;
	getHealthAlertCount;
	getBackupCount;
	state = null;
	contextCache = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "mascot");
		this.filePath = node_path.default.join(this.directory, STATE_FILE$1);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.getHealthAlertCount) this.getHealthAlertCount = options.getHealthAlertCount;
		if (options.getBackupCount) this.getBackupCount = options.getBackupCount;
	}
	async getProfileState() {
		return copyState(await this.loadState());
	}
	async getAccessories() {
		return MASCOT_ACCESSORIES.map((accessory) => MascotAccessoryDefinitionSchema.parse(accessory));
	}
	async updateCustomization(rawCustomization) {
		const customization = MascotCustomizationSchema.parse(rawCustomization);
		const name = customization.name.trim();
		if (!name) throw mascotError("VALIDATION", "errors.mascot.invalidName");
		const state = await this.loadState();
		const unlocked = new Set(state.unlockedAccessoryIds);
		if (customization.equippedAccessories.some((accessory) => !unlocked.has(accessory))) throw mascotError("VALIDATION", "errors.mascot.accessoryLocked");
		const next = MascotProfileStateSchema.parse({
			...state,
			customization: {
				...customization,
				name,
				equippedAccessories: [...new Set(customization.equippedAccessories)]
			}
		});
		await this.persist(next);
		return copyState(next);
	}
	async reactTo(rawEvent) {
		return reactionForEvent(MascotEventTypeSchema.parse(rawEvent));
	}
	async getContextualTip() {
		const state = await this.loadState();
		if (!state.customization.tipsEnabled) return null;
		const context = await this.getContext();
		const seen = new Set(state.seenTipIds);
		const candidate = [...MASCOT_TIPS].filter((tip) => !seen.has(tip.id)).filter((tip) => {
			if (tip.condition === "health-alert") return context.healthAlert;
			if (tip.condition === "no-backup") return context.noBackup;
			return true;
		}).sort((a, b) => b.priority - a.priority)[0];
		if (!candidate) return null;
		return MascotTipSchema.parse({
			id: candidate.id,
			state: candidate.state,
			messageKey: candidate.messageKey,
			params: candidate.params,
			priority: candidate.priority,
			action: candidate.action
		});
	}
	async markTipSeen(rawTipId) {
		const tipId = StableIdSchema.parse(rawTipId);
		const state = await this.loadState();
		if (state.seenTipIds.includes(tipId)) return;
		const seenTipIds = [...state.seenTipIds, tipId].slice(-400);
		const next = MascotProfileStateSchema.parse({
			...state,
			seenTipIds
		});
		await this.persist(next);
	}
	/** Usado internamente por perfis/importação; revalida o estado inteiro. */
	async replaceProfileState(rawState) {
		const state = MascotProfileStateSchema.parse(rawState);
		const unlocked = new Set(state.unlockedAccessoryIds);
		const sanitized = MascotProfileStateSchema.parse({
			...state,
			customization: {
				...state.customization,
				name: state.customization.name.trim() || "Faísca",
				equippedAccessories: [...new Set(state.customization.equippedAccessories.filter((accessory) => unlocked.has(accessory)))]
			}
		});
		await this.persist(sanitized);
		return copyState(sanitized);
	}
	/** Usado internamente pelas conquistas para liberar cosméticos. */
	async grantAccessories(accessoryIds) {
		const state = await this.loadState();
		const valid = new Set(MASCOT_ACCESSORIES.map((accessory) => accessory.id));
		const unlocked = new Set(state.unlockedAccessoryIds);
		for (const accessoryId of accessoryIds) if (valid.has(accessoryId)) unlocked.add(accessoryId);
		const next = MascotProfileStateSchema.parse({
			...state,
			unlockedAccessoryIds: [...unlocked]
		});
		await this.persist(next);
		return copyState(next);
	}
	async loadState() {
		if (this.state) return this.state;
		const raw = await readJsonFile(this.filePath, MAX_STATE_BYTES$1).catch(() => null);
		const parsed = MascotProfileStateSchema.safeParse(raw);
		const state = parsed.success ? parsed.data : MascotProfileStateSchema.parse({});
		const unlocked = new Set(state.unlockedAccessoryIds);
		const sanitized = MascotProfileStateSchema.parse({
			...state,
			customization: {
				...state.customization,
				name: state.customization.name.trim() || "Faísca",
				equippedAccessories: [...new Set(state.customization.equippedAccessories.filter((accessory) => unlocked.has(accessory)))]
			}
		});
		this.state = sanitized;
		return sanitized;
	}
	async persist(state) {
		const parsed = MascotProfileStateSchema.parse(state);
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		this.state = parsed;
		this.logger?.info("mascot.state_saved", {
			visible: parsed.customization.visible,
			tips: parsed.seenTipIds.length
		});
	}
	async getContext() {
		if (this.contextCache && this.contextCache.expiresAt > this.clock.now().getTime()) return this.contextCache.value;
		const [healthAlerts, backups] = await Promise.all([this.getHealthAlertCount?.().catch(() => null) ?? Promise.resolve(null), this.getBackupCount?.().catch(() => null) ?? Promise.resolve(null)]);
		const value = {
			healthAlert: typeof healthAlerts === "number" && healthAlerts > 0,
			noBackup: typeof backups === "number" && backups === 0
		};
		this.contextCache = {
			value,
			expiresAt: this.clock.now().getTime() + CONTEXT_CACHE_MS
		};
		return value;
	}
};
