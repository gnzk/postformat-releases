// src/main/tweaks/snapshotStore.ts
var SNAPSHOT_MAX_BYTES = 2097152;
var SNAPSHOT_FILE_PATTERN = /^snapshot-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.json$/i;
/**
* Snapshots em um diretório do userData. Cada arquivo é validado pelo schema
* e escrito de forma atômica. Um arquivo inválido nunca é ignorado em
* silêncio: isso poderia esconder a perda de um estado original.
*/
var FileSnapshotRepository = class {
	directory;
	directoryReady = null;
	constructor(directory) {
		this.directory = directory;
	}
	async save(rawSnapshot) {
		try {
			const snapshot = TweakSnapshotSchema.parse(rawSnapshot);
			await writeJsonAtomic(this.filePath(snapshot.id), snapshot, this.directory);
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.writeFailed");
		}
	}
	async listActive(tweakId) {
		return (await this.readAll()).filter((snapshot) => snapshot.revertedAt === void 0 && (tweakId === void 0 || snapshot.tweakId === tweakId));
	}
	async listForBatch(batchId) {
		return (await this.listActive()).filter((snapshot) => snapshot.batchId === batchId);
	}
	async listAllActive() {
		return this.listActive();
	}
	async markReverted(snapshotIds, byBatchId, revertedAt) {
		try {
			for (const snapshotId of snapshotIds) {
				const snapshot = await this.readById(snapshotId);
				if (!snapshot) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.notFound");
				if (snapshot.revertedAt) continue;
				const updated = TweakSnapshotSchema.parse({
					...snapshot,
					revertedAt,
					revertedByBatchId: byBatchId
				});
				await writeJsonAtomic(this.filePath(updated.id), updated, this.directory);
			}
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.writeFailed");
		}
	}
	async ensureDirectory() {
		this.directoryReady ??= (0, node_fs_promises.mkdir)(this.directory, {
			recursive: true,
			mode: 448
		}).then(() => void 0);
		await this.directoryReady;
	}
	filePath(snapshotId) {
		if (!UuidSchema.safeParse(snapshotId).success) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.invalid");
		return node_path.default.join(this.directory, `snapshot-${snapshotId}.json`);
	}
	async readAll() {
		await this.ensureDirectory();
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(this.directory, { withFileTypes: true });
		} catch {
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.readFailed");
		}
		const snapshots = [];
		try {
			for (const entry of entries) {
				if (!entry.isFile() || !SNAPSHOT_FILE_PATTERN.test(entry.name)) continue;
				const raw = await readJsonFile(node_path.default.join(this.directory, entry.name), SNAPSHOT_MAX_BYTES);
				const parsed = TweakSnapshotSchema.safeParse(raw);
				if (!parsed.success) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.invalid");
				snapshots.push(parsed.data);
			}
		} catch (cause) {
			if (cause instanceof AppErrorException) throw cause;
			throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.readFailed");
		}
		return snapshots.sort((a, b) => {
			const byDate = b.createdAt.localeCompare(a.createdAt);
			return byDate !== 0 ? byDate : b.id.localeCompare(a.id);
		});
	}
	async readById(snapshotId) {
		await this.ensureDirectory();
		const raw = await readJsonFile(this.filePath(snapshotId), SNAPSHOT_MAX_BYTES);
		if (raw === null) return null;
		const parsed = TweakSnapshotSchema.safeParse(raw);
		if (!parsed.success || parsed.data.id !== snapshotId) throw storageError$1("SNAPSHOT_FAILED", "errors.snapshot.invalid");
		return parsed.data;
	}
};
