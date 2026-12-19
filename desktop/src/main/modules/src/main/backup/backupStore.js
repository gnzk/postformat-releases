// src/main/backup/backupStore.ts
var BACKUP_FOLDER_NAME = "PostFormat";
var HISTORY_FILE = "history.json";
var HISTORY_MAX_BYTES$2 = 2097152;
var MANIFEST_MAX_BYTES = 67108864;
var HistoryFileSchema$1 = zod.z.object({
	schemaVersion: zod.z.literal(1),
	records: zod.z.array(BackupRecordSchema).max(100)
}).strict();
var KeyInfoSchema = zod.z.object({
	format: zod.z.literal("postformat-backup-key"),
	version: zod.z.literal(1),
	kdf: ScryptKdfSchema
}).strict();
function backupRootFor(destinationPath) {
	return node_path.default.join(destinationPath, BACKUP_FOLDER_NAME);
}
function manifestPathFor(rootPath, backupId) {
	return node_path.default.join(rootPath, "manifests", `${backupId}.json`);
}
function keyInfoPathFor(rootPath, backupId) {
	return node_path.default.join(rootPath, "manifests", `${backupId}.key.json`);
}
var BackupStore = class {
	directory;
	filePath;
	constructor(userDataPath) {
		this.directory = node_path.default.join(userDataPath, "backup");
		this.filePath = node_path.default.join(this.directory, HISTORY_FILE);
	}
	async getHistory() {
		try {
			const raw = await readJsonFile(this.filePath, HISTORY_MAX_BYTES$2);
			if (raw === null) return [];
			const parsed = HistoryFileSchema$1.safeParse(raw);
			if (!parsed.success) return [];
			return [...parsed.data.records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
		} catch {
			return [];
		}
	}
	async getRecord(backupId) {
		return (await this.getHistory()).find((record) => record.id === backupId) ?? null;
	}
	async addRecord(record) {
		const records = [BackupRecordSchema.parse(record), ...await this.getHistory()].slice(0, 100);
		await writeJsonAtomic(this.filePath, {
			schemaVersion: 1,
			records
		}, this.directory);
	}
	async setVerification(backupId, verification) {
		const next = (await this.getHistory()).map((record) => record.id === backupId ? {
			...record,
			verification
		} : record);
		await writeJsonAtomic(this.filePath, {
			schemaVersion: 1,
			records: next
		}, this.directory);
	}
	async writeManifest(rootPath, manifest) {
		const parsed = BackupManifestSchema.parse(manifest);
		const manifestPath = manifestPathFor(rootPath, parsed.backupId);
		await writeJsonAtomic(manifestPath, parsed, node_path.default.dirname(manifestPath));
	}
	async readManifest(record) {
		const raw = await readJsonFile(manifestPathFor(record.destinationPath, record.id), MANIFEST_MAX_BYTES);
		if (raw === null) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.backup.manifestMissing",
			retryable: false
		}));
		const parsed = BackupManifestSchema.safeParse(raw);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "IO",
			messageKey: "errors.backup.manifestInvalid",
			retryable: false
		}));
		return parsed.data;
	}
	async writeKeyInfo(rootPath, backupId, kdf) {
		const keyPath = keyInfoPathFor(rootPath, backupId);
		await writeJsonAtomic(keyPath, {
			format: "postformat-backup-key",
			version: 1,
			kdf
		}, node_path.default.dirname(keyPath));
	}
	async readKeyInfo(rootPath, backupId) {
		const raw = await readJsonFile(keyInfoPathFor(rootPath, backupId), 65536);
		const parsed = KeyInfoSchema.safeParse(raw);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.backup.keyInfoMissing",
			retryable: false
		}));
		return parsed.data;
	}
};
