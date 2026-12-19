// src/main/updates/updateService.ts
function errorStatus(base, messageKey, now) {
	return UpdateStatusSchema.parse({
		...base,
		phase: "error",
		configured: true,
		canCheck: true,
		canDownload: false,
		canInstall: false,
		availableVersion: null,
		releaseDate: null,
		progressPercent: null,
		messageKey,
		checkedAt: now
	});
}
var DefaultUpdateService = class {
	options;
	clock;
	adapter;
	unsubProgress;
	unsubDownloaded;
	status;
	downloadInFlight = false;
	automaticTimer = null;
	automaticStart = null;
	disposed = false;
	constructor(options) {
		this.options = options;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.adapter = options.availability.ready ? options.adapter : null;
		this.status = this.initialStatus();
		this.unsubProgress = this.adapter?.onProgress((percent) => {
			if (this.status.phase !== "downloading" || !Number.isFinite(percent)) return;
			this.patch({ progressPercent: Math.min(100, Math.max(0, Math.round(percent))) });
		}) ?? null;
		this.unsubDownloaded = this.adapter?.onDownloaded(() => {
			if (this.status.phase === "downloading") this.markDownloaded();
		}) ?? null;
	}
	dispose() {
		this.disposed = true;
		clearTimeout(this.automaticStart);
		clearInterval(this.automaticTimer);
		this.unsubProgress?.();
		this.unsubDownloaded?.();
	}
	startAutomaticChecks() {
		if (!this.adapter || this.disposed || this.automaticStart || this.automaticTimer) return;
		const run = async () => {
			if (this.disposed || !this.status.canCheck) return;
			try {
				const status = await this.check();
				if (!this.disposed && status.canDownload) await this.download();
			} catch {
				this.options.logger?.warn("update.automatic_check_failed");
			}
		};
		this.automaticStart = setTimeout(() => {
			this.automaticStart = null;
			void run();
		}, 15000);
		this.automaticTimer = setInterval(() => void run(), 6 * 60 * 60 * 1000);
		this.automaticStart.unref?.();
		this.automaticTimer.unref?.();
	}
	getStatus() {
		return UpdateStatusSchema.parse(this.status);
	}
	async check() {
		if (!this.status.canCheck || !this.adapter) return this.getStatus();
		if (this.status.phase === "checking" || this.status.phase === "downloading" || this.status.phase === "installing") return this.getStatus();
		this.patch({
			phase: "checking",
			canCheck: false,
			canDownload: false,
			canInstall: false,
			availableVersion: null,
			releaseDate: null,
			progressPercent: null,
			messageKey: "update.checking",
			checkedAt: null
		});
		this.options.logger?.info("update.check_started");
		try {
			const info = await this.adapter.check();
			const checkedAt = this.clock.now().toISOString();
			if (!info) {
				this.patch({
					phase: "up-to-date",
					canCheck: true,
					canDownload: false,
					canInstall: false,
					availableVersion: null,
					releaseDate: null,
					progressPercent: null,
					messageKey: "update.upToDate",
					checkedAt
				});
				this.options.logger?.info("update.check_up_to_date");
				return this.getStatus();
			}
			const version = SemverSchema.safeParse(info.version);
			if (!version.success) throw new Error("invalid update version");
			const releaseDate = this.normalizeReleaseDate(info.releaseDate);
			this.patch({
				phase: "available",
				canCheck: false,
				canDownload: true,
				canInstall: false,
				availableVersion: version.data,
				releaseDate,
				progressPercent: null,
				messageKey: "update.available",
				checkedAt
			});
			this.options.logger?.info("update.available", { version: version.data });
			return this.getStatus();
		} catch {
			this.options.logger?.warn("update.check_failed");
			this.patch(errorStatus(this.status, "update.checkFailed", this.clock.now().toISOString()));
			return this.getStatus();
		}
	}
	async download() {
		if (!this.status.canDownload || !this.adapter || this.downloadInFlight) return this.getStatus();
		this.downloadInFlight = true;
		this.patch({
			phase: "downloading",
			canCheck: false,
			canDownload: false,
			canInstall: false,
			progressPercent: 0,
			messageKey: "update.downloading"
		});
		this.options.logger?.info("update.download_started");
		this.adapter.download().then(() => {
			this.downloadInFlight = false;
			if (this.status.phase === "downloading") this.markDownloaded();
		}).catch(() => {
			this.downloadInFlight = false;
			this.options.logger?.warn("update.download_failed");
			this.patch(errorStatus(this.status, "update.downloadFailed", this.clock.now().toISOString()));
		});
		return this.getStatus();
	}
	async install() {
		if (!this.status.canInstall || !this.adapter) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "update.notReady",
			retryable: false
		}));
		this.patch({
			phase: "installing",
			canCheck: false,
			canDownload: false,
			canInstall: false,
			messageKey: "update.installing"
		});
		this.options.logger?.info("update.install_started");
		this.adapter.install();
	}
	initialStatus() {
		const base = {
			currentVersion: this.options.currentVersion,
			configured: this.options.availability.ready && this.adapter !== null,
			canCheck: false,
			canDownload: false,
			canInstall: false,
			availableVersion: null,
			releaseDate: null,
			progressPercent: null,
			checkedAt: null
		};
		if (!this.options.availability.ready) return UpdateStatusSchema.parse({
			...base,
			configured: false,
			phase: this.options.availability.phase,
			messageKey: this.options.availability.messageKey
		});
		if (!this.adapter) return UpdateStatusSchema.parse({
			...base,
			configured: false,
			phase: "not-configured",
			messageKey: "update.notConfigured"
		});
		return UpdateStatusSchema.parse({
			...base,
			configured: true,
			phase: "idle",
			canCheck: true,
			messageKey: "update.idle"
		});
	}
	markDownloaded() {
		this.patch({
			phase: "downloaded",
			canCheck: false,
			canDownload: false,
			canInstall: true,
			progressPercent: 100,
			messageKey: "update.downloaded",
			checkedAt: this.clock.now().toISOString()
		});
	}
	normalizeReleaseDate(value) {
		if (!value) return null;
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? null : date.toISOString();
	}
	patch(patch) {
		this.status = UpdateStatusSchema.parse({
			...this.status,
			...patch
		});
	}
};
