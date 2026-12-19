let electron = require("electron");
// src/shared/ipc-channels.ts
var IPC_CHANNELS = {
	appGetInfo: "app:get-info",
	appSetLocale: "app:set-locale",
	appOpenExternal: "app:open-external",
	appShowMain: "app:show-main",
	logsExport: "logs:export",
	helperGetStatus: "helper:get-status",
	tweaksList: "tweaks:list",
	tweaksCheck: "tweaks:check",
	tweaksCheckAll: "tweaks:check-all",
	tweaksPreview: "tweaks:preview",
	tweaksApply: "tweaks:apply",
	tweaksRevert: "tweaks:revert",
	tweaksDetectDrift: "tweaks:detect-drift",
	tweaksHistory: "tweaks:history",
	tweaksExportRecovery: "tweaks:export-recovery",
	tweaksUndoBatch: "tweaks:undo-batch",
	tweaksUndoAll: "tweaks:undo-all",
	hardwareDetect: "hardware:detect",
	hardwareGetCached: "hardware:get-cached",
	recommendationGetScore: "recommendation:get-score",
	recommendationGetPlan: "recommendation:get-plan",
	recommendationGetProfiles: "recommendation:get-profiles",
	recommendationApplySmart: "recommendation:apply-smart",
	networkRunLatencyTest: "network:run-latency-test",
	networkGetLatencyHistory: "network:get-latency-history",
	networkCompareLatency: "network:compare-latency",
	networkFlushDns: "network:flush-dns",
	catalogGetView: "catalog:get-view",
	catalogRefresh: "catalog:refresh",
	catalogGetChangelog: "catalog:get-changelog",
	catalogGetThemes: "catalog:get-themes",
	catalogGetKillSwitches: "catalog:get-kill-switches",
	trayGetSettings: "tray:get-settings",
	trayUpdateSettings: "tray:update-settings",
	overlayGetSettings: "overlay:get-settings",
	overlayUpdateSettings: "overlay:update-settings",
	overlayGetMetrics: "overlay:get-metrics",
	dialogsPickDirectory: "dialogs:pick-directory",
	dialogsPickFiles: "dialogs:pick-files",
	wingetGetStatus: "winget:get-status",
	wingetEnsureAppInstaller: "winget:ensure-app-installer",
	wingetGetCatalog: "winget:get-catalog",
	wingetGetInstalled: "winget:get-installed",
	wingetGetUpgrades: "winget:get-upgrades",
	wingetStartInstall: "winget:start-install",
	wingetStartUpgrade: "winget:start-upgrade",
	wingetGetJob: "winget:get-job",
	wingetCancel: "winget:cancel",
	peripheralsList: "peripherals:list",
	peripheralsSuggest: "peripherals:suggest",
	peripheralsInstall: "peripherals:install",
	peripheralsOpenPage: "peripherals:open-page",
	peripheralsAddCustom: "peripherals:add-custom",
	peripheralsRemoveCustom: "peripherals:remove-custom",
	backupGetPresets: "backup:get-presets",
	backupPreview: "backup:preview",
	backupStart: "backup:start",
	backupGetJob: "backup:get-job",
	backupCancel: "backup:cancel",
	backupGetHistory: "backup:get-history",
	backupVerify: "backup:verify",
	backupGetManifest: "backup:get-manifest",
	backupRestore: "backup:restore",
	gamesScan: "games:scan",
	gamesGetLibrary: "games:get-library",
	gamesAddManual: "games:add-manual",
	gamesRemove: "games:remove",
	savesGetManifest: "saves:get-manifest",
	savesDetect: "saves:detect",
	savesGetLast: "saves:get-last",
	vaultGetState: "vault:get-state",
	vaultCreate: "vault:create",
	vaultUnlock: "vault:unlock",
	vaultLock: "vault:lock",
	vaultList: "vault:list",
	vaultGetEntry: "vault:get-entry",
	vaultSaveEntry: "vault:save-entry",
	vaultDeleteEntry: "vault:delete-entry",
	vaultChangeSecret: "vault:change-secret",
	vaultUpdateSettings: "vault:update-settings",
	checklistGet: "checklist:get",
	checklistUpdate: "checklist:update",
	restoreStart: "restore:start",
	restoreGetState: "restore:get-state",
	restoreRunStep: "restore:run-step",
	restoreSkipStep: "restore:skip-step",
	restoreSetAutomatic: "restore:set-automatic",
	restoreGuide: "restore:get-guide",
	restoreGenerateUnattend: "restore:generate-unattend",
	restoreGenerateReport: "restore:generate-report",
	restoreReset: "restore:reset",
	healthGetOverview: "health:get-overview",
	healthGetDiskHealth: "health:get-disk-health",
	healthGetTemperatures: "health:get-temperatures",
	healthGetBattery: "health:get-battery",
	healthGetBootHistory: "health:get-boot-history",
	healthGetBluescreens: "health:get-bluescreens",
	healthGenerateReport: "health:generate-report",
	processesList: "processes:list",
	processesTerminate: "processes:terminate",
	processesKnowledge: "processes:knowledge",
	storageAnalyze: "storage:analyze",
	storagePreviewCleanup: "storage:preview-cleanup",
	storageRunCleanup: "storage:run-cleanup",
	storageFindDuplicates: "storage:find-duplicates",
	storageRecycleDuplicates: "storage:recycle-duplicates",
	uninstallerListInstalled: "uninstaller:list-installed",
	uninstallerUninstall: "uninstaller:uninstall",
	uninstallerScanLeftovers: "uninstaller:scan-leftovers",
	uninstallerRemoveLeftovers: "uninstaller:remove-leftovers",
	maintenanceGetSchedule: "maintenance:get-schedule",
	maintenanceUpdateSchedule: "maintenance:update-schedule",
	maintenanceRunNow: "maintenance:run-now",
	maintenanceGetLastRun: "maintenance:get-last-run",
	gameBoosterGetSettings: "game-booster:get-settings",
	gameBoosterUpdateSettings: "game-booster:update-settings",
	gameBoosterGetProfiles: "game-booster:get-profiles",
	gameBoosterSaveProfile: "game-booster:save-profile",
	gameBoosterDeleteProfile: "game-booster:delete-profile",
	gameBoosterGetActiveSession: "game-booster:get-active-session",
	gameBoosterGetOverlayMetrics: "game-booster:get-overlay-metrics",
	automationListRules: "automation:list-rules",
	automationSaveRule: "automation:save-rule",
	automationDeleteRule: "automation:delete-rule",
	automationSetRuleEnabled: "automation:set-rule-enabled",
	automationGetContext: "automation:get-context",
	automationEvaluate: "automation:evaluate",
	automationApplyRule: "automation:apply-rule",
	mascotGetState: "mascot:get-state",
	mascotGetAccessories: "mascot:get-accessories",
	mascotUpdateCustomization: "mascot:update-customization",
	mascotReact: "mascot:react",
	mascotGetTip: "mascot:get-tip",
	mascotMarkTipSeen: "mascot:mark-tip-seen",
	achievementsList: "achievements:list",
	achievementsMarkSeen: "achievements:mark-seen",
	achievementsRecordEvent: "achievements:record-event",
	profileListProfiles: "profile:list-profiles",
	profileGetActive: "profile:get-active",
	profileCreate: "profile:create",
	profileSwitch: "profile:switch",
	profileUpdate: "profile:update",
	profileCompleteOnboarding: "profile:complete-onboarding",
	profileDelete: "profile:delete",
	profileGetSecurity: "profile:get-security",
	profileSetLock: "profile:set-lock",
	profileRemoveLock: "profile:remove-lock",
	profileChangeSecret: "profile:change-secret",
	profileLock: "profile:lock",
	profileUnlock: "profile:unlock",
	profileExport: "profile:export",
	profileInspectImport: "profile:inspect-import",
	profileApplyImport: "profile:apply-import",
	authGetConfiguration: "auth:get-configuration",
	authGetSession: "auth:get-session",
	authStartDiscord: "auth:start-discord",
	authCancelDiscord: "auth:cancel-discord",
	authContinueLocal: "auth:continue-local",
	authContinueGuest: "auth:continue-guest",
	authLogout: "auth:logout",
	authDeleteAccount: "auth:delete-account",
	authExportData: "auth:export-data",
	cloudGetStatus: "cloud:get-status",
	cloudConfigure: "cloud:configure",
	cloudSync: "cloud:sync",
	cloudResolveConflict: "cloud:resolve-conflict",
	cloudWipe: "cloud:wipe",
	cloudCreateShare: "cloud:create-share",
	cloudRevokeShare: "cloud:revoke-share",
	cloudListShares: "cloud:list-shares",
	updateGetStatus: "update:get-status",
	updateCheck: "update:check",
	updateDownload: "update:download",
	updateInstall: "update:install",
	releaseGetStatus: "release:get-status",
	releaseCheck: "release:check",
	releaseOpenDownload: "release:open-download"
};
// src/preload/index.ts
/**
* API mínima do preload. NÃO expomos ipcRenderer, require, process ou canais
* genéricos. Cada método chama um único canal validado no main.
*/
async function invoke(channel, request) {
	return await electron.ipcRenderer.invoke(channel, request);
}
var bridge = Object.freeze({
	contractVersion: 12,
	app: Object.freeze({
		getInfo: () => invoke(IPC_CHANNELS.appGetInfo, void 0),
		setLocale: (locale) => invoke(IPC_CHANNELS.appSetLocale, { locale }),
		openExternal: (url) => invoke(IPC_CHANNELS.appOpenExternal, { url }),
		showMain: () => invoke(IPC_CHANNELS.appShowMain, void 0)
	}),
	logs: Object.freeze({ export: () => invoke(IPC_CHANNELS.logsExport, void 0) }),
	helper: Object.freeze({ getStatus: () => invoke(IPC_CHANNELS.helperGetStatus, void 0) }),
	tweaks: Object.freeze({
		list: () => invoke(IPC_CHANNELS.tweaksList, void 0),
		check: (tweakId) => invoke(IPC_CHANNELS.tweaksCheck, { tweakId }),
		checkAll: () => invoke(IPC_CHANNELS.tweaksCheckAll, void 0),
		preview: (tweakIds, options) => invoke(IPC_CHANNELS.tweaksPreview, {
			tweakIds: [...tweakIds],
			...options ? { options } : {}
		}),
		apply: (tweakIds, options) => invoke(IPC_CHANNELS.tweaksApply, {
			tweakIds: [...tweakIds],
			...options ? { options } : {}
		}),
		revert: (tweakIds, dryRun = false) => invoke(IPC_CHANNELS.tweaksRevert, {
			tweakIds: [...tweakIds],
			dryRun
		}),
		detectDrift: () => invoke(IPC_CHANNELS.tweaksDetectDrift, void 0),
		getHistory: (limit) => invoke(IPC_CHANNELS.tweaksHistory, limit === void 0 ? {} : { limit }),
		exportRecovery: () => invoke(IPC_CHANNELS.tweaksExportRecovery, void 0),
		undoBatch: (batchId) => invoke(IPC_CHANNELS.tweaksUndoBatch, { batchId }),
		undoAll: () => invoke(IPC_CHANNELS.tweaksUndoAll, void 0)
	}),
	hardware: Object.freeze({
		detect: (force = false) => invoke(IPC_CHANNELS.hardwareDetect, { force }),
		getCached: () => invoke(IPC_CHANNELS.hardwareGetCached, void 0)
	}),
	recommendation: Object.freeze({
		getScore: () => invoke(IPC_CHANNELS.recommendationGetScore, void 0),
		getPlan: (profileId) => invoke(IPC_CHANNELS.recommendationGetPlan, { profileId }),
		getProfiles: () => invoke(IPC_CHANNELS.recommendationGetProfiles, void 0),
		applySmart: (request) => invoke(IPC_CHANNELS.recommendationApplySmart, request)
	}),
	network: Object.freeze({
		runLatencyTest: (request) => invoke(IPC_CHANNELS.networkRunLatencyTest, request),
		getLatencyHistory: (limit) => invoke(IPC_CHANNELS.networkGetLatencyHistory, limit === void 0 ? {} : { limit }),
		compareLatency: () => invoke(IPC_CHANNELS.networkCompareLatency, void 0),
		flushDns: () => invoke(IPC_CHANNELS.networkFlushDns, void 0)
	}),
	catalog: Object.freeze({
		getView: () => invoke(IPC_CHANNELS.catalogGetView, void 0),
		refresh: () => invoke(IPC_CHANNELS.catalogRefresh, void 0),
		getChangelog: () => invoke(IPC_CHANNELS.catalogGetChangelog, void 0),
		getThemes: () => invoke(IPC_CHANNELS.catalogGetThemes, void 0),
		getKillSwitches: () => invoke(IPC_CHANNELS.catalogGetKillSwitches, void 0)
	}),
	tray: Object.freeze({
		getSettings: () => invoke(IPC_CHANNELS.trayGetSettings, void 0),
		updateSettings: (settings) => invoke(IPC_CHANNELS.trayUpdateSettings, settings)
	}),
	overlay: Object.freeze({
		getSettings: () => invoke(IPC_CHANNELS.overlayGetSettings, void 0),
		updateSettings: (settings) => invoke(IPC_CHANNELS.overlayUpdateSettings, settings),
		getMetrics: () => invoke(IPC_CHANNELS.overlayGetMetrics, void 0)
	}),
	dialogs: Object.freeze({
		pickDirectory: (options) => invoke(IPC_CHANNELS.dialogsPickDirectory, options ?? {}),
		pickFiles: (options) => invoke(IPC_CHANNELS.dialogsPickFiles, options ? {
			...options.title ? { title: options.title } : {},
			...options.filters ? { filters: options.filters } : {}
		} : {})
	}),
	winget: Object.freeze({
		getStatus: () => invoke(IPC_CHANNELS.wingetGetStatus, void 0),
		ensureAppInstaller: () => invoke(IPC_CHANNELS.wingetEnsureAppInstaller, void 0),
		getCatalog: () => invoke(IPC_CHANNELS.wingetGetCatalog, void 0),
		getInstalled: () => invoke(IPC_CHANNELS.wingetGetInstalled, void 0),
		getUpgrades: () => invoke(IPC_CHANNELS.wingetGetUpgrades, void 0),
		startInstall: (packageIds) => invoke(IPC_CHANNELS.wingetStartInstall, { packageIds: [...packageIds] }),
		startUpgrade: (packageIds) => invoke(IPC_CHANNELS.wingetStartUpgrade, { packageIds: [...packageIds] }),
		getJob: (jobId) => invoke(IPC_CHANNELS.wingetGetJob, { jobId }),
		cancel: (jobId) => invoke(IPC_CHANNELS.wingetCancel, { jobId })
	}),
	peripherals: Object.freeze({
		list: () => invoke(IPC_CHANNELS.peripheralsList, void 0),
		suggest: () => invoke(IPC_CHANNELS.peripheralsSuggest, void 0),
		install: (peripheralId) => invoke(IPC_CHANNELS.peripheralsInstall, { peripheralId }),
		openPage: (peripheralId) => invoke(IPC_CHANNELS.peripheralsOpenPage, { peripheralId }),
		addCustom: (input) => invoke(IPC_CHANNELS.peripheralsAddCustom, input),
		removeCustom: (id) => invoke(IPC_CHANNELS.peripheralsRemoveCustom, { id })
	}),
	backup: Object.freeze({
		getPresets: () => invoke(IPC_CHANNELS.backupGetPresets, void 0),
		preview: (request) => invoke(IPC_CHANNELS.backupPreview, request),
		start: (request) => invoke(IPC_CHANNELS.backupStart, request),
		getJob: (jobId) => invoke(IPC_CHANNELS.backupGetJob, { jobId }),
		cancel: (jobId) => invoke(IPC_CHANNELS.backupCancel, { jobId }),
		getHistory: () => invoke(IPC_CHANNELS.backupGetHistory, void 0),
		verify: (backupId, mode) => invoke(IPC_CHANNELS.backupVerify, mode ? {
			backupId,
			mode
		} : { backupId }),
		getManifest: (backupId) => invoke(IPC_CHANNELS.backupGetManifest, { backupId }),
		restore: (request) => invoke(IPC_CHANNELS.backupRestore, request)
	}),
	games: Object.freeze({
		scan: () => invoke(IPC_CHANNELS.gamesScan, void 0),
		getLibrary: () => invoke(IPC_CHANNELS.gamesGetLibrary, void 0),
		addManual: (input) => invoke(IPC_CHANNELS.gamesAddManual, input),
		remove: (gameId) => invoke(IPC_CHANNELS.gamesRemove, { gameId })
	}),
	saves: Object.freeze({
		getManifest: (forceRefresh = false) => invoke(IPC_CHANNELS.savesGetManifest, { forceRefresh }),
		detect: (gameIds) => invoke(IPC_CHANNELS.savesDetect, { gameIds: [...gameIds] }),
		getLast: () => invoke(IPC_CHANNELS.savesGetLast, void 0)
	}),
	vault: Object.freeze({
		getState: () => invoke(IPC_CHANNELS.vaultGetState, void 0),
		create: (request) => invoke(IPC_CHANNELS.vaultCreate, request),
		unlock: (request) => invoke(IPC_CHANNELS.vaultUnlock, request),
		lock: () => invoke(IPC_CHANNELS.vaultLock, void 0),
		list: () => invoke(IPC_CHANNELS.vaultList, void 0),
		getEntry: (entryId) => invoke(IPC_CHANNELS.vaultGetEntry, { entryId }),
		saveEntry: (request) => invoke(IPC_CHANNELS.vaultSaveEntry, request),
		deleteEntry: (request) => invoke(IPC_CHANNELS.vaultDeleteEntry, request),
		changeSecret: (request) => invoke(IPC_CHANNELS.vaultChangeSecret, request),
		updateSettings: (settings) => invoke(IPC_CHANNELS.vaultUpdateSettings, settings)
	}),
	checklist: Object.freeze({
		get: () => invoke(IPC_CHANNELS.checklistGet, void 0),
		update: (checklist) => invoke(IPC_CHANNELS.checklistUpdate, { checklist })
	}),
	restore: Object.freeze({
		start: (profileId) => invoke(IPC_CHANNELS.restoreStart, { profileId }),
		getState: () => invoke(IPC_CHANNELS.restoreGetState, void 0),
		runStep: (request) => invoke(IPC_CHANNELS.restoreRunStep, request),
		skipStep: (step) => invoke(IPC_CHANNELS.restoreSkipStep, { step }),
		setAutomatic: (enabled) => invoke(IPC_CHANNELS.restoreSetAutomatic, { enabled }),
		getGuide: () => invoke(IPC_CHANNELS.restoreGuide, void 0),
		generateUnattend: (options) => invoke(IPC_CHANNELS.restoreGenerateUnattend, options),
		generateReport: () => invoke(IPC_CHANNELS.restoreGenerateReport, void 0),
		reset: () => invoke(IPC_CHANNELS.restoreReset, void 0)
	}),
	health: Object.freeze({
		getOverview: () => invoke(IPC_CHANNELS.healthGetOverview, void 0),
		getDiskHealth: () => invoke(IPC_CHANNELS.healthGetDiskHealth, void 0),
		getTemperatures: () => invoke(IPC_CHANNELS.healthGetTemperatures, void 0),
		getBattery: () => invoke(IPC_CHANNELS.healthGetBattery, void 0),
		getBootHistory: () => invoke(IPC_CHANNELS.healthGetBootHistory, void 0),
		getBluescreens: () => invoke(IPC_CHANNELS.healthGetBluescreens, void 0),
		generateReport: (options) => invoke(IPC_CHANNELS.healthGenerateReport, options ?? {
			format: "html",
			includeBluescreens: true,
			includeStartup: true,
			includeProcessSummary: false
		})
	}),
	processes: Object.freeze({
		list: () => invoke(IPC_CHANNELS.processesList, void 0),
		terminate: (request) => invoke(IPC_CHANNELS.processesTerminate, request),
		knowledge: () => invoke(IPC_CHANNELS.processesKnowledge, void 0)
	}),
	storage: Object.freeze({
		analyze: () => invoke(IPC_CHANNELS.storageAnalyze, void 0),
		previewCleanup: () => invoke(IPC_CHANNELS.storagePreviewCleanup, void 0),
		runCleanup: (request) => invoke(IPC_CHANNELS.storageRunCleanup, request),
		findDuplicates: (rootPath) => invoke(IPC_CHANNELS.storageFindDuplicates, { rootPath }),
		recycleDuplicates: (request) => invoke(IPC_CHANNELS.storageRecycleDuplicates, request)
	}),
	uninstaller: Object.freeze({
		listInstalled: () => invoke(IPC_CHANNELS.uninstallerListInstalled, void 0),
		uninstall: (request) => invoke(IPC_CHANNELS.uninstallerUninstall, request),
		scanLeftovers: (appId) => invoke(IPC_CHANNELS.uninstallerScanLeftovers, { appId }),
		removeLeftovers: (request) => invoke(IPC_CHANNELS.uninstallerRemoveLeftovers, request)
	}),
	maintenance: Object.freeze({
		getSchedule: () => invoke(IPC_CHANNELS.maintenanceGetSchedule, void 0),
		updateSchedule: (schedule) => invoke(IPC_CHANNELS.maintenanceUpdateSchedule, schedule),
		runNow: () => invoke(IPC_CHANNELS.maintenanceRunNow, void 0),
		getLastRun: () => invoke(IPC_CHANNELS.maintenanceGetLastRun, void 0)
	}),
	gameBooster: Object.freeze({
		getSettings: () => invoke(IPC_CHANNELS.gameBoosterGetSettings, void 0),
		updateSettings: (settings) => invoke(IPC_CHANNELS.gameBoosterUpdateSettings, settings),
		getProfiles: () => invoke(IPC_CHANNELS.gameBoosterGetProfiles, void 0),
		saveProfile: (draft, profileId) => invoke(IPC_CHANNELS.gameBoosterSaveProfile, profileId ? {
			draft,
			profileId
		} : { draft }),
		deleteProfile: (profileId) => invoke(IPC_CHANNELS.gameBoosterDeleteProfile, { profileId }),
		getActiveSession: () => invoke(IPC_CHANNELS.gameBoosterGetActiveSession, void 0),
		getOverlayMetrics: () => invoke(IPC_CHANNELS.gameBoosterGetOverlayMetrics, void 0)
	}),
	automation: Object.freeze({
		listRules: () => invoke(IPC_CHANNELS.automationListRules, void 0),
		saveRule: (draft, ruleId) => invoke(IPC_CHANNELS.automationSaveRule, ruleId ? {
			draft,
			ruleId
		} : { draft }),
		deleteRule: (ruleId) => invoke(IPC_CHANNELS.automationDeleteRule, { ruleId }),
		setRuleEnabled: (ruleId, enabled) => invoke(IPC_CHANNELS.automationSetRuleEnabled, {
			ruleId,
			enabled
		}),
		getContext: () => invoke(IPC_CHANNELS.automationGetContext, void 0),
		evaluate: () => invoke(IPC_CHANNELS.automationEvaluate, void 0),
		applyRule: (ruleId) => invoke(IPC_CHANNELS.automationApplyRule, { ruleId })
	}),
	mascot: Object.freeze({
		getState: () => invoke(IPC_CHANNELS.mascotGetState, void 0),
		getAccessories: () => invoke(IPC_CHANNELS.mascotGetAccessories, void 0),
		updateCustomization: (customization) => invoke(IPC_CHANNELS.mascotUpdateCustomization, customization),
		react: (event) => invoke(IPC_CHANNELS.mascotReact, { event }),
		getTip: () => invoke(IPC_CHANNELS.mascotGetTip, void 0),
		markTipSeen: (tipId) => invoke(IPC_CHANNELS.mascotMarkTipSeen, { tipId })
	}),
	achievements: Object.freeze({
		list: () => invoke(IPC_CHANNELS.achievementsList, void 0),
		markSeen: (achievementId) => invoke(IPC_CHANNELS.achievementsMarkSeen, { achievementId }),
		recordEvent: (event) => invoke(IPC_CHANNELS.achievementsRecordEvent, { event })
	}),
	profile: Object.freeze({
		listProfiles: () => invoke(IPC_CHANNELS.profileListProfiles, void 0),
		getActive: () => invoke(IPC_CHANNELS.profileGetActive, void 0),
		create: (request) => invoke(IPC_CHANNELS.profileCreate, request),
		switchProfile: (profileId) => invoke(IPC_CHANNELS.profileSwitch, { profileId }),
		update: (profile) => invoke(IPC_CHANNELS.profileUpdate, profile),
		completeOnboarding: () => invoke(IPC_CHANNELS.profileCompleteOnboarding, void 0),
		deleteProfile: (request) => invoke(IPC_CHANNELS.profileDelete, request),
		getSecurity: () => invoke(IPC_CHANNELS.profileGetSecurity, void 0),
		setLock: (request) => invoke(IPC_CHANNELS.profileSetLock, request),
		removeLock: (request) => invoke(IPC_CHANNELS.profileRemoveLock, request),
		changeSecret: (request) => invoke(IPC_CHANNELS.profileChangeSecret, request),
		lock: () => invoke(IPC_CHANNELS.profileLock, void 0),
		unlock: (request) => invoke(IPC_CHANNELS.profileUnlock, request),
		exportProfile: (request) => invoke(IPC_CHANNELS.profileExport, request),
		inspectImport: (request) => invoke(IPC_CHANNELS.profileInspectImport, request),
		applyImport: (request) => invoke(IPC_CHANNELS.profileApplyImport, request)
	}),
	auth: Object.freeze({
		getConfiguration: () => invoke(IPC_CHANNELS.authGetConfiguration, void 0),
		getSession: () => invoke(IPC_CHANNELS.authGetSession, void 0),
		startDiscord: () => invoke(IPC_CHANNELS.authStartDiscord, void 0),
		cancelDiscord: (flowId) => invoke(IPC_CHANNELS.authCancelDiscord, { flowId }),
		continueLocal: (request) => invoke(IPC_CHANNELS.authContinueLocal, request),
		continueGuest: () => invoke(IPC_CHANNELS.authContinueGuest, void 0),
		logout: () => invoke(IPC_CHANNELS.authLogout, void 0),
		deleteAccount: (request) => invoke(IPC_CHANNELS.authDeleteAccount, request),
		exportData: (request) => invoke(IPC_CHANNELS.authExportData, request)
	}),
	cloud: Object.freeze({
		getStatus: () => invoke(IPC_CHANNELS.cloudGetStatus, void 0),
		configure: (settings) => invoke(IPC_CHANNELS.cloudConfigure, settings),
		sync: (request) => invoke(IPC_CHANNELS.cloudSync, request),
		resolveConflict: (request) => invoke(IPC_CHANNELS.cloudResolveConflict, request),
		wipe: () => invoke(IPC_CHANNELS.cloudWipe, void 0),
		createShare: (request) => invoke(IPC_CHANNELS.cloudCreateShare, request),
		revokeShare: (shareId) => invoke(IPC_CHANNELS.cloudRevokeShare, { shareId }),
		listShares: () => invoke(IPC_CHANNELS.cloudListShares, void 0)
	}),
	update: Object.freeze({
		getStatus: () => invoke(IPC_CHANNELS.updateGetStatus, void 0),
		check: () => invoke(IPC_CHANNELS.updateCheck, void 0),
		download: () => invoke(IPC_CHANNELS.updateDownload, void 0),
		install: () => invoke(IPC_CHANNELS.updateInstall, void 0)
	}),
	release: Object.freeze({
		getStatus: () => invoke(IPC_CHANNELS.releaseGetStatus, void 0),
		check: () => invoke(IPC_CHANNELS.releaseCheck, void 0),
		openDownload: () => invoke(IPC_CHANNELS.releaseOpenDownload, void 0)
	})
});
electron.contextBridge.exposeInMainWorld("postformat", bridge);
