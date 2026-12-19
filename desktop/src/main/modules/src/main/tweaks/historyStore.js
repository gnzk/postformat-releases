// src/main/tweaks/historyStore.ts
var HISTORY_MAX_BYTES = 8388608;
var HISTORY_LIMIT = 500;
var HistoryFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	entries: zod.z.array(TweakHistoryEntrySchema).max(HISTORY_LIMIT)
}).strict();
var FileHistoryRepository = class {
	directory;
	filePath;
	constructor(directory) {
		this.directory = directory;
		this.filePath = node_path.default.join(directory, "history.json");
	}
	async append(rawEntry) {
		try {
			const next = [TweakHistoryEntrySchema.parse(rawEntry), ...await this.readEntries()].slice(0, HISTORY_LIMIT);
			await writeJsonAtomic(this.filePath, {
				schemaVersion: 1,
				entries: next
			}, this.directory);
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.history.writeFailed");
		}
	}
	async list(limit) {
		if (!Number.isInteger(limit) || limit < 1) throw storageError$1("VALIDATION", "errors.history.invalidLimit");
		return (await this.readEntries()).slice(0, Math.min(limit, HISTORY_LIMIT));
	}
	async readEntries() {
		try {
			const raw = await readJsonFile(this.filePath, HISTORY_MAX_BYTES);
			if (raw === null) return [];
			const parsed = HistoryFileSchema.safeParse(raw);
			if (!parsed.success) throw storageError$1("IO", "errors.history.invalid");
			return parsed.data.entries;
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.history.readFailed");
		}
	}
};
