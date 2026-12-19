// src/main/catalog/catalogCache.ts
var CACHE_MAX_BYTES$1 = 12e6;
var CatalogCacheFileSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	fetchedAt: IsoDateTimeSchema,
	etag: zod.z.string().max(1024).nullable().prefault(null),
	envelope: SignedCatalogEnvelopeSchema
}).strict();
var CatalogTrustStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	highestTrustedVersion: SemverSchema,
	keyId: zod.z.string().max(120).nullable().prefault(null),
	updatedAt: IsoDateTimeSchema
}).strict();
var FileCatalogCache = class {
	directory;
	cachePath;
	trustPath;
	constructor(directory) {
		this.directory = directory;
		this.cachePath = node_path.default.join(directory, "cache.json");
		this.trustPath = node_path.default.join(directory, "trust.json");
	}
	async read() {
		try {
			const raw = await readJsonFile(this.cachePath, CACHE_MAX_BYTES$1);
			if (raw === null) return null;
			const parsed = CatalogCacheFileSchema.safeParse(raw);
			return parsed.success ? {
				fetchedAt: parsed.data.fetchedAt,
				etag: parsed.data.etag ?? null,
				envelope: parsed.data.envelope
			} : null;
		} catch {
			return null;
		}
	}
	async write(record) {
		await writeJsonAtomic(this.cachePath, CatalogCacheFileSchema.parse({
			schemaVersion: 1,
			...record
		}), this.directory);
	}
	async readTrust() {
		try {
			const raw = await readJsonFile(this.trustPath, 64e3);
			if (raw === null) return null;
			const parsed = CatalogTrustStateSchema.safeParse(raw);
			return parsed.success ? {
				highestTrustedVersion: parsed.data.highestTrustedVersion,
				keyId: parsed.data.keyId ?? null,
				updatedAt: parsed.data.updatedAt
			} : null;
		} catch {
			return null;
		}
	}
	async writeTrust(state) {
		await writeJsonAtomic(this.trustPath, CatalogTrustStateSchema.parse({
			schemaVersion: 1,
			...state
		}), this.directory);
	}
};
