// src/main/auth/authService.ts
var DISCORD_SESSION_FILE = "discord-session.json";
var LOCAL_SESSION_FILE = "local-session.json";
var SESSION_MAX_BYTES = 65536;
var ProtectedSessionFileSchema = zod.z.object({
	format: zod.z.literal("postformat-auth-session"),
	version: zod.z.literal(1),
	protectedPayload: zod.z.string().min(16).max(64e3)
}).strict();
var DiscordSessionPayloadSchema = zod.z.object({
	accessToken: zod.z.string().min(1).max(4096),
	refreshToken: zod.z.string().min(1).max(4096),
	expiresAt: zod.z.string().datetime(),
	issuedAt: zod.z.string().datetime(),
	user: AuthUserSchema
}).strict();
var LocalSessionPayloadSchema = zod.z.object({
	userId: zod.z.string().min(3).max(128),
	displayName: zod.z.string().min(1).max(60),
	issuedAt: zod.z.string().datetime()
}).strict();
function authError$1(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "NETWORK"
	}));
}
function localUserId() {
	return `local-${(0, node_crypto.randomUUID)()}`;
}
var DefaultAuthService = class {
	directory;
	discordPath;
	localPath;
	options;
	clock;
	safeStorage;
	pending = null;
	guestSession = null;
	cachedDiscord;
	accountData = null;
	cloudData = null;
	refreshPromise = null;
	sessionEpoch = 0;
	sessionLock = Promise.resolve();
	constructor(options) {
		this.options = options;
		this.directory = node_path.default.join(options.userDataPath, "auth");
		this.discordPath = node_path.default.join(this.directory, DISCORD_SESSION_FILE);
		this.localPath = node_path.default.join(this.directory, LOCAL_SESSION_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.safeStorage = options.safeStorage;
	}
	setAccountDataPort(port) {
		this.accountData = port;
	}
	setCloudDataPort(port) {
		this.cloudData = port;
	}
	clearCloudSecrets() {
		try {
			this.cloudData?.clearSensitiveSession?.();
		} catch {}
	}
	async getConfiguration() {
		const discordAvailable = this.options.discordFeatureEnabled && this.options.portable !== true && this.options.supabaseEnabled && await this.options.gateway.isDiscordConfigured().catch(() => false);
		return {
			discordAvailable,
			cloudAvailable: discordAvailable && this.options.cloudFeatureEnabled && this.options.supabaseEnabled,
			messageKey: discordAvailable ? "auth.config.ready" : this.options.portable ? "auth.config.portableUnavailable" : "auth.config.discordUnavailable"
		};
	}
	async getSession() {
		if (this.guestSession) return this.guestSession;
		const discord = await this.readDiscordSession();
		if (discord) {
			const current = await this.refreshIfNeeded(discord);
			if (current) return this.sanitizeSession(current, "discord");
		}
		const local = await this.readLocalSession();
		if (!local) return null;
		return AuthSessionSchema.parse({
			mode: "local",
			user: {
				id: local.userId,
				provider: "local",
				displayName: local.displayName
			},
			issuedAt: local.issuedAt,
			expiresAt: null
		});
	}
	async startDiscordLogin() {
		if (!(await this.getConfiguration()).discordAvailable) throw authError$1("UNSUPPORTED", "errors.auth.discordUnavailable");
		if (this.pending) throw authError$1("VALIDATION", "errors.auth.flowAlreadyRunning");
		const started = await this.options.gateway.start(this.options.redirectUrl);
		const target = new URL(started.url);
		if (target.protocol !== "https:" || target.hostname !== new URL(this.options.supabaseUrl).hostname) {
			this.options.gateway.cancel();
			throw authError$1("PERMISSION_DENIED", "errors.auth.invalidAuthorizeUrl");
		}
		const flowId = (0, node_crypto.randomUUID)();
		this.pending = {
			flowId,
			expiresAt: this.clock.now().getTime() + 6e5
		};
		try {
			await this.options.openExternal(target.toString());
		} catch {
			this.pending = null;
			this.options.gateway.cancel();
			throw authError$1("PERMISSION_DENIED", "errors.auth.browserOpenFailed");
		}
		return {
			flowId,
			startedAt: this.clock.now().toISOString(),
			expiresAt: new Date(this.pending.expiresAt).toISOString()
		};
	}
	async cancelDiscordLogin(rawFlowId) {
		const flowId = UuidSchema.parse(rawFlowId);
		if (this.pending?.flowId === flowId) {
			this.pending = null;
			this.options.gateway.cancel();
		}
	}
	/** Chamado pelo main quando o protocolo postformat://auth/callback chega. */
	async handleCallback(callbackUrl) {
		if (!this.pending || this.clock.now().getTime() > this.pending.expiresAt) {
			this.pending = null;
			return null;
		}
		let url;
		try {
			url = new URL(callbackUrl);
		} catch {
			return null;
		}
		if (url.protocol !== "postformat:" || url.hostname !== "auth" || url.pathname !== "/callback") return null;
		let tokens;
		try {
			tokens = await this.options.gateway.complete(callbackUrl);
		} catch (cause) {
			this.pending = null;
			throw cause;
		}
		const payload = this.toPayload(tokens);
		this.pending = null;
		await this.withSessionLock(async () => {
			this.sessionEpoch += 1;
			this.clearCloudSecrets();
			this.guestSession = null;
			await this.writeDiscordSession(payload);
			await (0, node_fs_promises.rm)(this.localPath, { force: true }).catch(() => void 0);
			this.cachedDiscord = payload;
		});
		this.options.logger?.info("auth.discord_login_succeeded");
		return this.sanitizeSession(payload, "discord");
	}
	async continueLocal(rawRequest) {
		const request = LocalLoginRequestSchema.parse(rawRequest);
		return this.withSessionLock(async () => {
			const existing = await this.readLocalSession();
			const payload = LocalSessionPayloadSchema.parse({
				userId: existing?.userId ?? localUserId(),
				displayName: request.displayName.trim(),
				issuedAt: this.clock.now().toISOString()
			});
			this.sessionEpoch += 1;
			this.clearCloudSecrets();
			await this.writeProtected(this.localPath, payload);
			await (0, node_fs_promises.rm)(this.discordPath, { force: true }).catch(() => void 0);
			this.cachedDiscord = null;
			this.guestSession = null;
			this.pending = null;
			return AuthSessionSchema.parse({
				mode: "local",
				user: {
					id: payload.userId,
					provider: "local",
					displayName: payload.displayName
				},
				issuedAt: payload.issuedAt,
				expiresAt: null
			});
		});
	}
	async continueAsGuest() {
		this.sessionEpoch += 1;
		this.clearCloudSecrets();
		this.guestSession = AuthSessionSchema.parse({
			mode: "guest",
			user: null,
			issuedAt: this.clock.now().toISOString(),
			expiresAt: null
		});
		return this.guestSession;
	}
	async logout() {
		this.sessionEpoch += 1;
		const token = await this.getAccessToken().catch(() => null);
		if (token) await this.options.gateway.signOut(token);
		await this.withSessionLock(async () => {
			await (0, node_fs_promises.rm)(this.discordPath, { force: true }).catch(() => void 0);
			await (0, node_fs_promises.rm)(this.localPath, { force: true }).catch(() => void 0);
			this.cachedDiscord = null;
			this.clearCloudSecrets();
			this.guestSession = null;
			this.pending = null;
			this.options.gateway.cancel();
		});
		this.options.logger?.info("auth.logout");
	}
	async deleteAccount(rawRequest) {
		const request = DeleteAccountRequestSchema.parse(rawRequest);
		let localDeleted = false;
		let cloudDeleted = false;
		if (request.deleteCloudData) {
			if (!this.cloudData) throw authError$1("UNSUPPORTED", "errors.auth.cloudDataUnavailable");
			await this.cloudData.wipeAccountData();
			cloudDeleted = true;
		}
		if (request.deleteLocalData) {
			if (!this.accountData) throw authError$1("UNSUPPORTED", "errors.auth.accountDataUnavailable");
			await this.accountData.deleteAllLocalData();
			localDeleted = true;
		}
		await this.logout();
		return DeleteAccountResultSchema.parse({
			localDeleted,
			cloudDeleted,
			completedAt: this.clock.now().toISOString()
		});
	}
	async exportData(rawRequest) {
		const request = DataExportRequestSchema.parse(rawRequest);
		if (!this.options.saveFile) throw authError$1("UNSUPPORTED", "errors.auth.saveDialogUnavailable");
		const data = this.accountData ? await this.accountData.exportAccountData() : {
			exportedAt: this.clock.now().toISOString(),
			profiles: []
		};
		const session = await this.getSession();
		const exportedAt = this.clock.now().toISOString();
		const payload = {
			format: "postformat-data-export",
			version: 1,
			exportedAt,
			session,
			data
		};
		const filePath = await this.options.saveFile(`PostFormat-dados-${exportedAt.slice(0, 10)}.json`);
		if (!filePath) throw authError$1("CANCELLED", "errors.auth.exportCancelled");
		let serialized = JSON.stringify(payload, null, 2);
		if (request.encrypt) {
			if (!request.passphrase) throw authError$1("VALIDATION", "errors.auth.passphraseRequired");
			const dataKey = createDataKey();
			const kdf = createKdf();
			const wrappedKey = wrapDataKey(await deriveKey(request.passphrase, kdf), dataKey, "postformat:data-export:key:v1");
			const envelope = PassphraseEncryptedEnvelopeSchema.parse({
				format: "postformat-passphrase-envelope",
				version: 1,
				kdf,
				payload: encryptAesGcm(dataKey, serialized, `postformat:data-export:payload:v1:${sha256Hex(payload.format)}`),
				createdAt: exportedAt
			});
			serialized = JSON.stringify({
				format: "postformat-encrypted-data-export",
				version: 1,
				kdf,
				wrappedKey,
				envelope
			}, null, 2);
		}
		await (0, node_fs_promises.mkdir)(node_path.default.dirname(filePath), {
			recursive: true,
			mode: 448
		});
		await (0, node_fs_promises.writeFile)(filePath, serialized, {
			encoding: "utf8",
			mode: 384
		});
		this.options.logger?.info("auth.data_exported", { encrypted: request.encrypt });
		return DataExportResultSchema.parse({
			filePath,
			exportedAt,
			format: "json",
			encrypted: request.encrypt
		});
	}
	/** Tokens nunca atravessam IPC; a nuvem obtém o token pelo main. */
	async getAccessToken() {
		if (this.guestSession) return null;
		const discord = await this.readDiscordSession();
		if (!discord) return null;
		return (await this.refreshIfNeeded(discord))?.accessToken ?? null;
	}
	async getOwner() {
		const session = await this.getSession();
		if (session?.mode === "discord" && session.user) return {
			provider: "discord",
			subjectId: session.user.id
		};
		if (session?.mode === "local" && session.user) return {
			provider: "local",
			subjectId: session.user.id
		};
		return { provider: "local" };
	}
	async getAuthUser() {
		return (await this.getSession())?.user ?? null;
	}
	sanitizeSession(session, mode) {
		if ("user" in session) return AuthSessionSchema.parse({
			mode,
			user: session.user,
			issuedAt: session.issuedAt,
			expiresAt: session.expiresAt
		});
		return AuthSessionSchema.parse({
			mode: "local",
			user: null,
			issuedAt: session.issuedAt,
			expiresAt: null
		});
	}
	toPayload(tokens) {
		return DiscordSessionPayloadSchema.parse({
			accessToken: tokens.accessToken,
			refreshToken: tokens.refreshToken,
			expiresAt: tokens.expiresAt,
			issuedAt: this.clock.now().toISOString(),
			user: tokens.user
		});
	}
	async refreshIfNeeded(session) {
		if (new Date(session.expiresAt).getTime() > this.clock.now().getTime() + 6e4) return session;
		const epoch = this.sessionEpoch;
		if (!this.refreshPromise) this.refreshPromise = this.performRefresh(session, epoch).finally(() => {
			this.refreshPromise = null;
		});
		const refreshed = await this.refreshPromise;
		return this.sessionEpoch === epoch ? refreshed : null;
	}
	async performRefresh(session, epoch) {
		try {
			const refreshed = await this.options.gateway.refresh(session.refreshToken);
			if (this.sessionEpoch !== epoch) return null;
			const payload = this.toPayload(refreshed);
			return await this.withSessionLock(async () => {
				if (this.sessionEpoch !== epoch) return null;
				await this.writeDiscordSession(payload);
				this.cachedDiscord = payload;
				return payload;
			});
		} catch {
			if (this.sessionEpoch === epoch) {
				await (0, node_fs_promises.rm)(this.discordPath, { force: true }).catch(() => void 0);
				this.cachedDiscord = null;
			}
			return null;
		}
	}
	async readDiscordSession() {
		if (this.cachedDiscord !== void 0) return this.cachedDiscord;
		const payload = await this.readProtected(this.discordPath, DiscordSessionPayloadSchema);
		this.cachedDiscord = payload;
		return payload;
	}
	async readLocalSession() {
		return this.readProtected(this.localPath, LocalSessionPayloadSchema);
	}
	async withSessionLock(action) {
		let release;
		const previous = this.sessionLock;
		this.sessionLock = new Promise((resolve) => {
			release = resolve;
		});
		await previous.catch(() => void 0);
		try {
			return await action();
		} finally {
			release();
		}
	}
	async writeDiscordSession(payload) {
		if (!this.safeStorage.isAvailable()) throw authError$1("PERMISSION_DENIED", "errors.auth.safeStorageUnavailable");
		await this.writeProtected(this.discordPath, payload);
	}
	async writeProtected(filePath, payload) {
		if (!this.safeStorage.isAvailable()) throw authError$1("PERMISSION_DENIED", "errors.auth.safeStorageUnavailable");
		const protectedPayload = this.safeStorage.encryptString(JSON.stringify(payload));
		await writeJsonAtomic(filePath, ProtectedSessionFileSchema.parse({
			format: "postformat-auth-session",
			version: 1,
			protectedPayload
		}), this.directory);
	}
	async readProtected(filePath, schema) {
		if (!this.safeStorage.isAvailable()) return null;
		const raw = await readJsonFile(filePath, SESSION_MAX_BYTES).catch(() => null);
		const parsed = ProtectedSessionFileSchema.safeParse(raw);
		if (!parsed.success) return null;
		try {
			const decoded = this.safeStorage.decryptString(parsed.data.protectedPayload);
			const payload = schema.safeParse(JSON.parse(decoded));
			return payload.success ? payload.data : null;
		} catch {
			return null;
		}
	}
};
