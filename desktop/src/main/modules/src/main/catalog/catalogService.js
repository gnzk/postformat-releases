// src/main/catalog/catalogService.ts
var REFRESH_TIMEOUT_MS = 15e3;
var USER_AGENT_PREFIX = "PostFormat";
function offlineError(messageKey, retryable = true) {
	return createAppError({
		code: "NETWORK",
		messageKey,
		retryable
	});
}
function validationError$1(messageKey) {
	return createAppError({
		code: "VALIDATION",
		messageKey,
		retryable: false
	});
}
function signatureError(messageKey) {
	return createAppError({
		code: "CATALOG_SIGNATURE",
		messageKey,
		retryable: false
	});
}
function rollbackError(localVersion, remoteVersion) {
	return createAppError({
		code: "CATALOG_ROLLBACK",
		messageKey: "catalog.rollbackRejected",
		params: {
			localVersion,
			remoteVersion
		},
		retryable: false
	});
}
function appVersionError(appVersion, minAppVersion) {
	return createAppError({
		code: "VALIDATION",
		messageKey: "catalog.appVersionUnsupported",
		params: {
			appVersion,
			minAppVersion
		},
		retryable: false
	});
}
function maxVersion(left, right) {
	return compareSemverVersions(left, right) >= 0 ? left : right;
}
function cacheExpiry(fetchedAt, maxAgeHours) {
	const date = new Date(fetchedAt);
	date.setTime(date.getTime() + maxAgeHours * 36e5);
	return date.toISOString();
}
var DefaultCatalogService = class {
	options;
	cache;
	active;
	highestTrustedVersion;
	initializePromise = null;
	refreshPromise = null;
	updateListener;
	constructor(options) {
		this.options = options;
		this.cache = new FileCatalogCache(node_path.default.join(options.userDataPath, "catalog"));
		this.highestTrustedVersion = options.bundledVersion;
		this.updateListener = options.onUpdated ?? null;
		this.active = this.bundledActive(options.bundledPayload);
	}
	setUpdateListener(listener) {
		this.updateListener = listener;
	}
	async initialize() {
		if (!this.initializePromise) this.initializePromise = this.initializeInternal();
		await this.initializePromise;
	}
	getPayload() {
		return this.active.payload;
	}
	async getView() {
		await this.initialize();
		return this.view();
	}
	async getChangelog() {
		await this.initialize();
		return [...this.active.payload.changelog].sort((a, b) => {
			const byDate = b.releasedAt.localeCompare(a.releasedAt);
			return byDate !== 0 ? byDate : b.catalogVersion.localeCompare(a.catalogVersion);
		});
	}
	async getThemes() {
		await this.initialize();
		return [...this.active.payload.themes];
	}
	async getKillSwitchNotices() {
		await this.initialize();
		return this.active.payload.killedTweaks.map((entry) => CatalogKillSwitchNoticeSchema.parse({
			tweakId: entry.tweakId,
			reason: entry.reason,
			killedAt: entry.killedAt
		}));
	}
	async refresh() {
		await this.initialize();
		if (this.refreshPromise) return this.refreshPromise;
		this.refreshPromise = this.refreshInternal().finally(() => {
			this.refreshPromise = null;
		});
		return this.refreshPromise;
	}
	async initializeInternal() {
		const trust = await this.cache.readTrust();
		if (trust) this.highestTrustedVersion = maxVersion(this.highestTrustedVersion, trust.highestTrustedVersion);
		const cached = await this.cache.read();
		if (!cached) return;
		if (!await this.acceptCached(cached)) return;
		if (compareSemverVersions(cached.envelope.payload.catalogVersion, this.highestTrustedVersion) < 0) {
			this.options.logger?.warn("catalog.cache_rollback_rejected", { version: cached.envelope.payload.catalogVersion });
			return;
		}
		this.active = this.fromEnvelope(cached.envelope, "cache", cached.fetchedAt, cached.etag);
		this.highestTrustedVersion = maxVersion(this.highestTrustedVersion, cached.envelope.payload.catalogVersion);
		try {
			await this.persistTrust(cached.envelope);
		} catch {
			this.options.logger?.warn("catalog.trust_write_failed");
		}
		this.options.logger?.info("catalog.cache_loaded", {
			version: cached.envelope.payload.catalogVersion,
			keyId: cached.envelope.keyId
		});
	}
	async acceptCached(record) {
		const verified = verifyCatalogEnvelope(record.envelope, this.options.publicKeys, this.options.clock.now());
		if (!verified.ok) {
			this.options.logger?.warn("catalog.cache_signature_rejected", { code: verified.code });
			return false;
		}
		if (compareSemverVersions(this.options.appVersion, record.envelope.payload.minAppVersion) < 0) {
			this.options.logger?.warn("catalog.cache_app_version_rejected", { minAppVersion: record.envelope.payload.minAppVersion });
			return false;
		}
		const validation = validateCatalogPayload(record.envelope.payload, {
			clock: this.options.clock,
			requireSupportedOperations: true
		});
		if (!validation.valid) {
			this.options.logger?.warn("catalog.cache_payload_rejected", { errors: validation.issues.filter((issue) => issue.severity === "error").length });
			return false;
		}
		return true;
	}
	async refreshInternal() {
		if (!this.isConfigured()) return this.refreshResult("rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.notConfigured", validationError$1("catalog.notConfigured"));
		let response;
		try {
			response = await this.options.http.get({
				url: this.options.url,
				etag: this.active.etag,
				timeoutMs: REFRESH_TIMEOUT_MS,
				maxBytes: this.options.maxBytes,
				userAgent: `${USER_AGENT_PREFIX}/${this.options.appVersion}`
			});
		} catch (cause) {
			const reason = cause instanceof CatalogHttpError ? cause.reason : "network";
			const offline = reason === "network" || reason === "timeout";
			return this.refreshResult(offline ? "offline" : "rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, offline ? "catalog.offline" : "catalog.httpRejected", offline ? offlineError("catalog.offline", true) : validationError$1("catalog.httpRejected"));
		}
		if (response.status === 304) {
			await this.touchCache();
			return this.refreshResult("not-modified", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.notModified");
		}
		if (response.status < 200 || response.status >= 300) {
			const offline = response.status === 408 || response.status === 429 || response.status >= 500;
			return this.refreshResult(offline ? "offline" : "rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.httpRejected", offline ? offlineError("catalog.httpRejected", true) : validationError$1("catalog.httpRejected"));
		}
		let parsedJson;
		try {
			parsedJson = JSON.parse(response.body);
		} catch {
			return this.rejected("catalog.invalidJson", validationError$1("catalog.invalidJson"));
		}
		const envelope = SignedCatalogEnvelopeSchema.safeParse(parsedJson);
		if (!envelope.success) return this.rejected("catalog.invalidEnvelope", validationError$1("catalog.invalidEnvelope"));
		const verified = verifyCatalogEnvelope(envelope.data, this.options.publicKeys, this.options.clock.now());
		if (!verified.ok) return this.rejected(verified.messageKey, signatureError(verified.messageKey));
		if (compareSemverVersions(this.options.appVersion, envelope.data.payload.minAppVersion) < 0) return this.rejected("catalog.appVersionUnsupported", appVersionError(this.options.appVersion, envelope.data.payload.minAppVersion));
		if (!validateCatalogPayload(envelope.data.payload, {
			clock: this.options.clock,
			requireSupportedOperations: true
		}).valid) return this.rejected("catalog.invalidPayload", validationError$1("catalog.invalidPayload"));
		const remoteVersion = envelope.data.payload.catalogVersion;
		if (this.options.enforceAntiRollback && compareSemverVersions(remoteVersion, this.highestTrustedVersion) < 0) return this.refreshResult("rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, "catalog.rollbackRejected", rollbackError(this.highestTrustedVersion, remoteVersion));
		const fetchedAt = this.options.clock.now().toISOString();
		this.active = this.fromEnvelope(envelope.data, "remote", fetchedAt, response.etag);
		this.highestTrustedVersion = maxVersion(this.highestTrustedVersion, remoteVersion);
		let cacheError;
		try {
			await this.cache.write({
				fetchedAt,
				etag: response.etag,
				envelope: envelope.data
			});
			await this.persistTrust(envelope.data);
		} catch {
			cacheError = createAppError({
				code: "IO",
				messageKey: "catalog.cacheWriteFailed",
				retryable: true
			});
			this.options.logger?.warn("catalog.cache_write_failed");
		}
		try {
			this.updateListener?.(this.active.payload);
		} catch {
			this.options.logger?.warn("catalog.update_listener_failed");
		}
		this.options.logger?.info("catalog.updated", {
			version: remoteVersion,
			keyId: envelope.data.keyId
		});
		return this.refreshResult("updated", "remote", remoteVersion, envelope.data.keyId, "catalog.updated", cacheError);
	}
	async touchCache() {
		const envelope = this.active.envelope;
		if (!envelope) return;
		const fetchedAt = this.options.clock.now().toISOString();
		this.active = {
			...this.active,
			source: "cache",
			fetchedAt,
			cacheExpiresAt: cacheExpiry(fetchedAt, this.options.maxAgeHours)
		};
		try {
			await this.cache.write({
				fetchedAt,
				etag: this.active.etag,
				envelope
			});
		} catch {
			this.options.logger?.warn("catalog.cache_touch_failed");
		}
	}
	fromEnvelope(envelope, source, fetchedAt, etag) {
		return {
			payload: envelope.payload,
			envelope,
			source,
			signatureVerified: true,
			keyId: envelope.keyId,
			fetchedAt,
			cacheExpiresAt: cacheExpiry(fetchedAt, this.options.maxAgeHours),
			etag
		};
	}
	bundledActive(payload) {
		return {
			payload,
			envelope: null,
			source: "bundled",
			signatureVerified: false,
			keyId: null,
			fetchedAt: this.options.clock.now().toISOString(),
			cacheExpiresAt: null,
			etag: null
		};
	}
	async persistTrust(envelope) {
		await this.cache.writeTrust({
			highestTrustedVersion: this.highestTrustedVersion,
			keyId: envelope.keyId,
			updatedAt: this.options.clock.now().toISOString()
		});
	}
	isConfigured() {
		if (this.options.publicKeys.length === 0) return false;
		try {
			const url = new URL(this.options.url);
			return url.protocol === "https:" && !url.username && !url.password &&
				!url.href.includes("SEU_USUARIO_GITHUB");
		} catch {
			return false;
		}
	}
	view() {
		return CatalogViewSchema.parse({
			source: this.active.source,
			payload: this.active.payload,
			signatureVerified: this.active.signatureVerified,
			signatureKeyId: this.active.keyId,
			fetchedAt: this.active.fetchedAt,
			cacheExpiresAt: this.active.cacheExpiresAt
		});
	}
	rejected(messageKey, error) {
		return this.refreshResult("rejected", this.active.source, this.active.payload.catalogVersion, this.active.keyId, messageKey, AppErrorSchema.parse(error));
	}
	refreshResult(status, source, catalogVersion, signatureKeyId, messageKey, error) {
		return CatalogRefreshResultSchema.parse({
			status,
			source,
			catalogVersion,
			signatureKeyId,
			messageKey,
			...error ? { error: AppErrorSchema.parse(error) } : {}
		});
	}
};
