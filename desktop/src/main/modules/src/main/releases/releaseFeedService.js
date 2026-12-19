// src/main/releases/releaseFeedService.ts
function httpsUrl(value) {
	if (!value) return null;
	try {
		const url = new URL(value);
		if (url.protocol !== "https:") return null;
		if (url.username || url.password || url.port !== "") return null;
		return url;
	} catch {
		return null;
	}
}
function sanitizeDownloads(downloads, site) {
	if (!downloads) return null;
	const sanitize = (entry) => {
		const url = httpsUrl(entry.url);
		if (!url || url.origin !== site.origin) return null;
		return {
			...entry,
			url: url.toString()
		};
	};
	const installer = downloads.installer ? sanitize(downloads.installer) : null;
	const portable = downloads.portable ? sanitize(downloads.portable) : null;
	return installer || portable ? {
		installer,
		portable
	} : null;
}
var DefaultReleaseFeedService = class {
	currentVersion;
	site;
	feed;
	pageUrl;
	fetchImpl;
	clock;
	logger;
	timeoutMs;
	status;
	constructor(options) {
		this.currentVersion = SemverSchema.parse(options.currentVersion);
		this.site = httpsUrl(options.siteUrl);
		this.feed = httpsUrl(options.feedUrl);
		this.fetchImpl = options.fetchImpl ?? fetch;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
		this.timeoutMs = options.timeoutMs ?? 1e4;
		this.pageUrl = this.site && this.feed && this.site.origin === this.feed.origin ? new URL("/#download", this.site).toString() : null;
		this.status = this.initialStatus();
	}
	getStatus() {
		return ReleaseFeedStatusSchema.parse(this.status);
	}
	getPageUrl() {
		return this.pageUrl;
	}
	async check() {
		if (!this.feed || !this.site || !this.pageUrl) return this.getStatus();
		if (this.status.phase === "checking") return this.getStatus();
		this.patch({
			phase: "checking",
			messageKey: "release.checking",
			checkedAt: null
		});
		this.logger?.info("release.check_started");
		try {
			const response = await this.fetchImpl(this.feed.toString(), {
				method: "GET",
				redirect: "error",
				cache: "no-store",
				headers: { accept: "application/json" },
				signal: AbortSignal.timeout(this.timeoutMs)
			});
			if (!response.ok) throw new Error("release feed HTTP error");
			const declared = Number(response.headers.get("content-length") ?? "0");
			if (Number.isFinite(declared) && declared > 131072) throw new Error("release feed too large");
			const body = await response.text();
			if (body.length > 131072) throw new Error("release feed too large");
			const parsed = ReleaseManifestSchema.safeParse(JSON.parse(body));
			if (!parsed.success) throw new Error("release feed schema invalid");
			const manifest = parsed.data;
			const latestVersion = SemverSchema.parse(manifest.version);
			const available = compareSemverVersions(latestVersion, this.currentVersion) > 0;
			const checkedAt = this.clock.now().toISOString();
			this.patch({
				phase: available ? "available" : "up-to-date",
				latestVersion,
				publishedAt: new Date(manifest.publishedAt).toISOString(),
				title: manifest.title,
				notes: [...manifest.notes],
				downloads: sanitizeDownloads(manifest.downloads, this.site),
				messageKey: available ? "release.available" : "release.upToDate",
				checkedAt
			});
			this.logger?.info("release.check_completed", {
				available,
				version: latestVersion
			});
			return this.getStatus();
		} catch {
			this.logger?.warn("release.check_failed");
			this.patch({
				phase: "error",
				latestVersion: null,
				publishedAt: null,
				title: null,
				notes: [],
				downloads: null,
				messageKey: "release.checkFailed",
				checkedAt: this.clock.now().toISOString()
			});
			return this.getStatus();
		}
	}
	initialStatus() {
		const enabled = Boolean(this.feed && this.site && this.pageUrl);
		return ReleaseFeedStatusSchema.parse({
			phase: enabled ? "idle" : "disabled",
			currentVersion: this.currentVersion,
			latestVersion: null,
			publishedAt: null,
			title: null,
			notes: [],
			downloads: null,
			messageKey: enabled ? "release.idle" : "release.disabled",
			checkedAt: null
		});
	}
	patch(patch) {
		this.status = ReleaseFeedStatusSchema.parse({
			...this.status,
			...patch
		});
	}
};
