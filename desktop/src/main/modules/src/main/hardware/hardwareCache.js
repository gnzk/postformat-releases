// src/main/hardware/hardwareCache.ts
var CACHE_MAX_BYTES = 1048576;
/** Cache local do perfil; não sai do userData e não contém segredos. */
var FileHardwareCache = class {
	directory;
	filePath;
	constructor(directory) {
		this.directory = directory;
		this.filePath = node_path.default.join(directory, "profile.json");
	}
	async read() {
		try {
			const raw = await readJsonFile(this.filePath, CACHE_MAX_BYTES);
			if (raw === null) return null;
			const parsed = HardwareProfileSchema.safeParse(raw);
			return parsed.success ? parsed.data : null;
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.hardware.cacheReadFailed");
		}
	}
	async write(rawProfile) {
		try {
			const profile = HardwareProfileSchema.parse(rawProfile);
			await writeJsonAtomic(this.filePath, profile, this.directory);
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("IO", "errors.hardware.cacheWriteFailed");
		}
	}
};
