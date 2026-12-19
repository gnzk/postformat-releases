// src/main/profile/profileService.ts
var INDEX_FILE = "index.json";
var INDEX_MAX_BYTES = 524288;
var PROFILE_MAX_BYTES = 8388608;
var EXPORT_MAX_BYTES = 16777216;
var AUTO_LOCK_CHECK_MS = 15e3;
var PAYLOAD_AAD_PREFIX = "postformat:profile:payload:v1";
var WRAPPED_KEY_AAD_PREFIX = "postformat:profile:key:v1";
var SUMMARY_AAD_PREFIX = "postformat:profile:summary:v1";
var ProfileSecurityMetaSchema = zod.z.object({
	profileId: UuidSchema,
	pinEnabled: zod.z.boolean(),
	autoLockMinutes: zod.z.number().int().min(1).max(120),
	lastUnlockedAt: zod.z.string().datetime().nullable()
}).strict();
var StoredProfileSchema = zod.z.object({
	profileId: UuidSchema,
	ownerProvider: zod.z.enum(["discord", "local"]),
	updatedAt: IsoDateTimeSchema,
	lastUsedAt: IsoDateTimeSchema.nullable(),
	/** Nome, tema e preferências do resumo ficam cifrados com a chave do perfil. */
	encryptedSummary: AesGcmPayloadSchema.nullable()
}).strict();
var ProfileIndexSchema = zod.z.object({
	schemaVersion: zod.z.literal(2),
	activeProfileId: UuidSchema.nullable(),
	profiles: zod.z.array(StoredProfileSchema).max(200),
	security: zod.z.array(ProfileSecurityMetaSchema).max(200),
	updatedAt: IsoDateTimeSchema
}).strict();
var LegacyProfileIndexSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	activeProfileId: UuidSchema.nullable(),
	summaries: zod.z.array(ProfileSummarySchema).max(200),
	security: zod.z.array(ProfileSecurityMetaSchema).max(200),
	updatedAt: IsoDateTimeSchema
}).strict();
var ProtectedKeyFileSchema = zod.z.object({
	format: zod.z.literal("postformat-profile-key"),
	version: zod.z.literal(1),
	keyId: zod.z.string().min(1).max(120),
	protectedKey: zod.z.string().min(16).max(4096)
}).strict();
function profileError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function payloadAad(profileId) {
	return `${PAYLOAD_AAD_PREFIX}:${profileId}`;
}
function wrappedKeyAad(profileId) {
	return `${WRAPPED_KEY_AAD_PREFIX}:${profileId}`;
}
function summaryAad(profileId) {
	return `${SUMMARY_AAD_PREFIX}:${profileId}`;
}
function safeFileName(value) {
	return value.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "perfil";
}
var DefaultProfileService = class {
	directory;
	indexPath;
	profilesDirectory;
	keysDirectory;
	appVersion;
	safeStorage;
	auth;
	clock;
	logger;
	mascot;
	achievements;
	pickProfileFile;
	saveProfileFile;
	dataKeys = /* @__PURE__ */ new Map();
	lastActivity = /* @__PURE__ */ new Map();
	pendingImports = /* @__PURE__ */ new Map();
	index = null;
	indexLoad = null;
	ensurePromise = null;
	timer;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "profiles");
		this.indexPath = node_path.default.join(this.directory, INDEX_FILE);
		this.profilesDirectory = node_path.default.join(this.directory, "data");
		this.keysDirectory = node_path.default.join(this.directory, "keys");
		this.appVersion = options.appVersion;
		this.safeStorage = options.safeStorage;
		this.auth = options.auth;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.mascot) this.mascot = options.mascot;
		if (options.achievements) this.achievements = options.achievements;
		if (options.pickProfileFile) this.pickProfileFile = options.pickProfileFile;
		if (options.saveProfileFile) this.saveProfileFile = options.saveProfileFile;
		this.timer = setInterval(() => this.enforceAutoLock(), AUTO_LOCK_CHECK_MS);
		this.timer.unref?.();
	}
	dispose() {
		clearInterval(this.timer);
	}
	async listProfiles() {
		const index = await this.ensureIndex();
		const summaries = [];
		let indexChanged = false;
		for (const stored of index.profiles) {
			const decoded = await this.decodeStoredSummary(stored);
			indexChanged = indexChanged || decoded.indexChanged;
			summaries.push(ProfileSummarySchema.parse({
				...decoded.summary,
				updatedAt: stored.updatedAt,
				lastUsedAt: stored.lastUsedAt,
				active: stored.profileId === index.activeProfileId
			}));
		}
		if (indexChanged) await this.persistIndex(index);
		return summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	}
	async getActiveProfile() {
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const profile = await this.decryptProfile(activeId);
		this.touch(activeId);
		return this.withLiveState(profile);
	}
	async createProfile(rawRequest) {
		const request = ProfileCreateRequestSchema.parse(rawRequest);
		await this.ensureIndex();
		const now = this.clock.now().toISOString();
		const profile = ProfileSchema.parse({
			schemaVersion: 1,
			id: (0, node_crypto.randomUUID)(),
			owner: await this.currentOwner(),
			name: request.name.trim(),
			...request.description ? { description: request.description.trim() } : {},
			createdAt: now,
			updatedAt: now,
			lastUsedAt: now,
			onboardingCompleted: false,
			optimizationProfileId: "balanced",
			...request.appearance ? { appearance: request.appearance } : {},
			mascot: await this.liveMascotState() ?? void 0,
			achievements: await this.liveAchievementProgress() ?? void 0,
			history: []
		});
		await this.createEncryptedProfile(profile);
		return this.withLiveState(profile);
	}
	async switchProfile(rawProfileId) {
		const profileId = UuidSchema.parse(rawProfileId);
		const index = await this.ensureIndex();
		if (!index.profiles.some((entry) => entry.profileId === profileId)) throw profileError("NOT_FOUND", "errors.profile.notFound");
		if (index.activeProfileId && index.activeProfileId !== profileId) await this.saveCurrentLiveState().catch(() => void 0);
		const lastUsedAt = this.clock.now().toISOString();
		index.activeProfileId = profileId;
		index.updatedAt = lastUsedAt;
		index.profiles = index.profiles.map((entry) => entry.profileId === profileId ? {
			...entry,
			lastUsedAt
		} : entry);
		await this.persistIndex(index);
		if ((await this.readProfileEnvelope(profileId)).keyProtection.mode === "passphrase" && !this.dataKeys.has(profileId)) throw profileError("PROFILE_LOCKED", "errors.profile.locked");
		const profile = await this.decryptProfile(profileId);
		await this.applyLiveState(profile);
		this.touch(profileId);
		return this.withLiveState(profile);
	}
	async updateProfile(rawProfile) {
		const incoming = ProfileSchema.parse(rawProfile);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		if (incoming.id !== activeId) throw profileError("VALIDATION", "errors.profile.notActive");
		const existing = await this.decryptProfile(activeId);
		const now = this.clock.now().toISOString();
		const updated = ProfileSchema.parse({
			...existing,
			...incoming,
			id: existing.id,
			owner: existing.owner,
			createdAt: existing.createdAt,
			updatedAt: now,
			mascot: await this.liveMascotState() ?? incoming.mascot,
			achievements: await this.liveAchievementProgress() ?? incoming.achievements
		});
		await this.saveProfileWithExistingProtection(updated);
		await this.updateSummary(updated, index);
		this.touch(activeId);
		this.logger?.info("profile.updated");
		return this.withLiveState(updated);
	}
	async completeOnboarding() {
		const profile = await this.getActiveProfile();
		const updated = ProfileSchema.parse({
			...profile,
			onboardingCompleted: true,
			updatedAt: this.clock.now().toISOString()
		});
		await this.saveProfileWithExistingProtection(updated);
		await this.updateSummary(updated, await this.ensureIndex());
		return this.withLiveState(updated);
	}
	async deleteProfile(rawRequest) {
		const request = ProfileDeleteRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		if (!index.profiles.find((entry) => entry.profileId === request.profileId)) throw profileError("NOT_FOUND", "errors.profile.notFound");
		if (index.profiles.length <= 1) throw profileError("VALIDATION", "errors.profile.cannotDeleteLast");
		let targetName;
		try {
			targetName = (await this.decryptProfile(request.profileId)).name;
		} catch (cause) {
			if (cause instanceof AppErrorException && cause.appError.code === "PROFILE_LOCKED") throw profileError("PROFILE_LOCKED", "errors.profile.unlockToDelete");
			throw cause;
		}
		if (targetName.trim() !== request.confirmationName.trim()) throw profileError("VALIDATION", "errors.profile.confirmationMismatch");
		await (0, node_fs_promises.rm)(this.profilePath(request.profileId), { force: true }).catch(() => void 0);
		await (0, node_fs_promises.rm)(this.keyPath(request.profileId), { force: true }).catch(() => void 0);
		this.dataKeys.delete(request.profileId);
		this.lastActivity.delete(request.profileId);
		index.profiles = index.profiles.filter((entry) => entry.profileId !== request.profileId);
		index.security = index.security.filter((entry) => entry.profileId !== request.profileId);
		if (index.activeProfileId === request.profileId) index.activeProfileId = index.profiles[0]?.profileId ?? null;
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
		this.logger?.info("profile.deleted");
	}
	async getSecurityState() {
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const meta = this.securityMeta(index, activeId);
		const envelope = await this.readProfileEnvelope(activeId).catch(() => null);
		const pinEnabled = meta.pinEnabled || envelope?.keyProtection.mode === "passphrase";
		return ProfileSecurityStateSchema.parse({
			locked: pinEnabled && !this.dataKeys.has(activeId),
			pinEnabled,
			autoLockMinutes: meta.autoLockMinutes,
			lastUnlockedAt: meta.lastUnlockedAt
		});
	}
	async setLock(rawRequest) {
		const request = ProfileLockSetupRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		const dataKey = await this.getDataKey(activeId, envelope.keyProtection);
		await this.replaceProtectionWithPassphrase(activeId, dataKey, request.secret.value);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: true,
			autoLockMinutes: request.settings.autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		this.logger?.info("profile.lock_enabled");
		return this.getSecurityState();
	}
	async removeLock(rawRequest) {
		const request = ProfileUnlockRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		if (envelope.keyProtection.mode !== "passphrase") {
			await this.setSecurityMeta(index, activeId, {
				pinEnabled: false,
				autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
				lastUnlockedAt: this.clock.now().toISOString()
			});
			return this.getSecurityState();
		}
		const dataKey = await this.unwrapWithSecret(envelope, request.secret.value);
		const keyId = `profile-key-${activeId}`;
		await this.writeKeyFile(activeId, keyId, dataKey);
		const osProtection = {
			mode: "os-key",
			keyId
		};
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		await this.writeEncryptedProfile(profile, dataKey, osProtection, envelope.createdAt);
		this.dataKeys.set(activeId, dataKey);
		this.touch(activeId);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: false,
			autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		this.logger?.info("profile.lock_removed");
		return this.getSecurityState();
	}
	async changeSecret(rawRequest) {
		const request = ProfileChangeSecretRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		if (envelope.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.lockNotConfigured");
		const dataKey = await this.unwrapWithSecret(envelope, request.currentSecret.value);
		const kdf = createKdf();
		const protection = {
			mode: "passphrase",
			kdf,
			wrappedKey: wrapDataKey(await deriveKey(request.nextSecret.value, kdf), dataKey, wrappedKeyAad(activeId))
		};
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		await this.writeEncryptedProfile(profile, dataKey, protection, envelope.createdAt);
		this.dataKeys.set(activeId, dataKey);
		this.touch(activeId);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: true,
			autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		this.logger?.info("profile.secret_changed");
	}
	async lockProfile() {
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const meta = this.securityMeta(index, activeId);
		const envelope = await this.readProfileEnvelope(activeId);
		if (!meta.pinEnabled && envelope.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.lockNotConfigured");
		this.dataKeys.delete(activeId);
		this.lastActivity.delete(activeId);
	}
	async unlockProfile(rawRequest) {
		const request = ProfileUnlockRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		const envelope = await this.readProfileEnvelope(activeId);
		const dataKey = await this.unwrapWithSecret(envelope, request.secret.value);
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		this.dataKeys.set(activeId, dataKey);
		this.touch(activeId);
		await this.setSecurityMeta(index, activeId, {
			pinEnabled: true,
			autoLockMinutes: this.securityMeta(index, activeId).autoLockMinutes,
			lastUnlockedAt: this.clock.now().toISOString()
		});
		await this.applyLiveState(profile);
		return this.withLiveState(profile);
	}
	async exportProfile(rawRequest) {
		const request = ProfileExportRequestSchema.parse(rawRequest);
		const index = await this.ensureIndex();
		const activeId = await this.ensureActiveId(index);
		if (request.profileId !== activeId) throw profileError("NOT_FOUND", "errors.profile.exportActiveOnly");
		const profile = await this.getActiveProfile();
		const envelope = await this.readProfileEnvelope(activeId);
		const dataKey = await this.getDataKey(activeId, envelope.keyProtection);
		const kdf = createKdf();
		const protection = {
			mode: "passphrase",
			kdf,
			wrappedKey: wrapDataKey(await deriveKey(request.passphrase, kdf), dataKey, wrappedKeyAad(activeId))
		};
		const payload = encryptAesGcm(dataKey, JSON.stringify(profile), payloadAad(activeId));
		const now = this.clock.now().toISOString();
		const encryptedProfile = ProfileExportEnvelopeSchema.parse({
			format: "postformat-profile-export",
			version: 1,
			exportedAt: now,
			appVersion: this.appVersion,
			encryptedProfile: {
				format: "postformat-profile",
				version: 1,
				profileId: activeId,
				createdAt: envelope.createdAt,
				updatedAt: now,
				keyProtection: protection,
				payload
			}
		});
		if (!this.saveProfileFile) throw profileError("IO", "errors.profile.saveDialogUnavailable");
		const filePath = await this.saveProfileFile(`${safeFileName(profile.name)}-${now.slice(0, 10)}.postformat-profile.json`);
		if (!filePath) throw profileError("CANCELLED", "errors.profile.exportCancelled");
		const serialized = JSON.stringify(encryptedProfile, null, 2);
		await (0, node_fs_promises.writeFile)(filePath, serialized, {
			encoding: "utf8",
			mode: 384
		});
		const info = await (0, node_fs_promises.stat)(filePath);
		this.logger?.info("profile.exported", { sizeBytes: info.size });
		return {
			filePath,
			exportedAt: now,
			sizeBytes: info.size,
			encrypted: true
		};
	}
	async inspectImport(rawRequest) {
		ProfileImportInspectRequestSchema.parse(rawRequest);
		if (!this.pickProfileFile) throw profileError("IO", "errors.profile.openDialogUnavailable");
		const filePath = await this.pickProfileFile();
		if (!filePath) return null;
		let raw;
		try {
			const info = await (0, node_fs_promises.stat)(filePath);
			if (!info.isFile() || info.size > EXPORT_MAX_BYTES) throw new Error("invalid import size");
			raw = JSON.parse(await (0, node_fs_promises.readFile)(filePath, "utf8"));
		} catch {
			throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		}
		const envelope = ProfileExportEnvelopeSchema.safeParse(raw);
		if (!envelope.success) throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		const encrypted = envelope.data.encryptedProfile;
		if (encrypted.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		const dataKey = await this.unwrapWithSecret({
			payload: encrypted.payload,
			keyProtection: encrypted.keyProtection
		}, rawRequest.passphrase);
		let imported;
		try {
			imported = ProfileSchema.parse(JSON.parse(decryptAesGcm(dataKey, encrypted.payload).toString("utf8")));
		} catch {
			throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		}
		if (encrypted.profileId !== imported.id) throw profileError("VALIDATION", "errors.profile.importFileInvalid");
		const owner = await this.currentOwner();
		const warnings = [];
		if (imported.owner.provider !== owner.provider || (imported.owner.subjectId ?? "") !== (owner.subjectId ?? "")) warnings.push("profile.import.warnings.differentAccount");
		const sanitized = this.sanitizeImportedProfile(imported);
		if (this.hadLocalPaths(imported)) warnings.push("profile.import.warnings.localPathsRemoved");
		if (imported.history.length > 0 || imported.tweaks.applied.length > 0) warnings.push("profile.import.warnings.volatileStateCleared");
		const previewId = (0, node_crypto.randomUUID)();
		const warningsSchema = ProfileImportPreviewSchema.shape.warnings;
		const preview = ProfileImportPreviewSchema.parse({
			previewId,
			sourceFileName: node_path.default.basename(filePath).slice(0, 260),
			profileId: imported.id,
			name: imported.name,
			ownerProvider: imported.owner.provider,
			updatedAt: imported.updatedAt,
			themePresetId: imported.appearance.theme.presetId,
			optimizationProfileId: imported.optimizationProfileId,
			appliedTweaksCount: imported.tweaks.applied.length,
			programsCount: imported.programs.selectedPackageIds.length + imported.programs.customPrograms.length,
			gameProfilesCount: imported.games.gameProfiles.length,
			automationRulesCount: imported.automationRules.length,
			warnings: warningsSchema.parse(warnings)
		});
		const now = Date.now();
		for (const [id, pending] of this.pendingImports) if (now - pending.createdAt > 18e5) this.pendingImports.delete(id);
		while (this.pendingImports.size >= 5) {
			const oldest = this.pendingImports.keys().next().value;
			if (typeof oldest !== "string") break;
			this.pendingImports.delete(oldest);
		}
		this.pendingImports.set(previewId, {
			createdAt: now,
			sourceFileName: preview.sourceFileName,
			profile: sanitized
		});
		return preview;
	}
	async applyImport(rawRequest) {
		const request = ProfileImportApplyRequestSchema.parse(rawRequest);
		await this.ensureIndex();
		const pending = this.pendingImports.get(request.previewId);
		if (!pending || Date.now() - pending.createdAt > 18e5) {
			this.pendingImports.delete(request.previewId);
			throw profileError("NOT_FOUND", "errors.profile.importExpired");
		}
		const owner = await this.currentOwner();
		const now = this.clock.now().toISOString();
		let profile;
		if (request.importAsNew) {
			profile = ProfileSchema.parse({
				...pending.profile,
				id: (0, node_crypto.randomUUID)(),
				owner,
				createdAt: now,
				updatedAt: now,
				lastUsedAt: now,
				history: [],
				tweaks: { applied: [] }
			});
			await this.createEncryptedProfile(profile);
		} else {
			const index = await this.ensureIndex();
			const activeId = await this.ensureActiveId(index);
			const existing = await this.decryptProfile(activeId);
			profile = ProfileSchema.parse({
				...pending.profile,
				id: existing.id,
				owner,
				createdAt: existing.createdAt,
				updatedAt: now,
				lastUsedAt: now,
				history: [],
				tweaks: { applied: [] }
			});
			await this.saveProfileWithExistingProtection(profile);
			await this.updateSummary(profile, index);
		}
		await this.applyLiveState(profile);
		this.pendingImports.delete(request.previewId);
		this.logger?.info("profile.imported", { asNew: request.importAsNew });
		return this.withLiveState(profile);
	}
	/** Cópia sem caminhos desta máquina e sem estado operacional local. */
	sanitizeForTransfer(rawProfile) {
		return this.sanitizeImportedProfile(ProfileSchema.parse(rawProfile));
	}
	/** Porta interna usada pelo serviço de nuvem. */
	async importRemoteProfile(rawProfile, mode) {
		const imported = ProfileSchema.parse(rawProfile);
		await this.ensureIndex();
		const owner = await this.currentOwner();
		const now = this.clock.now().toISOString();
		if (mode === "replace") {
			const index = await this.ensureIndex();
			const activeId = await this.ensureActiveId(index);
			const existing = await this.decryptProfile(activeId);
			const profile = ProfileSchema.parse({
				...this.sanitizeImportedProfile(imported),
				id: existing.id,
				owner,
				createdAt: existing.createdAt,
				updatedAt: imported.updatedAt,
				lastUsedAt: now,
				history: [],
				tweaks: { applied: [] }
			});
			await this.saveProfileWithExistingProtection(profile);
			await this.updateSummary(profile, index);
			await this.applyLiveState(profile);
			return this.withLiveState(profile);
		}
		const profile = ProfileSchema.parse({
			...this.sanitizeImportedProfile(imported),
			id: (0, node_crypto.randomUUID)(),
			name: `${imported.name.slice(0, 52)} (remoto)`,
			owner,
			createdAt: now,
			updatedAt: now,
			lastUsedAt: now,
			history: [],
			tweaks: { applied: [] }
		});
		await this.createEncryptedProfile(profile);
		return this.withLiveState(profile);
	}
	/** Usado pelo serviço de conta para exportação LGPD; nunca atravessa o IPC diretamente. */
	async exportAccountData() {
		const index = await this.ensureIndex();
		const profiles = [];
		const lockedProfileNames = [];
		for (const stored of index.profiles) try {
			const envelope = await this.readProfileEnvelope(stored.profileId);
			const dataKey = await this.getDataKey(stored.profileId, envelope.keyProtection);
			profiles.push(this.decryptWithKey(envelope.payload, dataKey));
		} catch {
			lockedProfileNames.push("Perfil bloqueado");
		}
		return {
			exportedAt: this.clock.now().toISOString(),
			profiles,
			lockedProfileNames
		};
	}
	/** Remoção local confirmada pelo serviço de conta. */
	async deleteAllLocalData() {
		await (0, node_fs_promises.rm)(this.directory, {
			recursive: true,
			force: true
		});
		this.index = null;
		this.dataKeys.clear();
		this.lastActivity.clear();
		this.pendingImports.clear();
		this.logger?.warn("profile.all_local_data_deleted");
	}
	async ensureIndex() {
		if (this.index && this.index.profiles.length > 0) {
			if (this.index.activeProfileId !== null && this.index.profiles.some((entry) => entry.profileId === this.index?.activeProfileId)) return this.index;
		}
		if (!this.ensurePromise) this.ensurePromise = this.initializeIndex().finally(() => {
			this.ensurePromise = null;
		});
		return this.ensurePromise;
	}
	async initializeIndex() {
		const index = await this.loadIndex();
		if (index.profiles.length === 0) await this.createDefaultProfile();
		else if (!(index.activeProfileId !== null && index.profiles.some((entry) => entry.profileId === index.activeProfileId))) {
			index.activeProfileId = index.profiles[0]?.profileId ?? null;
			index.updatedAt = this.clock.now().toISOString();
			await this.persistIndex(index);
		}
		if (!this.index) throw profileError("IO", "errors.profile.initializeFailed");
		return this.index;
	}
	async loadIndex() {
		if (this.index) return this.index;
		if (!this.indexLoad) this.indexLoad = this.readIndexFromDisk().then((loaded) => {
			this.index = loaded;
			return loaded;
		}).finally(() => {
			this.indexLoad = null;
		});
		return this.indexLoad;
	}
	async ensureActiveId(index) {
		if (index.activeProfileId) {
			if (index.profiles.some((entry) => entry.profileId === index.activeProfileId)) return index.activeProfileId;
		}
		const first = index.profiles[0]?.profileId;
		if (!first) {
			await this.createDefaultProfile();
			if (!this.index?.activeProfileId) throw profileError("IO", "errors.profile.initializeFailed");
			return this.index.activeProfileId;
		}
		index.activeProfileId = first;
		await this.persistIndex(index);
		return first;
	}
	async createDefaultProfile() {
		if (!this.index) return;
		const owner = await this.currentOwner();
		const now = this.clock.now().toISOString();
		const profile = ProfileSchema.parse({
			schemaVersion: 1,
			id: (0, node_crypto.randomUUID)(),
			owner,
			name: "Meu PC",
			createdAt: now,
			updatedAt: now,
			lastUsedAt: now,
			onboardingCompleted: false,
			optimizationProfileId: "balanced",
			mascot: await this.liveMascotState() ?? void 0,
			achievements: await this.liveAchievementProgress() ?? void 0,
			history: []
		});
		await this.createEncryptedProfile(profile);
		this.logger?.info("profile.default_created");
	}
	async createEncryptedProfile(profile) {
		if (!this.safeStorage.isAvailable()) throw profileError("PERMISSION_DENIED", "errors.profile.safeStorageUnavailable");
		const index = await this.ensureIndexWithoutDefault();
		if (!index.profiles.some((entry) => entry.profileId === profile.id) && index.profiles.length >= 200) throw profileError("VALIDATION", "errors.profile.limitReached");
		const dataKey = createDataKey();
		const keyId = `profile-key-${profile.id}`;
		await this.writeKeyFile(profile.id, keyId, dataKey);
		const protection = {
			mode: "os-key",
			keyId
		};
		await this.writeEncryptedProfile(profile, dataKey, protection, profile.createdAt);
		this.dataKeys.set(profile.id, dataKey);
		this.touch(profile.id);
		index.profiles = [...index.profiles.filter((entry) => entry.profileId !== profile.id), this.storedSummaryFor(profile, dataKey)];
		index.security = [...index.security.filter((entry) => entry.profileId !== profile.id), {
			profileId: profile.id,
			pinEnabled: false,
			autoLockMinutes: 10,
			lastUnlockedAt: this.clock.now().toISOString()
		}];
		index.activeProfileId = profile.id;
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
	}
	async ensureIndexWithoutDefault() {
		return this.loadIndex();
	}
	async readIndexFromDisk() {
		const raw = await readJsonFile(this.indexPath, INDEX_MAX_BYTES).catch(() => null);
		const current = ProfileIndexSchema.safeParse(raw);
		if (current.success) return current.data;
		const legacy = LegacyProfileIndexSchema.safeParse(raw);
		if (legacy.success) {
			const migrated = await this.migrateLegacyIndex(legacy.data);
			await this.persistIndex(migrated);
			this.logger?.info("profile.index_migrated");
			return migrated;
		}
		return {
			schemaVersion: 2,
			activeProfileId: null,
			profiles: [],
			security: [],
			updatedAt: this.clock.now().toISOString()
		};
	}
	async migrateLegacyIndex(legacy) {
		const index = {
			schemaVersion: 2,
			activeProfileId: legacy.activeProfileId,
			profiles: [],
			security: legacy.security,
			updatedAt: legacy.updatedAt
		};
		for (const summary of legacy.summaries) {
			let encryptedSummary = null;
			try {
				const envelope = await this.readProfileEnvelope(summary.id);
				const dataKey = await this.getDataKey(summary.id, envelope.keyProtection);
				const profile = this.decryptWithKey(envelope.payload, dataKey);
				encryptedSummary = this.encryptSummary(this.summaryFor(profile), dataKey);
			} catch {}
			index.profiles.push({
				profileId: summary.id,
				ownerProvider: summary.ownerProvider,
				updatedAt: summary.updatedAt,
				lastUsedAt: summary.lastUsedAt,
				encryptedSummary
			});
		}
		return index;
	}
	async readProfileEnvelope(profileId) {
		const raw = await readJsonFile(this.profilePath(profileId), PROFILE_MAX_BYTES).catch(() => null);
		if (raw === null) throw profileError("NOT_FOUND", "errors.profile.notFound");
		const envelope = EncryptedProfileSchema.safeParse(raw);
		if (!envelope.success || envelope.data.profileId !== profileId) throw profileError("PROFILE_INVALID", "errors.profile.invalidFile");
		return envelope.data;
	}
	async decryptProfile(profileId) {
		const envelope = await this.readProfileEnvelope(profileId);
		const dataKey = await this.getDataKey(profileId, envelope.keyProtection);
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		if (profile.id !== profileId) throw profileError("PROFILE_INVALID", "errors.profile.invalidFile");
		return profile;
	}
	decryptWithKey(payload, dataKey) {
		const raw = decryptAesGcm(dataKey, payload).toString("utf8");
		const profile = ProfileSchema.safeParse(JSON.parse(raw));
		if (!profile.success) throw profileError("PROFILE_INVALID", "errors.profile.invalidFile");
		return profile.data;
	}
	async getDataKey(profileId, protection) {
		const cached = this.dataKeys.get(profileId);
		if (cached) return cached;
		if (protection.mode === "passphrase") throw profileError("PROFILE_LOCKED", "errors.profile.locked");
		const raw = await readJsonFile(this.keyPath(profileId), 8192).catch(() => null);
		const parsed = ProtectedKeyFileSchema.safeParse(raw);
		if (!parsed.success || parsed.data.keyId !== protection.keyId) throw profileError("PROFILE_INVALID", "errors.profile.keyMissing");
		try {
			const decoded = this.safeStorage.decryptString(parsed.data.protectedKey);
			const key = Buffer.from(decoded, "base64");
			if (key.length !== 32) throw new Error("invalid key");
			this.dataKeys.set(profileId, key);
			this.touch(profileId);
			return key;
		} catch {
			throw profileError("PROFILE_INVALID", "errors.profile.keyMissing");
		}
	}
	async unwrapWithSecret(envelope, secret) {
		if (envelope.keyProtection.mode !== "passphrase") throw profileError("VALIDATION", "errors.profile.lockNotConfigured");
		try {
			return unwrapDataKey(await deriveKey(secret, envelope.keyProtection.kdf), envelope.keyProtection.wrappedKey);
		} catch {
			throw profileError("PROFILE_INVALID", "errors.profile.invalidSecret");
		}
	}
	async writeEncryptedProfile(profile, dataKey, protection, createdAt) {
		const payload = encryptAesGcm(dataKey, JSON.stringify(profile), payloadAad(profile.id));
		const envelope = {
			format: "postformat-profile",
			version: 1,
			profileId: profile.id,
			createdAt,
			updatedAt: profile.updatedAt,
			keyProtection: protection,
			payload
		};
		await writeJsonAtomic(this.profilePath(profile.id), envelope, this.profilesDirectory);
	}
	async saveProfileWithExistingProtection(profile) {
		const envelope = await this.readProfileEnvelope(profile.id);
		const dataKey = await this.getDataKey(profile.id, envelope.keyProtection);
		await this.writeEncryptedProfile(profile, dataKey, envelope.keyProtection, envelope.createdAt);
	}
	async replaceProtectionWithPassphrase(profileId, dataKey, secret) {
		const envelope = await this.readProfileEnvelope(profileId);
		const profile = this.decryptWithKey(envelope.payload, dataKey);
		const kdf = createKdf();
		const protection = {
			mode: "passphrase",
			kdf,
			wrappedKey: wrapDataKey(await deriveKey(secret, kdf), dataKey, wrappedKeyAad(profileId))
		};
		await this.writeEncryptedProfile(profile, dataKey, protection, envelope.createdAt);
		await (0, node_fs_promises.rm)(this.keyPath(profileId), { force: true }).catch(() => void 0);
		this.dataKeys.set(profileId, dataKey);
	}
	async writeKeyFile(profileId, keyId, dataKey) {
		if (!this.safeStorage.isAvailable()) throw profileError("PERMISSION_DENIED", "errors.profile.safeStorageUnavailable");
		const protectedKey = this.safeStorage.encryptString(dataKey.toString("base64"));
		await writeJsonAtomic(this.keyPath(profileId), ProtectedKeyFileSchema.parse({
			format: "postformat-profile-key",
			version: 1,
			keyId,
			protectedKey
		}), this.keysDirectory);
	}
	async persistIndex(index) {
		const parsed = ProfileIndexSchema.parse(index);
		await writeJsonAtomic(this.indexPath, parsed, this.directory);
		this.index = parsed;
	}
	async updateSummary(profile, index) {
		const dataKey = this.dataKeys.get(profile.id);
		if (!dataKey) throw profileError("PROFILE_LOCKED", "errors.profile.locked");
		index.profiles = [...index.profiles.filter((entry) => entry.profileId !== profile.id), this.storedSummaryFor(profile, dataKey)];
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
	}
	summaryFor(profile) {
		return ProfileSummarySchema.parse({
			id: profile.id,
			name: profile.name,
			ownerProvider: profile.owner.provider,
			optimizationProfileId: profile.optimizationProfileId,
			themePresetId: profile.appearance.theme.presetId,
			updatedAt: profile.updatedAt,
			lastUsedAt: profile.lastUsedAt ?? null
		});
	}
	storedSummaryFor(profile, dataKey) {
		const summary = this.summaryFor(profile);
		return {
			profileId: profile.id,
			ownerProvider: profile.owner.provider,
			updatedAt: summary.updatedAt,
			lastUsedAt: summary.lastUsedAt,
			encryptedSummary: this.encryptSummary(summary, dataKey)
		};
	}
	encryptSummary(summary, dataKey) {
		return encryptAesGcm(dataKey, JSON.stringify({
			...summary,
			active: false,
			locked: false
		}), summaryAad(summary.id));
	}
	async decodeStoredSummary(stored) {
		try {
			const envelope = await this.readProfileEnvelope(stored.profileId);
			const dataKey = await this.getDataKey(stored.profileId, envelope.keyProtection);
			if (stored.encryptedSummary && stored.updatedAt === envelope.updatedAt) try {
				const decoded = JSON.parse(decryptAesGcm(dataKey, stored.encryptedSummary).toString("utf8"));
				const summary = ProfileSummarySchema.safeParse(decoded);
				if (summary.success && summary.data.id === stored.profileId) return {
					summary: summary.data,
					indexChanged: false
				};
			} catch {}
			const profile = this.decryptWithKey(envelope.payload, dataKey);
			const summary = this.summaryFor(profile);
			stored.encryptedSummary = this.encryptSummary(summary, dataKey);
			stored.ownerProvider = summary.ownerProvider;
			stored.updatedAt = summary.updatedAt;
			stored.lastUsedAt = summary.lastUsedAt;
			return {
				summary,
				indexChanged: true
			};
		} catch {
			return {
				summary: this.placeholderSummary(stored),
				indexChanged: false
			};
		}
	}
	placeholderSummary(stored) {
		return ProfileSummarySchema.parse({
			id: stored.profileId,
			name: "Perfil bloqueado",
			ownerProvider: stored.ownerProvider,
			optimizationProfileId: "balanced",
			updatedAt: stored.updatedAt,
			lastUsedAt: stored.lastUsedAt,
			locked: true
		});
	}
	securityMeta(index, profileId) {
		return index.security.find((entry) => entry.profileId === profileId) ?? {
			profileId,
			pinEnabled: false,
			autoLockMinutes: 10,
			lastUnlockedAt: null
		};
	}
	async setSecurityMeta(index, profileId, meta) {
		index.security = [...index.security.filter((entry) => entry.profileId !== profileId), {
			profileId,
			...meta
		}];
		index.updatedAt = this.clock.now().toISOString();
		await this.persistIndex(index);
	}
	async currentOwner() {
		try {
			return await this.auth.getOwner();
		} catch {
			return { provider: "local" };
		}
	}
	async liveMascotState() {
		if (!this.mascot) return null;
		try {
			return await this.mascot.getState();
		} catch {
			return null;
		}
	}
	async liveAchievementProgress() {
		if (!this.achievements) return null;
		try {
			return await this.achievements.getProgress();
		} catch {
			return null;
		}
	}
	async withLiveState(profile) {
		const mascot = await this.liveMascotState();
		const achievements = await this.liveAchievementProgress();
		return ProfileSchema.parse({
			...profile,
			...mascot ? { mascot } : {},
			...achievements ? { achievements } : {}
		});
	}
	async applyLiveState(profile) {
		if (this.mascot) await this.mascot.replaceState(profile.mascot).catch(() => this.logger?.warn("profile.mascot_apply_failed"));
		if (this.achievements) await this.achievements.replaceProgress(profile.achievements).catch(() => this.logger?.warn("profile.achievements_apply_failed"));
	}
	async saveCurrentLiveState() {
		const index = await this.ensureIndex();
		const activeId = index.activeProfileId;
		if (!activeId || !this.dataKeys.has(activeId)) return;
		const current = await this.decryptProfile(activeId);
		const mascot = await this.liveMascotState();
		const achievements = await this.liveAchievementProgress();
		const updated = ProfileSchema.parse({
			...current,
			...mascot ? { mascot } : {},
			...achievements ? { achievements } : {},
			updatedAt: this.clock.now().toISOString()
		});
		await this.saveProfileWithExistingProtection(updated);
		await this.updateSummary(updated, index);
	}
	hadLocalPaths(profile) {
		return Boolean(profile.appearance.background.imagePath || profile.appearance.identity.avatar.localPath || profile.appearance.identity.banner.localPath || profile.backup.destination || profile.backup.selection.includePaths.length > 0);
	}
	sanitizeImportedProfile(profile) {
		const avatar = profile.appearance.identity.avatar.source === "local" ? {
			...profile.appearance.identity.avatar,
			source: "initials",
			localPath: null
		} : {
			...profile.appearance.identity.avatar,
			localPath: null
		};
		const banner = profile.appearance.identity.banner.source === "local" ? {
			...profile.appearance.identity.banner,
			source: "gradient",
			localPath: null
		} : {
			...profile.appearance.identity.banner,
			localPath: null
		};
		const background = profile.appearance.background.kind === "image" ? {
			...profile.appearance.background,
			kind: "gradient",
			imagePath: null
		} : {
			...profile.appearance.background,
			imagePath: null
		};
		return ProfileSchema.parse({
			...profile,
			appearance: {
				...profile.appearance,
				background,
				identity: {
					...profile.appearance.identity,
					avatar,
					banner
				}
			},
			backup: {
				...profile.backup,
				destination: null,
				selection: {
					...profile.backup.selection,
					includePaths: []
				}
			},
			history: [],
			tweaks: { applied: [] }
		});
	}
	touch(profileId) {
		this.lastActivity.set(profileId, this.clock.now().getTime());
	}
	enforceAutoLock() {
		if (!this.index) return;
		const activeId = this.index.activeProfileId;
		if (!activeId || !this.dataKeys.has(activeId)) return;
		const meta = this.securityMeta(this.index, activeId);
		if (!meta.pinEnabled) return;
		const last = this.lastActivity.get(activeId) ?? 0;
		if (this.clock.now().getTime() - last > meta.autoLockMinutes * 6e4) {
			this.dataKeys.delete(activeId);
			this.lastActivity.delete(activeId);
			this.logger?.info("profile.auto_locked");
		}
	}
	profilePath(profileId) {
		return node_path.default.join(this.profilesDirectory, `${profileId}.json`);
	}
	keyPath(profileId) {
		return node_path.default.join(this.keysDirectory, `${profileId}.json`);
	}
};
var HELPER_PIPE_PREFIX = "\\\\.\\pipe\\postformat-helper-";
var HELPER_SESSION_DIRECTORY_NAME = "helper-sessions";
var HelperTokenSchema = zod.z.string().length(43).regex(/^[A-Za-z0-9_-]{43}$/, "Token de sessão inválido");
var HelperPipeNameSchema = zod.z.string().max(128).regex(/^\\\\\.\\pipe\\postformat-helper-[a-f0-9]{32}$/, "Nome de pipe do helper inválido");
var HelperSessionSchema = zod.z.object({
	version: zod.z.literal(1),
	protocol: zod.z.literal(1),
	pipeName: HelperPipeNameSchema,
	token: HelperTokenSchema,
	createdAt: IsoDateTimeSchema,
	expiresAt: IsoDateTimeSchema,
	appVersion: SemverSchema
}).strict();
var HelperHelloRequestSchema = zod.z.object({
	type: zod.z.literal("hello"),
	protocol: zod.z.literal(1),
	token: HelperTokenSchema
}).strict();
var HelperExecuteRequestSchema = zod.z.object({
	type: zod.z.literal("execute"),
	requestId: UuidSchema,
	operation: TweakOperationSchema,
	dryRun: zod.z.boolean().prefault(false)
}).strict();
var HelperPingRequestSchema = zod.z.object({
	type: zod.z.literal("ping"),
	requestId: UuidSchema
}).strict();
/**
* Ação privilegiada fixa: não recebe descrição, namespace, caminho nem
* qualquer texto do renderer/catálogo. O helper define o comando internamente.
*/
var HelperCreateRestorePointRequestSchema = zod.z.object({
	type: zod.z.literal("create-restore-point"),
	requestId: UuidSchema,
	dryRun: zod.z.boolean().prefault(false)
}).strict();
var HelperShutdownRequestSchema = zod.z.object({
	type: zod.z.literal("shutdown"),
	requestId: UuidSchema
}).strict();
var HelperRequestSchema = zod.z.discriminatedUnion("type", [
	HelperHelloRequestSchema,
	HelperExecuteRequestSchema,
	HelperPingRequestSchema,
	HelperCreateRestorePointRequestSchema,
	HelperShutdownRequestSchema
]);
var HelperHelloResponseSchema = zod.z.object({
	type: zod.z.literal("hello-ok"),
	protocol: zod.z.literal(1),
	helperPid: zod.z.number().int().positive(),
	startedAt: IsoDateTimeSchema,
	inactivityMs: zod.z.number().int().positive()
}).strict();
var HelperCommandReportSchema = zod.z.object({
	purpose: zod.z.string().min(1).max(160),
	executable: AllowedExecutableSchema,
	requiresElevation: zod.z.boolean(),
	planned: zod.z.boolean(),
	exitCode: zod.z.number().int().nullable()
}).strict();
var HelperExecuteResultSchema = zod.z.object({
	type: zod.z.literal("execute-result"),
	requestId: UuidSchema,
	success: zod.z.boolean(),
	dryRun: zod.z.boolean(),
	commands: zod.z.array(HelperCommandReportSchema).max(64),
	error: AppErrorSchema.nullable(),
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema
}).strict();
var HelperPongSchema = zod.z.object({
	type: zod.z.literal("pong"),
	requestId: UuidSchema,
	helperPid: zod.z.number().int().positive()
}).strict();
var HelperRestorePointResultSchema = zod.z.object({
	type: zod.z.literal("restore-point-result"),
	requestId: UuidSchema,
	success: zod.z.boolean(),
	dryRun: zod.z.boolean(),
	error: AppErrorSchema.nullable(),
	startedAt: IsoDateTimeSchema,
	finishedAt: IsoDateTimeSchema
}).strict();
var HelperShutdownAckSchema = zod.z.object({
	type: zod.z.literal("shutdown-ok"),
	requestId: UuidSchema
}).strict();
var HelperResponseSchema = zod.z.union([
	HelperHelloResponseSchema,
	HelperExecuteResultSchema,
	HelperPongSchema,
	HelperRestorePointResultSchema,
	HelperShutdownAckSchema
]);
var HelperStatusStateSchema = zod.z.enum([
	"not-started",
	"starting",
	"ready",
	"error",
	"stopped"
]);
var HelperStatusSchema = zod.z.object({
	state: HelperStatusStateSchema,
	protocolVersion: zod.z.number().int().positive(),
	helperPid: zod.z.number().int().positive().nullable(),
	startedAt: IsoDateTimeSchema.nullable(),
	lastError: AppErrorSchema.nullable()
}).strict();
