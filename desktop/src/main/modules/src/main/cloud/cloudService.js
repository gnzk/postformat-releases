// src/main/cloud/cloudService.ts
var STATE_FILE$2 = "state.json";
var STATE_MAX_BYTES$2 = 131072;
var CLOUD_PROFILE_MAX_BYTES = 5242880;
var CloudStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	enabled: zod.z.boolean(),
	e2eeEnabled: zod.z.literal(true),
	lastSyncedAt: IsoDateTimeSchema.nullable(),
	lastKnownRemoteVersion: zod.z.string().max(80).nullable(),
	conflict: CloudConflictSchema.nullable(),
	updatedAt: IsoDateTimeSchema
}).strict();
function cloudError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function defaultState(now) {
	return {
		schemaVersion: 1,
		enabled: false,
		e2eeEnabled: true,
		lastSyncedAt: null,
		lastKnownRemoteVersion: null,
		conflict: null,
		updatedAt: now
	};
}
function cloudAad(profileId) {
	return `postformat:cloud:payload:v1:${profileId}`;
}
var DefaultCloudService = class {
	directory;
	filePath;
	options;
	clock;
	rest;
	auth;
	profile;
	stateCache = null;
	lastPassphrase = null;
	constructor(options) {
		this.options = options;
		this.directory = node_path.default.join(options.userDataPath, "cloud");
		this.filePath = node_path.default.join(this.directory, STATE_FILE$2);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.rest = options.rest;
		this.auth = options.auth;
		this.profile = options.profile;
	}
	/** Troca de conta/sessão: a frase E2EE nunca sobrevive em memória. */
	clearSensitiveSession() {
		this.lastPassphrase = null;
	}
	async getStatus() {
		const state = await this.loadState();
		const user = await this.auth.getAuthUser().catch(() => null);
		let pendingChanges = state.conflict !== null || state.enabled && !state.lastSyncedAt;
		if (!pendingChanges && state.lastSyncedAt) try {
			pendingChanges = (await this.profile.getActiveProfile()).updatedAt > state.lastSyncedAt;
		} catch {
			pendingChanges = false;
		}
		return CloudSyncStatusSchema.parse({
			configured: this.options.cloudFeatureEnabled && this.options.supabaseEnabled && user?.provider === "discord",
			enabled: state.enabled,
			e2eeEnabled: state.e2eeEnabled,
			lastSyncedAt: state.lastSyncedAt,
			pendingChanges,
			conflict: state.conflict
		});
	}
	async configure(rawSettings) {
		const settings = CloudConfigurationSchema.parse(rawSettings);
		if (!settings.e2eeEnabled) throw cloudError("VALIDATION", "errors.cloud.e2eeRequired");
		const state = await this.loadState();
		const next = CloudStateSchema.parse({
			...state,
			enabled: settings.enabled,
			conflict: settings.enabled ? state.conflict : null,
			e2eeEnabled: true,
			updatedAt: this.clock.now().toISOString()
		});
		await this.persistState(next);
		if (!settings.enabled) this.lastPassphrase = null;
		return this.getStatus();
	}
	async sync(rawRequest) {
		const request = CloudSyncRequestSchema.parse(rawRequest);
		const state = await this.loadState();
		const [user, token] = await Promise.all([this.auth.getAuthUser().catch(() => null), this.auth.getAccessToken().catch(() => null)]);
		if (!this.options.cloudFeatureEnabled || !this.options.supabaseEnabled || !state.enabled || user?.provider !== "discord" || !token) return this.failed("errors.cloud.notConfigured");
		if (!request.e2eePassphrase) return this.failed("errors.cloud.passphraseRequired");
		let profile;
		try {
			profile = await this.profile.getActiveProfile();
		} catch (cause) {
			return this.failed(cause instanceof AppErrorException ? cause.appError.messageKey : "errors.profile.locked");
		}
		if (profile.id !== request.profileId) return this.failed("errors.cloud.profileMismatch");
		try {
			const remote = await this.rest.getProfile(token, user.id, profile.id);
			if (this.hasConflict(state, remote, profile)) {
				const conflict = CloudConflictSchema.parse({
					id: (0, node_crypto.randomUUID)(),
					profileId: profile.id,
					localUpdatedAt: profile.updatedAt,
					remoteUpdatedAt: remote?.updated_at ?? profile.updatedAt,
					externalDeviceLabel: remote?.device_label ?? null
				});
				const next = CloudStateSchema.parse({
					...state,
					conflict,
					updatedAt: this.clock.now().toISOString()
				});
				this.lastPassphrase = request.e2eePassphrase;
				await this.persistState(next);
				return CloudSyncResultSchema.parse({
					syncedAt: null,
					status: "conflict",
					conflict,
					messageKey: "cloud.sync.conflict"
				});
			}
			const revision = (remote?.revision ?? 0) + 1;
			const now = this.clock.now().toISOString();
			const envelope = await this.encryptProfile(profile, request.e2eePassphrase, now);
			await this.rest.upsertProfile(token, {
				userId: user.id,
				profileId: profile.id,
				revision,
				appVersion: this.options.appVersion,
				deviceLabel: null,
				encryptedPayload: envelope,
				updatedAt: now
			});
			const next = CloudStateSchema.parse({
				...state,
				lastSyncedAt: now,
				lastKnownRemoteVersion: String(revision),
				conflict: null,
				updatedAt: now
			});
			this.lastPassphrase = request.e2eePassphrase;
			await this.persistState(next);
			this.options.logger?.info("cloud.sync_succeeded", { revision });
			return CloudSyncResultSchema.parse({
				syncedAt: now,
				status: "succeeded",
				conflict: null,
				messageKey: "cloud.sync.succeeded"
			});
		} catch (cause) {
			this.options.logger?.warn("cloud.sync_failed");
			return this.failed(cause instanceof AppErrorException ? cause.appError.messageKey : "errors.cloud.syncFailed");
		}
	}
	async resolveConflict(rawRequest) {
		const request = ResolveCloudConflictRequestSchema.parse(rawRequest);
		const resolution = CloudConflictResolutionSchema.parse(request.resolution);
		const state = await this.loadState();
		if (!state.conflict || state.conflict.id !== request.conflictId) throw cloudError("NOT_FOUND", "errors.cloud.conflictNotFound");
		const [user, token] = await Promise.all([this.auth.getAuthUser().catch(() => null), this.auth.getAccessToken().catch(() => null)]);
		if (user?.provider !== "discord" || !token) return this.failed("errors.cloud.notConfigured");
		if (!this.lastPassphrase) return this.failed("errors.cloud.passphraseRequired");
		try {
			const remote = await this.rest.getProfile(token, user.id, state.conflict.profileId);
			if (!remote) {
				const next = CloudStateSchema.parse({
					...state,
					conflict: null,
					updatedAt: this.clock.now().toISOString()
				});
				await this.persistState(next);
				return CloudSyncResultSchema.parse({
					syncedAt: null,
					status: "succeeded",
					conflict: null,
					messageKey: "cloud.conflict.remoteMissing"
				});
			}
			if (resolution === "use-local") {
				const profile = await this.profile.getActiveProfile();
				const revision = remote.revision + 1;
				const now = this.clock.now().toISOString();
				const envelope = await this.encryptProfile(profile, this.lastPassphrase, now);
				await this.rest.upsertProfile(token, {
					userId: user.id,
					profileId: profile.id,
					revision,
					appVersion: this.options.appVersion,
					deviceLabel: null,
					encryptedPayload: envelope,
					updatedAt: now
				});
				const next = CloudStateSchema.parse({
					...state,
					lastSyncedAt: now,
					lastKnownRemoteVersion: String(revision),
					conflict: null,
					updatedAt: now
				});
				await this.persistState(next);
				return CloudSyncResultSchema.parse({
					syncedAt: now,
					status: "succeeded",
					conflict: null,
					messageKey: "cloud.conflict.localKept"
				});
			}
			const remoteProfile = await this.decryptProfile(remote, this.lastPassphrase);
			await this.profile.importRemoteProfile(remoteProfile, resolution === "use-remote" ? "replace" : "keep-both");
			const now = this.clock.now().toISOString();
			const next = CloudStateSchema.parse({
				...state,
				lastSyncedAt: now,
				lastKnownRemoteVersion: String(remote.revision),
				conflict: null,
				updatedAt: now
			});
			await this.persistState(next);
			return CloudSyncResultSchema.parse({
				syncedAt: now,
				status: "succeeded",
				conflict: null,
				messageKey: resolution === "use-remote" ? "cloud.conflict.remoteApplied" : "cloud.conflict.keptBoth"
			});
		} catch (cause) {
			this.options.logger?.warn("cloud.conflict_resolve_failed");
			return this.failed(cause instanceof AppErrorException ? cause.appError.messageKey : "errors.cloud.conflictFailed");
		}
	}
	async wipeCloud() {
		const [user, token] = await Promise.all([this.auth.getAuthUser().catch(() => null), this.auth.getAccessToken().catch(() => null)]);
		if (user?.provider !== "discord" || !token) throw cloudError("PERMISSION_DENIED", "errors.cloud.notConfigured");
		await this.rest.deleteProfiles(token, user.id);
		const state = await this.loadState();
		await this.persistState(CloudStateSchema.parse({
			...state,
			enabled: false,
			lastSyncedAt: null,
			lastKnownRemoteVersion: null,
			conflict: null,
			updatedAt: this.clock.now().toISOString()
		}));
		this.lastPassphrase = null;
		this.options.logger?.info("cloud.cloud_wiped");
	}
	async createShare(_request) {
		throw cloudError("UNSUPPORTED", "errors.cloud.sharesUnsupported");
	}
	async revokeShare(_shareId) {
		throw cloudError("UNSUPPORTED", "errors.cloud.sharesUnsupported");
	}
	async listShares() {
		return [];
	}
	hasConflict(state, remote, profile) {
		if (!remote) return false;
		if (state.lastKnownRemoteVersion === null) return new Date(remote.updated_at).getTime() > new Date(profile.updatedAt).getTime();
		return String(remote.revision) !== state.lastKnownRemoteVersion;
	}
	async encryptProfile(profile, passphrase, updatedAt) {
		const snapshot = this.profile.sanitizeForTransfer(profile);
		const serialized = JSON.stringify(snapshot);
		if (Buffer.byteLength(serialized, "utf8") > CLOUD_PROFILE_MAX_BYTES) throw cloudError("VALIDATION", "errors.cloud.profileTooLarge");
		const kdf = createKdf();
		const payload = encryptAesGcm(await deriveKey(passphrase, kdf), serialized, cloudAad(profile.id));
		return CloudProfileEnvelopeSchema.parse({
			format: "postformat-cloud-profile",
			version: 1,
			profileId: profile.id,
			appVersion: this.options.appVersion,
			updatedAt,
			kdf,
			payload
		});
	}
	async decryptProfile(remote, passphrase) {
		try {
			if (remote.encrypted_payload.profileId !== remote.profile_id) throw new Error("envelope profile id mismatch");
			const key = await deriveKey(passphrase, remote.encrypted_payload.kdf);
			const profile = ProfileSchema.parse(JSON.parse(decryptAesGcm(key, remote.encrypted_payload.payload).toString("utf8")));
			if (profile.id !== remote.profile_id) throw new Error("profile id mismatch");
			return profile;
		} catch {
			throw cloudError("PERMISSION_DENIED", "errors.cloud.decryptFailed");
		}
	}
	failed(messageKey) {
		return CloudSyncResultSchema.parse({
			syncedAt: null,
			status: "failed",
			conflict: null,
			messageKey
		});
	}
	async loadState() {
		if (this.stateCache) return this.stateCache;
		const raw = await readJsonFile(this.filePath, STATE_MAX_BYTES$2).catch(() => null);
		const parsed = CloudStateSchema.safeParse(raw);
		this.stateCache = parsed.success ? parsed.data : defaultState(this.clock.now().toISOString());
		return this.stateCache;
	}
	async persistState(state) {
		const parsed = CloudStateSchema.parse(state);
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		this.stateCache = parsed;
	}
};
