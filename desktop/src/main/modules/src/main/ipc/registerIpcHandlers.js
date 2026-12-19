// src/main/ipc/registerIpcHandlers.ts
function validationError(channel) {
	return new AppErrorException(createAppError({
		code: "VALIDATION",
		messageKey: "errors.ipc.invalidRequest",
		params: { channel },
		retryable: false
	}));
}
function registerValidatedHandler(channel, dependencies, handler) {
	electron.ipcMain.handle(channel, async (event, rawRequest) => {
		try {
			assertTrustedIpcSender(event, dependencies.trustedRenderer);
		} catch (cause) {
			const error = toAppError(cause, "errors.ipc.untrustedSender");
			dependencies.logger.warn("ipc.untrusted_sender", {
				channel,
				errorCode: error.code
			});
			return {
				ok: false,
				error
			};
		}
		const parsed = ipcRequestSchemas[channel].safeParse(rawRequest);
		if (!parsed.success) {
			const error = validationError(channel).appError;
			dependencies.logger.warn("ipc.invalid_request", {
				channel,
				errorCode: error.code
			});
			return {
				ok: false,
				error
			};
		}
		try {
			return {
				ok: true,
				value: await handler(parsed.data, event)
			};
		} catch (cause) {
			const error = toAppError(cause, "errors.ipc.handlerFailed");
			dependencies.logger.warn("ipc.handler_failed", {
				channel,
				errorCode: error.code
			});
			return {
				ok: false,
				error
			};
		}
	});
}
function buildAppInfo(settings) {
	return {
		name: brand.name,
		version: electron.app.getVersion(),
		isPackaged: electron.app.isPackaged,
		locale: settings.getLocale(),
		electronVersion: process.versions.electron ?? "unknown",
		chromeVersion: process.versions.chrome ?? "unknown",
		nodeVersion: process.versions.node
	};
}
function registerIpcHandlers(dependencies) {
	registerValidatedHandler(IPC_CHANNELS.appGetInfo, dependencies, async () => buildAppInfo(dependencies.settings));
	registerValidatedHandler(IPC_CHANNELS.appSetLocale, dependencies, async (request) => {
		dependencies.settings.setLocale(request.locale);
		dependencies.logger.info("app.locale_changed");
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.appOpenExternal, dependencies, async (request) => {
		if (!isAllowedExternalUrl(request.url)) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.externalLink.notAllowed",
			retryable: false
		}));
		await electron.shell.openExternal(request.url);
		dependencies.logger.info("app.external_link_opened");
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.appShowMain, dependencies, async () => {
		dependencies.showMainWindow();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.logsExport, dependencies, async () => {
		const mainWindow = dependencies.trustedRenderer.getMainWindow();
		if (!mainWindow) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.ipc.noWindow",
			retryable: true
		}));
		const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const result = await electron.dialog.showSaveDialog(mainWindow, {
			title: "Exportar logs do PostFormat",
			defaultPath: node_path.default.join(electron.app.getPath("documents"), `PostFormat-logs-${date}.txt`),
			filters: [{
				name: "Logs de texto",
				extensions: ["txt", "log"]
			}],
			properties: ["createDirectory", "showOverwriteConfirmation"]
		});
		if (result.canceled || !result.filePath) return { filePath: null };
		await dependencies.logger.exportTo(result.filePath);
		dependencies.logger.info("logs.exported");
		return { filePath: result.filePath };
	});
	registerValidatedHandler(IPC_CHANNELS.helperGetStatus, dependencies, async () => dependencies.helper.getStatus());
	registerValidatedHandler(IPC_CHANNELS.tweaksList, dependencies, async () => dependencies.tweaks.list());
	registerValidatedHandler(IPC_CHANNELS.tweaksCheck, dependencies, async (request) => dependencies.tweaks.check(request.tweakId));
	registerValidatedHandler(IPC_CHANNELS.tweaksCheckAll, dependencies, async () => dependencies.tweaks.checkAll());
	registerValidatedHandler(IPC_CHANNELS.tweaksPreview, dependencies, async (request) => dependencies.tweaks.preview(request.tweakIds, request.options));
	registerValidatedHandler(IPC_CHANNELS.tweaksApply, dependencies, async (request) => dependencies.tweaks.apply(request.tweakIds, request.options));
	registerValidatedHandler(IPC_CHANNELS.tweaksRevert, dependencies, async (request) => dependencies.tweaks.revert(request.tweakIds, { dryRun: request.dryRun }));
	registerValidatedHandler(IPC_CHANNELS.tweaksDetectDrift, dependencies, async () => dependencies.tweaks.detectDrift());
	registerValidatedHandler(IPC_CHANNELS.tweaksHistory, dependencies, async (request) => dependencies.tweaks.getHistory(request.limit));
	registerValidatedHandler(IPC_CHANNELS.tweaksExportRecovery, dependencies, async () => dependencies.tweaks.exportRecovery());
	registerValidatedHandler(IPC_CHANNELS.tweaksUndoBatch, dependencies, async (request) => dependencies.tweaks.undoBatch(request.batchId));
	registerValidatedHandler(IPC_CHANNELS.tweaksUndoAll, dependencies, async () => dependencies.tweaks.undoAll());
	registerValidatedHandler(IPC_CHANNELS.hardwareDetect, dependencies, async (request) => dependencies.hardware.detect(request.force));
	registerValidatedHandler(IPC_CHANNELS.hardwareGetCached, dependencies, async () => dependencies.hardware.getCached());
	registerValidatedHandler(IPC_CHANNELS.recommendationGetScore, dependencies, async () => dependencies.recommendation.getScore());
	registerValidatedHandler(IPC_CHANNELS.recommendationGetPlan, dependencies, async (request) => dependencies.recommendation.getPlan(request.profileId));
	registerValidatedHandler(IPC_CHANNELS.recommendationGetProfiles, dependencies, async () => dependencies.recommendation.getProfiles());
	registerValidatedHandler(IPC_CHANNELS.recommendationApplySmart, dependencies, async (request) => dependencies.recommendation.applySmartPlan(request));
	registerValidatedHandler(IPC_CHANNELS.networkRunLatencyTest, dependencies, async (request) => dependencies.latency.runLatencyTest(request));
	registerValidatedHandler(IPC_CHANNELS.networkGetLatencyHistory, dependencies, async (request) => dependencies.latency.getHistory(request.limit));
	registerValidatedHandler(IPC_CHANNELS.networkCompareLatency, dependencies, async () => dependencies.latency.compareLatest());
	registerValidatedHandler(IPC_CHANNELS.networkFlushDns, dependencies, async () => dependencies.latency.flushDns());
	registerValidatedHandler(IPC_CHANNELS.catalogGetView, dependencies, async () => dependencies.catalog.getView());
	registerValidatedHandler(IPC_CHANNELS.catalogRefresh, dependencies, async () => dependencies.catalog.refresh());
	registerValidatedHandler(IPC_CHANNELS.catalogGetChangelog, dependencies, async () => dependencies.catalog.getChangelog());
	registerValidatedHandler(IPC_CHANNELS.catalogGetThemes, dependencies, async () => dependencies.catalog.getThemes());
	registerValidatedHandler(IPC_CHANNELS.catalogGetKillSwitches, dependencies, async () => dependencies.catalog.getKillSwitchNotices());
	registerValidatedHandler(IPC_CHANNELS.trayGetSettings, dependencies, async () => dependencies.tray.getSettings());
	registerValidatedHandler(IPC_CHANNELS.trayUpdateSettings, dependencies, async (request) => dependencies.tray.updateSettings(request));
	registerValidatedHandler(IPC_CHANNELS.overlayGetSettings, dependencies, async () => dependencies.overlay.getSettings());
	registerValidatedHandler(IPC_CHANNELS.overlayUpdateSettings, dependencies, async (request) => dependencies.overlay.updateSettings(request));
	registerValidatedHandler(IPC_CHANNELS.overlayGetMetrics, dependencies, async () => dependencies.overlayMetrics.collect());
	registerValidatedHandler(IPC_CHANNELS.dialogsPickDirectory, dependencies, async (request) => dependencies.dialogs.pickDirectory(request));
	registerValidatedHandler(IPC_CHANNELS.dialogsPickFiles, dependencies, async (request) => dependencies.dialogs.pickFiles({
		...request.title ? { title: request.title } : {},
		...request.filters ? {
			filters: request.filters,
			allowMultiple: true
		} : { allowMultiple: true }
	}));
	registerValidatedHandler(IPC_CHANNELS.wingetGetStatus, dependencies, async () => dependencies.winget.getStatus());
	registerValidatedHandler(IPC_CHANNELS.wingetEnsureAppInstaller, dependencies, async () => dependencies.winget.ensureAppInstaller());
	registerValidatedHandler(IPC_CHANNELS.wingetGetCatalog, dependencies, async () => {
		const catalog = await dependencies.winget.getCatalog();
		return {
			packages: [...catalog.packages],
			collections: [...catalog.collections]
		};
	});
	registerValidatedHandler(IPC_CHANNELS.wingetGetInstalled, dependencies, async () => dependencies.winget.getInstalled());
	registerValidatedHandler(IPC_CHANNELS.wingetGetUpgrades, dependencies, async () => dependencies.winget.getUpgrades());
	registerValidatedHandler(IPC_CHANNELS.wingetStartInstall, dependencies, async (request) => dependencies.winget.startInstall(request.packageIds));
	registerValidatedHandler(IPC_CHANNELS.wingetStartUpgrade, dependencies, async (request) => dependencies.winget.startUpgrade(request.packageIds));
	registerValidatedHandler(IPC_CHANNELS.wingetGetJob, dependencies, async (request) => dependencies.winget.getJob(request.jobId));
	registerValidatedHandler(IPC_CHANNELS.wingetCancel, dependencies, async (request) => {
		await dependencies.winget.cancel(request.jobId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.peripheralsList, dependencies, async () => dependencies.peripherals.listCatalog());
	registerValidatedHandler(IPC_CHANNELS.peripheralsSuggest, dependencies, async () => dependencies.peripherals.suggestForHardware());
	registerValidatedHandler(IPC_CHANNELS.peripheralsInstall, dependencies, async (request) => dependencies.peripherals.install(request.peripheralId));
	registerValidatedHandler(IPC_CHANNELS.peripheralsOpenPage, dependencies, async (request) => {
		await dependencies.peripherals.openOfficialPage(request.peripheralId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.peripheralsAddCustom, dependencies, async (request) => dependencies.peripherals.addCustom(request));
	registerValidatedHandler(IPC_CHANNELS.peripheralsRemoveCustom, dependencies, async (request) => {
		await dependencies.peripherals.removeCustom(request.id);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.backupGetPresets, dependencies, async () => dependencies.backup.getPresets());
	registerValidatedHandler(IPC_CHANNELS.backupPreview, dependencies, async (request) => dependencies.backup.preview(request));
	registerValidatedHandler(IPC_CHANNELS.backupStart, dependencies, async (request) => dependencies.backup.start(request));
	registerValidatedHandler(IPC_CHANNELS.backupGetJob, dependencies, async (request) => dependencies.backup.getJob(request.jobId));
	registerValidatedHandler(IPC_CHANNELS.backupCancel, dependencies, async (request) => {
		await dependencies.backup.cancel(request.jobId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.backupGetHistory, dependencies, async () => dependencies.backup.getHistory());
	registerValidatedHandler(IPC_CHANNELS.backupVerify, dependencies, async (request) => dependencies.backup.verify(request.backupId, request.mode));
	registerValidatedHandler(IPC_CHANNELS.backupGetManifest, dependencies, async (request) => dependencies.backup.getManifest(request.backupId));
	registerValidatedHandler(IPC_CHANNELS.backupRestore, dependencies, async (request) => dependencies.backup.restore(request));
	registerValidatedHandler(IPC_CHANNELS.gamesScan, dependencies, async () => dependencies.games.scan());
	registerValidatedHandler(IPC_CHANNELS.gamesGetLibrary, dependencies, async () => dependencies.games.getLibrary());
	registerValidatedHandler(IPC_CHANNELS.gamesAddManual, dependencies, async (request) => dependencies.games.addManual(request));
	registerValidatedHandler(IPC_CHANNELS.gamesRemove, dependencies, async (request) => {
		await dependencies.games.removeGame(request.gameId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.savesGetManifest, dependencies, async (request) => dependencies.saves.getManifest(request.forceRefresh));
	registerValidatedHandler(IPC_CHANNELS.savesDetect, dependencies, async (request) => dependencies.saves.detectForGames(request.gameIds));
	registerValidatedHandler(IPC_CHANNELS.savesGetLast, dependencies, async () => dependencies.saves.getLastDetected());
	registerValidatedHandler(IPC_CHANNELS.vaultGetState, dependencies, async () => dependencies.vault.getState());
	registerValidatedHandler(IPC_CHANNELS.vaultCreate, dependencies, async (request) => dependencies.vault.create(request));
	registerValidatedHandler(IPC_CHANNELS.vaultUnlock, dependencies, async (request) => dependencies.vault.unlock(request));
	registerValidatedHandler(IPC_CHANNELS.vaultLock, dependencies, async () => {
		await dependencies.vault.lock();
		return dependencies.vault.getState();
	});
	registerValidatedHandler(IPC_CHANNELS.vaultList, dependencies, async () => dependencies.vault.listEntries());
	registerValidatedHandler(IPC_CHANNELS.vaultGetEntry, dependencies, async (request) => dependencies.vault.getEntry(request.entryId));
	registerValidatedHandler(IPC_CHANNELS.vaultSaveEntry, dependencies, async (request) => dependencies.vault.saveEntry(request));
	registerValidatedHandler(IPC_CHANNELS.vaultDeleteEntry, dependencies, async (request) => {
		await dependencies.vault.deleteEntry(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.vaultChangeSecret, dependencies, async (request) => {
		await dependencies.vault.changeSecret(request);
		return dependencies.vault.getState();
	});
	registerValidatedHandler(IPC_CHANNELS.vaultUpdateSettings, dependencies, async (request) => dependencies.vault.updateSettings(request));
	registerValidatedHandler(IPC_CHANNELS.checklistGet, dependencies, async () => dependencies.checklist.get());
	registerValidatedHandler(IPC_CHANNELS.checklistUpdate, dependencies, async (request) => dependencies.checklist.update(request.checklist));
	registerValidatedHandler(IPC_CHANNELS.restoreStart, dependencies, async (request) => dependencies.restore.start(request.profileId));
	registerValidatedHandler(IPC_CHANNELS.restoreGetState, dependencies, async () => dependencies.restore.getState());
	registerValidatedHandler(IPC_CHANNELS.restoreRunStep, dependencies, async (request) => dependencies.restore.runStep(request));
	registerValidatedHandler(IPC_CHANNELS.restoreSkipStep, dependencies, async (request) => dependencies.restore.skipStep(request.step));
	registerValidatedHandler(IPC_CHANNELS.restoreSetAutomatic, dependencies, async (request) => dependencies.restore.setAutomaticMode(request.enabled));
	registerValidatedHandler(IPC_CHANNELS.restoreGuide, dependencies, async () => dependencies.restore.getInstallMediaGuide());
	registerValidatedHandler(IPC_CHANNELS.restoreGenerateUnattend, dependencies, async (request) => dependencies.restore.generateUnattend(request));
	registerValidatedHandler(IPC_CHANNELS.restoreGenerateReport, dependencies, async () => dependencies.restore.generateReport());
	registerValidatedHandler(IPC_CHANNELS.restoreReset, dependencies, async () => {
		await dependencies.restore.reset();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.healthGetOverview, dependencies, async () => dependencies.health.getOverview());
	registerValidatedHandler(IPC_CHANNELS.healthGetDiskHealth, dependencies, async () => dependencies.health.getDiskHealth());
	registerValidatedHandler(IPC_CHANNELS.healthGetTemperatures, dependencies, async () => dependencies.health.getTemperatures());
	registerValidatedHandler(IPC_CHANNELS.healthGetBattery, dependencies, async () => dependencies.health.getBatteryHealth());
	registerValidatedHandler(IPC_CHANNELS.healthGetBootHistory, dependencies, async () => dependencies.health.getBootHistory());
	registerValidatedHandler(IPC_CHANNELS.healthGetBluescreens, dependencies, async () => dependencies.health.getBluescreens());
	registerValidatedHandler(IPC_CHANNELS.healthGenerateReport, dependencies, async (request) => dependencies.health.generateReport(request));
	registerValidatedHandler(IPC_CHANNELS.processesList, dependencies, async () => dependencies.processes.list());
	registerValidatedHandler(IPC_CHANNELS.processesTerminate, dependencies, async (request) => {
		await dependencies.processes.terminate(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.processesKnowledge, dependencies, async () => dependencies.processes.getKnowledgeBase());
	registerValidatedHandler(IPC_CHANNELS.storageAnalyze, dependencies, async () => dependencies.storage.analyze());
	registerValidatedHandler(IPC_CHANNELS.storagePreviewCleanup, dependencies, async () => dependencies.storage.previewCleanup());
	registerValidatedHandler(IPC_CHANNELS.storageRunCleanup, dependencies, async (request) => dependencies.storage.runCleanup(request));
	registerValidatedHandler(IPC_CHANNELS.storageFindDuplicates, dependencies, async (request) => dependencies.storage.findDuplicates(request.rootPath));
	registerValidatedHandler(IPC_CHANNELS.storageRecycleDuplicates, dependencies, async (request) => {
		await dependencies.storage.recycleDuplicates(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.uninstallerListInstalled, dependencies, async () => dependencies.uninstaller.listInstalled());
	registerValidatedHandler(IPC_CHANNELS.uninstallerUninstall, dependencies, async (request) => dependencies.uninstaller.uninstall(request));
	registerValidatedHandler(IPC_CHANNELS.uninstallerScanLeftovers, dependencies, async (request) => dependencies.uninstaller.scanLeftovers(request.appId));
	registerValidatedHandler(IPC_CHANNELS.uninstallerRemoveLeftovers, dependencies, async (request) => {
		await dependencies.uninstaller.removeLeftovers(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.maintenanceGetSchedule, dependencies, async () => dependencies.maintenance.getSchedule());
	registerValidatedHandler(IPC_CHANNELS.maintenanceUpdateSchedule, dependencies, async (request) => dependencies.maintenance.updateSchedule(request));
	registerValidatedHandler(IPC_CHANNELS.maintenanceRunNow, dependencies, async () => dependencies.maintenance.runNow());
	registerValidatedHandler(IPC_CHANNELS.maintenanceGetLastRun, dependencies, async () => dependencies.maintenance.getLastRun());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetSettings, dependencies, async () => dependencies.gameBooster.getSettings());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterUpdateSettings, dependencies, async (request) => dependencies.gameBooster.saveSettings(request));
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetProfiles, dependencies, async () => dependencies.gameBooster.getGameProfiles());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterSaveProfile, dependencies, async (request) => dependencies.gameBooster.saveGameProfile(request.draft, request.profileId));
	registerValidatedHandler(IPC_CHANNELS.gameBoosterDeleteProfile, dependencies, async (request) => {
		await dependencies.gameBooster.deleteGameProfile(request.profileId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetActiveSession, dependencies, async () => dependencies.gameBooster.getActiveSession());
	registerValidatedHandler(IPC_CHANNELS.gameBoosterGetOverlayMetrics, dependencies, async () => dependencies.gameBooster.getLatestOverlayMetrics());
	registerValidatedHandler(IPC_CHANNELS.automationListRules, dependencies, async () => dependencies.automation.listRules());
	registerValidatedHandler(IPC_CHANNELS.automationSaveRule, dependencies, async (request) => dependencies.automation.saveRule(request.draft, request.ruleId));
	registerValidatedHandler(IPC_CHANNELS.automationDeleteRule, dependencies, async (request) => {
		await dependencies.automation.deleteRule(request.ruleId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.automationSetRuleEnabled, dependencies, async (request) => dependencies.automation.setRuleEnabled(request.ruleId, request.enabled));
	registerValidatedHandler(IPC_CHANNELS.automationGetContext, dependencies, async () => dependencies.automation.getContext());
	registerValidatedHandler(IPC_CHANNELS.automationEvaluate, dependencies, async () => dependencies.automation.evaluateAll());
	registerValidatedHandler(IPC_CHANNELS.automationApplyRule, dependencies, async (request) => dependencies.automation.applyRule(request.ruleId));
	registerValidatedHandler(IPC_CHANNELS.mascotGetState, dependencies, async () => dependencies.mascot.getProfileState());
	registerValidatedHandler(IPC_CHANNELS.mascotGetAccessories, dependencies, async () => dependencies.mascot.getAccessories());
	registerValidatedHandler(IPC_CHANNELS.mascotUpdateCustomization, dependencies, async (request) => dependencies.mascot.updateCustomization(request));
	registerValidatedHandler(IPC_CHANNELS.mascotReact, dependencies, async (request) => dependencies.mascot.reactTo(request.event));
	registerValidatedHandler(IPC_CHANNELS.mascotGetTip, dependencies, async () => dependencies.mascot.getContextualTip());
	registerValidatedHandler(IPC_CHANNELS.mascotMarkTipSeen, dependencies, async (request) => {
		await dependencies.mascot.markTipSeen(request.tipId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.achievementsList, dependencies, async () => dependencies.achievements.list());
	registerValidatedHandler(IPC_CHANNELS.achievementsMarkSeen, dependencies, async (request) => {
		await dependencies.achievements.markSeen(request.achievementId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.achievementsRecordEvent, dependencies, async (request) => dependencies.achievements.recordEvent(request.event));
	registerValidatedHandler(IPC_CHANNELS.profileListProfiles, dependencies, async () => dependencies.profile.listProfiles());
	registerValidatedHandler(IPC_CHANNELS.profileGetActive, dependencies, async () => dependencies.profile.getActiveProfile());
	registerValidatedHandler(IPC_CHANNELS.profileCreate, dependencies, async (request) => dependencies.profile.createProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileSwitch, dependencies, async (request) => dependencies.profile.switchProfile(request.profileId));
	registerValidatedHandler(IPC_CHANNELS.profileUpdate, dependencies, async (request) => dependencies.profile.updateProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileCompleteOnboarding, dependencies, async () => dependencies.profile.completeOnboarding());
	registerValidatedHandler(IPC_CHANNELS.profileDelete, dependencies, async (request) => {
		await dependencies.profile.deleteProfile(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.profileGetSecurity, dependencies, async () => dependencies.profile.getSecurityState());
	registerValidatedHandler(IPC_CHANNELS.profileSetLock, dependencies, async (request) => dependencies.profile.setLock(request));
	registerValidatedHandler(IPC_CHANNELS.profileRemoveLock, dependencies, async (request) => dependencies.profile.removeLock(request));
	registerValidatedHandler(IPC_CHANNELS.profileChangeSecret, dependencies, async (request) => {
		await dependencies.profile.changeSecret(request);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.profileLock, dependencies, async () => {
		await dependencies.profile.lockProfile();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.profileUnlock, dependencies, async (request) => dependencies.profile.unlockProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileExport, dependencies, async (request) => dependencies.profile.exportProfile(request));
	registerValidatedHandler(IPC_CHANNELS.profileInspectImport, dependencies, async (request) => dependencies.profile.inspectImport(request));
	registerValidatedHandler(IPC_CHANNELS.profileApplyImport, dependencies, async (request) => dependencies.profile.applyImport(request));
	registerValidatedHandler(IPC_CHANNELS.authGetConfiguration, dependencies, async () => dependencies.auth.getConfiguration());
	registerValidatedHandler(IPC_CHANNELS.authGetSession, dependencies, async () => dependencies.auth.getSession());
	registerValidatedHandler(IPC_CHANNELS.authStartDiscord, dependencies, async () => dependencies.auth.startDiscordLogin());
	registerValidatedHandler(IPC_CHANNELS.authCancelDiscord, dependencies, async (request) => {
		await dependencies.auth.cancelDiscordLogin(request.flowId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.authContinueLocal, dependencies, async (request) => dependencies.auth.continueLocal(request));
	registerValidatedHandler(IPC_CHANNELS.authContinueGuest, dependencies, async () => dependencies.auth.continueAsGuest());
	registerValidatedHandler(IPC_CHANNELS.authLogout, dependencies, async () => {
		await dependencies.auth.logout();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.authDeleteAccount, dependencies, async (request) => dependencies.auth.deleteAccount(request));
	registerValidatedHandler(IPC_CHANNELS.authExportData, dependencies, async (request) => dependencies.auth.exportData(request));
	registerValidatedHandler(IPC_CHANNELS.cloudGetStatus, dependencies, async () => dependencies.cloud.getStatus());
	registerValidatedHandler(IPC_CHANNELS.cloudConfigure, dependencies, async (request) => dependencies.cloud.configure(request));
	registerValidatedHandler(IPC_CHANNELS.cloudSync, dependencies, async (request) => dependencies.cloud.sync(request));
	registerValidatedHandler(IPC_CHANNELS.cloudResolveConflict, dependencies, async (request) => dependencies.cloud.resolveConflict(request));
	registerValidatedHandler(IPC_CHANNELS.cloudWipe, dependencies, async () => {
		await dependencies.cloud.wipeCloud();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.cloudCreateShare, dependencies, async (request) => dependencies.cloud.createShare(request));
	registerValidatedHandler(IPC_CHANNELS.cloudRevokeShare, dependencies, async (request) => {
		await dependencies.cloud.revokeShare(request.shareId);
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.cloudListShares, dependencies, async () => dependencies.cloud.listShares());
	registerValidatedHandler(IPC_CHANNELS.updateGetStatus, dependencies, async () => dependencies.updates.getStatus());
	registerValidatedHandler(IPC_CHANNELS.updateCheck, dependencies, async () => dependencies.updates.check());
	registerValidatedHandler(IPC_CHANNELS.updateDownload, dependencies, async () => dependencies.updates.download());
	registerValidatedHandler(IPC_CHANNELS.updateInstall, dependencies, async () => {
		await dependencies.updates.install();
		return null;
	});
	registerValidatedHandler(IPC_CHANNELS.releaseGetStatus, dependencies, async () => dependencies.release.getStatus());
	registerValidatedHandler(IPC_CHANNELS.releaseCheck, dependencies, async () => dependencies.release.check());
	registerValidatedHandler(IPC_CHANNELS.releaseOpenDownload, dependencies, async () => {
		const url = dependencies.release.getPageUrl();
		if (!url || !isAllowedExternalUrl(url)) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.externalLink.notAllowed",
			retryable: false
		}));
		await electron.shell.openExternal(url);
		dependencies.logger.info("release.download_page_opened");
		return null;
	});
}
