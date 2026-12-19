// src/main/mascot/achievementService.ts
var PROGRESS_FILE = "progress.json";
var MAX_PROGRESS_BYTES = 524288;
var DEFINITIONS = Object.freeze(ACHIEVEMENT_DEFINITIONS.map((definition) => AchievementDefinitionSchema.parse(definition)));
var DEFINITION_BY_ID = new Map(DEFINITIONS.map((definition) => [definition.id, definition]));
var PUBLIC_DEFINITIONS = DEFINITIONS.filter((definition) => !definition.secret);
function copyProgress(progress) {
	return AchievementProgressSchema.parse(progress);
}
function progressWithDefinitions(progress) {
	const unlocked = new Map(progress.unlocked.map((unlock) => [unlock.achievementId, unlock]));
	return DEFINITIONS.map((definition) => AchievementWithProgressSchema.parse({
		definition,
		progress: unlocked.get(definition.id) ?? null
	}));
}
var DefaultAchievementService = class {
	directory;
	filePath;
	mascot;
	clock;
	logger;
	progress = null;
	operation = Promise.resolve();
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "achievements");
		this.filePath = node_path.default.join(this.directory, PROGRESS_FILE);
		this.mascot = options.mascot;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
	}
	async list() {
		return progressWithDefinitions(await this.loadProgress());
	}
	/** Usado internamente por perfis/importação. */
	async getProgress() {
		return copyProgress(await this.loadProgress());
	}
	/** Usado internamente por perfis/importação; revalida e recalcula XP. */
	async replaceProgress(rawProgress) {
		const parsed = AchievementProgressSchema.parse(rawProgress);
		const seen = new Set(parsed.unlocked.map((entry) => entry.achievementId).filter((achievementId) => DEFINITION_BY_ID.has(achievementId)));
		const unlocked = parsed.unlocked.filter((entry) => seen.has(entry.achievementId)).sort((a, b) => a.unlockedAt.localeCompare(b.unlockedAt));
		const xp = DEFINITIONS.filter((definition) => seen.has(definition.id)).reduce((sum, definition) => sum + definition.xp, 0);
		const next = AchievementProgressSchema.parse({
			schemaVersion: 1,
			xp,
			level: levelForXp(xp),
			unlocked
		});
		await this.persist(next);
		return copyProgress(next);
	}
	async markSeen(rawAchievementId) {
		const achievementId = StableIdSchema.parse(rawAchievementId);
		return this.enqueue(async () => {
			const progress = await this.loadProgress();
			const unlock = progress.unlocked.find((entry) => entry.achievementId === achievementId);
			if (!unlock) throw new AppErrorException(createAppError({
				code: "NOT_FOUND",
				messageKey: "errors.achievements.notUnlocked",
				retryable: false
			}));
			if (unlock.seen) return;
			const next = AchievementProgressSchema.parse({
				...progress,
				unlocked: progress.unlocked.map((entry) => entry.achievementId === achievementId ? {
					...entry,
					seen: true
				} : entry)
			});
			await this.persist(next);
		});
	}
	async recordEvent(rawEvent) {
		const event = AchievementEventSchema.parse(rawEvent);
		return this.enqueue(() => this.recordEventInternal(event));
	}
	async recordEventInternal(event) {
		const progress = await this.loadProgress();
		const unlockedIds = new Set(progress.unlocked.map((unlock) => unlock.achievementId));
		const newIds = [];
		const now = this.clock.now();
		const unlock = (achievementId) => {
			if (!DEFINITION_BY_ID.has(achievementId) || unlockedIds.has(achievementId)) return;
			unlockedIds.add(achievementId);
			newIds.push(achievementId);
		};
		for (const achievementId of ACHIEVEMENT_TRIGGERS[event]) unlock(achievementId);
		if (event === "app-open" && now.getHours() < 6) unlock("night-owl");
		if (unlockedIds.size >= 5) unlock("collector");
		if (PUBLIC_DEFINITIONS.every((definition) => unlockedIds.has(definition.id))) unlock("completionist");
		if (newIds.length === 0) return AchievementEventResultSchema.parse({
			progress: copyProgress(progress),
			newlyUnlocked: []
		});
		const newUnlocks = newIds.map((achievementId) => ({
			achievementId,
			unlockedAt: now.toISOString(),
			seen: false
		}));
		const xp = DEFINITIONS.filter((definition) => unlockedIds.has(definition.id)).reduce((sum, definition) => sum + definition.xp, 0);
		const next = AchievementProgressSchema.parse({
			schemaVersion: 1,
			xp,
			level: levelForXp(xp),
			unlocked: [...progress.unlocked, ...newUnlocks]
		});
		await this.persist(next);
		const accessories = newIds.map((achievementId) => DEFINITION_BY_ID.get(achievementId)?.cosmeticAccessoryId).filter((accessoryId) => Boolean(accessoryId));
		if (accessories.length > 0) try {
			await this.mascot.grantAccessories(accessories);
		} catch {
			this.logger?.warn("achievements.accessory_grant_failed");
		}
		const unlockedMap = new Map(next.unlocked.map((entry) => [entry.achievementId, entry]));
		const newlyUnlocked = newIds.map((achievementId) => {
			const definition = DEFINITION_BY_ID.get(achievementId);
			const unlockRecord = unlockedMap.get(achievementId);
			if (!definition || !unlockRecord) throw new Error("conquista recém-desbloqueada sem definição");
			return AchievementWithProgressSchema.parse({
				definition,
				progress: unlockRecord
			});
		});
		this.logger?.info("achievements.unlocked", {
			count: newIds.length,
			level: next.level
		});
		return AchievementEventResultSchema.parse({
			progress: copyProgress(next),
			newlyUnlocked
		});
	}
	async loadProgress() {
		if (this.progress) return this.progress;
		const raw = await readJsonFile(this.filePath, MAX_PROGRESS_BYTES).catch(() => null);
		const parsed = AchievementProgressSchema.safeParse(raw);
		const source = parsed.success ? parsed.data : AchievementProgressSchema.parse({});
		const seen = /* @__PURE__ */ new Set();
		const unlocked = source.unlocked.filter((entry) => {
			if (!DEFINITION_BY_ID.has(entry.achievementId) || seen.has(entry.achievementId)) return false;
			seen.add(entry.achievementId);
			return true;
		}).sort((a, b) => a.unlockedAt.localeCompare(b.unlockedAt));
		const xp = DEFINITIONS.filter((definition) => seen.has(definition.id)).reduce((sum, definition) => sum + definition.xp, 0);
		const sanitized = AchievementProgressSchema.parse({
			schemaVersion: 1,
			xp,
			level: levelForXp(xp),
			unlocked
		});
		this.progress = sanitized;
		return sanitized;
	}
	async persist(progress) {
		const parsed = AchievementProgressSchema.parse(progress);
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		this.progress = parsed;
	}
	enqueue(task) {
		const next = this.operation.then(task, task);
		this.operation = next.then(() => void 0, () => void 0);
		return next;
	}
};
