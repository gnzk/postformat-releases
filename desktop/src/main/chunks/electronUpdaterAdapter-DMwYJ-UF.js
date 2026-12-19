let electron_updater = require("electron-updater");
// src/main/updates/electronUpdaterAdapter.ts
/**
* Adaptador fino do electron-updater. Nenhum canal, URL ou token vem do
* renderer: owner/repo vêm do brand.config.ts e o feed é fixo no GitHub
* Releases. O electron-updater verifica a assinatura do instalador usando o
* publisherName do app-update.yml antes de permitir a instalação.
*/
var ElectronUpdaterAdapter = class {
	progressListeners = /* @__PURE__ */ new Set();
	downloadedListeners = /* @__PURE__ */ new Set();
	constructor(options) {
		electron_updater.autoUpdater.autoDownload = false;
		electron_updater.autoUpdater.autoInstallOnAppQuit = false;
		electron_updater.autoUpdater.autoRunAppAfterInstall = true;
		electron_updater.autoUpdater.allowPrerelease = false;
		electron_updater.autoUpdater.allowDowngrade = false;
		electron_updater.autoUpdater.fullChangelog = false;
		electron_updater.autoUpdater.disableWebInstaller = true;
		electron_updater.autoUpdater.logger = {
			info: () => options.logger.info("update.updater_info"),
			warn: () => options.logger.warn("update.updater_warning"),
			error: () => options.logger.warn("update.updater_error"),
			debug: () => void 0
		};
		electron_updater.autoUpdater.setFeedURL({
			provider: "github",
			owner: options.owner,
			repo: options.repo,
			releaseType: "release"
		});
		electron_updater.autoUpdater.on("download-progress", (progress) => {
			for (const listener of this.progressListeners) listener(progress.percent);
		});
		electron_updater.autoUpdater.on("update-downloaded", () => {
			for (const listener of this.downloadedListeners) listener();
		});
		electron_updater.autoUpdater.on("error", (error) => {
			const candidate = error;
			const code = typeof candidate.code === "string" ? candidate.code : "unknown";
			options.logger.warn("update.adapter_error", { code });
		});
	}
	async check() {
		const result = await electron_updater.autoUpdater.checkForUpdates();
		if (!result?.isUpdateAvailable) return null;
		return {
			version: result.updateInfo.version,
			releaseDate: result.updateInfo.releaseDate ?? null
		};
	}
	async download() {
		await electron_updater.autoUpdater.downloadUpdate();
	}
	install() {
		electron_updater.autoUpdater.quitAndInstall(false, true);
	}
	onProgress(listener) {
		this.progressListeners.add(listener);
		return () => this.progressListeners.delete(listener);
	}
	onDownloaded(listener) {
		this.downloadedListeners.add(listener);
		return () => this.downloadedListeners.delete(listener);
	}
};
exports.ElectronUpdaterAdapter = ElectronUpdaterAdapter;
