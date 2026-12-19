// src/main/vault/vaultService.ts
var PAYLOAD_AAD = "postformat:vault:payload:v1";
var WRAPPED_KEY_AAD = "postformat:vault:key:v1";
var VAULT_FILE = "vault.json";
var META_FILE = "vault-meta.json";
var VaultPayloadSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	entries: zod.z.array(VaultEntrySchema).max(1e4)
}).strict();
var VaultMetaSchema = zod.z.object({
	autoLockMinutes: zod.z.number().int().min(1).max(120),
	entryCount: zod.z.number().int().nonnegative()
}).strict();
var DEFAULT_META = {
	autoLockMinutes: 10,
	entryCount: 0
};
function vaultError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function entryTitle(entry) {
	switch (entry.content.type) {
		case "note": return entry.content.title;
		case "license": return entry.content.productName;
		case "account": return entry.content.service;
		case "recovery-code": return entry.content.service;
	}
}
var DefaultVaultService = class {
	directory;
	filePath;
	metaPath;
	clock;
	autoLockCheckMs;
	entries = [];
	dataKey = null;
	meta = DEFAULT_META;
	lastActivityAt = 0;
	timer = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "vault");
		this.filePath = node_path.default.join(this.directory, VAULT_FILE);
		this.metaPath = node_path.default.join(this.directory, META_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.autoLockCheckMs = options.autoLockCheckMs ?? 15e3;
	}
	async getState() {
		const initialized = await this.fileExists();
		const meta = await this.readMeta();
		return VaultStateSchema.parse({
			initialized,
			locked: this.dataKey === null,
			entryCount: this.dataKey ? this.entries.length : meta.entryCount,
			settings: { autoLockMinutes: meta.autoLockMinutes }
		});
	}
	async create(request) {
		if (await this.fileExists()) throw vaultError("VALIDATION", "errors.vault.alreadyInitialized");
		const dataKey = createDataKey();
		const kdf = createKdf();
		const wrappedKey = wrapDataKey(await deriveKey(request.secret.value, kdf), dataKey, WRAPPED_KEY_AAD);
		const payload = encryptAesGcm(dataKey, JSON.stringify({
			schemaVersion: 1,
			entries: []
		}), PAYLOAD_AAD);
		const now = this.clock.now().toISOString();
		const file = VaultFileSchema.parse({
			format: "postformat-vault",
			version: 1,
			createdAt: now,
			updatedAt: now,
			keyProtection: {
				mode: "passphrase",
				kdf,
				wrappedKey
			},
			payload
		});
		await writeJsonAtomic(this.filePath, file, this.directory);
		await this.writeMeta({
			autoLockMinutes: this.meta.autoLockMinutes,
			entryCount: 0
		});
		this.dataKey = dataKey;
		this.entries = [];
		this.touch();
		return this.getState();
	}
	async unlock(request) {
		const file = await this.readVaultFile();
		if (file.keyProtection.mode !== "passphrase") throw vaultError("PERMISSION_DENIED", "errors.vault.unsupportedProtection");
		try {
			const dataKey = unwrapDataKey(await deriveKey(request.secret.value, file.keyProtection.kdf), file.keyProtection.wrappedKey);
			const payload = VaultPayloadSchema.parse(JSON.parse(decryptAesGcm(dataKey, file.payload).toString("utf8")));
			this.dataKey = dataKey;
			this.entries = [...payload.entries];
			this.touch();
			await this.writeMeta({
				autoLockMinutes: this.meta.autoLockMinutes,
				entryCount: this.entries.length
			});
			return this.getState();
		} catch (cause) {
			if (cause instanceof AppErrorException && cause.appError.messageKey === "errors.vault.locked") throw cause;
			throw vaultError("PERMISSION_DENIED", "errors.vault.invalidSecret");
		}
	}
	async lock() {
		this.clearKey();
	}
	async listEntries() {
		this.assertUnlocked();
		this.touch();
		return [...this.entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((entry) => ({
			id: entry.id,
			type: entry.content.type,
			title: entryTitle(entry),
			updatedAt: entry.updatedAt
		}));
	}
	async getEntry(entryId) {
		this.assertUnlocked();
		this.touch();
		return this.entries.find((entry) => entry.id === entryId) ?? null;
	}
	async saveEntry(request) {
		this.assertUnlocked();
		this.touch();
		const now = this.clock.now().toISOString();
		const existingIndex = request.id ? this.entries.findIndex((entry) => entry.id === request.id) : -1;
		if (request.id && existingIndex < 0) throw vaultError("NOT_FOUND", "errors.vault.entryNotFound");
		const entry = VaultEntrySchema.parse({
			schemaVersion: 1,
			id: request.id ?? (0, node_crypto.randomUUID)(),
			content: request.content,
			createdAt: existingIndex >= 0 ? this.entries[existingIndex]?.createdAt ?? now : now,
			updatedAt: now
		});
		if (existingIndex >= 0) this.entries[existingIndex] = entry;
		else this.entries.push(entry);
		await this.persist();
		return entry;
	}
	async deleteEntry(request) {
		this.assertUnlocked();
		this.touch();
		const index = this.entries.findIndex((entry) => entry.id === request.id);
		if (index < 0) throw vaultError("NOT_FOUND", "errors.vault.entryNotFound");
		this.entries.splice(index, 1);
		await this.persist();
	}
	async changeSecret(request) {
		const file = await this.readVaultFile();
		if (file.keyProtection.mode !== "passphrase") throw vaultError("PERMISSION_DENIED", "errors.vault.unsupportedProtection");
		try {
			const dataKey = unwrapDataKey(await deriveKey(request.currentSecret.value, file.keyProtection.kdf), file.keyProtection.wrappedKey);
			const nextKdf = createKdf();
			const wrappedKey = wrapDataKey(await deriveKey(request.nextSecret.value, nextKdf), dataKey, WRAPPED_KEY_AAD);
			const now = this.clock.now().toISOString();
			const nextFile = VaultFileSchema.parse({
				...file,
				updatedAt: now,
				keyProtection: {
					mode: "passphrase",
					kdf: nextKdf,
					wrappedKey
				}
			});
			await writeJsonAtomic(this.filePath, nextFile, this.directory);
			this.dataKey = dataKey;
			this.entries = VaultPayloadSchema.parse(JSON.parse(decryptAesGcm(dataKey, file.payload).toString("utf8"))).entries;
			this.touch();
			await this.writeMeta({
				autoLockMinutes: this.meta.autoLockMinutes,
				entryCount: this.entries.length
			});
			return;
		} catch {
			throw vaultError("PERMISSION_DENIED", "errors.vault.invalidSecret");
		}
	}
	async updateSettings(settings) {
		const parsed = VaultSettingsSchema.parse(settings);
		await this.writeMeta({
			autoLockMinutes: parsed.autoLockMinutes,
			entryCount: this.dataKey ? this.entries.length : this.meta.entryCount
		});
		if (this.dataKey) this.touch();
		return this.getState();
	}
	async persist() {
		if (!this.dataKey) throw vaultError("PERMISSION_DENIED", "errors.vault.locked");
		const file = await this.readVaultFile();
		const payload = encryptAesGcm(this.dataKey, JSON.stringify({
			schemaVersion: 1,
			entries: this.entries
		}), PAYLOAD_AAD);
		const nextFile = VaultFileSchema.parse({
			...file,
			updatedAt: this.clock.now().toISOString(),
			payload
		});
		await writeJsonAtomic(this.filePath, nextFile, this.directory);
		await this.writeMeta({
			autoLockMinutes: this.meta.autoLockMinutes,
			entryCount: this.entries.length
		});
	}
	async readVaultFile() {
		const raw = await readJsonFile(this.filePath, brand.security.maxVaultBytes);
		if (raw === null) throw vaultError("NOT_FOUND", "errors.vault.notInitialized");
		const parsed = VaultFileSchema.safeParse(raw);
		if (!parsed.success) throw vaultError("VALIDATION", "errors.vault.invalidFile");
		return parsed.data;
	}
	async readMeta() {
		try {
			const raw = await readJsonFile(this.metaPath, 65536);
			if (raw === null) return this.meta;
			const parsed = VaultMetaSchema.safeParse(raw);
			this.meta = parsed.success ? parsed.data : this.meta;
		} catch {}
		return this.meta;
	}
	async writeMeta(meta) {
		this.meta = VaultMetaSchema.parse(meta);
		await writeJsonAtomic(this.metaPath, this.meta, this.directory);
	}
	async fileExists() {
		try {
			return (await (0, node_fs_promises.stat)(this.filePath)).isFile();
		} catch {
			return false;
		}
	}
	assertUnlocked() {
		if (!this.dataKey) throw vaultError("PERMISSION_DENIED", "errors.vault.locked");
	}
	touch() {
		this.lastActivityAt = this.clock.now().getTime();
		if (!this.timer) {
			this.timer = setInterval(() => this.checkAutoLock(), this.autoLockCheckMs);
			this.timer.unref?.();
		}
	}
	checkAutoLock() {
		if (!this.dataKey) return;
		if (this.clock.now().getTime() - this.lastActivityAt >= this.meta.autoLockMinutes * 6e4) this.clearKey();
	}
	clearKey() {
		this.dataKey = null;
		this.entries = [];
		this.lastActivityAt = 0;
		if (this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	}
};
