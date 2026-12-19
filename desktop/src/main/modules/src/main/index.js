// src/main/index.ts
/**
* MAIN NÃO ELEVADO.
* O helper privilegiado é um processo Node separado (out/helper/helper.cjs),
* iniciado sob demanda e atrás de UAC. O renderer só envia IDs de tweaks e
* opções validadas; ele nunca recebe comandos nem acesso ao helper.
*/
electron.app.enableSandbox();
var rendererDevUrl = process.env["ELECTRON_RENDERER_URL"] ?? null;
var isDev = !electron.app.isPackaged && Boolean(rendererDevUrl);
var isPortable = Boolean(process.env["PORTABLE_EXECUTABLE_DIR"]);
var rendererIndexPath = node_path.default.join(__dirname, "../renderer/index.html");
var preloadPath = node_path.default.join(__dirname, "../preload/index.js");
function findProtocolUrl(argv) {
	return argv.find((argument) => argument.startsWith(`${brand.protocol}://`)) ?? null;
}
async function showSaveFileDialog(defaultFileName) {
	const options = {
		title: "Salvar arquivo do PostFormat",
		defaultPath: node_path.default.join(electron.app.getPath("documents"), defaultFileName),
		filters: [{
			name: "JSON PostFormat",
			extensions: ["json"]
		}],
		properties: ["createDirectory", "showOverwriteConfirmation"]
	};
	const result = mainWindow ? await electron.dialog.showSaveDialog(mainWindow, options) : await electron.dialog.showSaveDialog(options);
	return result.canceled || !result.filePath ? null : result.filePath;
}
async function showOpenProfileDialog() {
	const options = {
		title: "Abrir perfil exportado do PostFormat",
		filters: [{
			name: "Perfil PostFormat",
			extensions: ["json"]
		}],
		properties: ["openFile"]
	};
	const result = mainWindow ? await electron.dialog.showOpenDialog(mainWindow, options) : await electron.dialog.showOpenDialog(options);
	return result.canceled ? null : result.filePaths[0] ?? null;
}
function registerPostFormatProtocol() {
	if (process.env["POSTFORMAT_SKIP_PROTOCOL_REGISTRATION"] === "1") return;
	if (isPortable) return;
	if (!electron.app.isPackaged) {
		if (process.env["POSTFORMAT_DEV_PROTOCOL"] !== "1" || !process.argv[1]) return;
		electron.app.setAsDefaultProtocolClient(brand.protocol, process.execPath, [node_path.default.resolve(process.argv[1])]);
		return;
	}
	electron.app.setAsDefaultProtocolClient(brand.protocol);
}
async function handleProtocolUrl(url) {
	if (!authService) {
		pendingProtocolUrl = url;
		return;
	}
	try {
		if (await authService.handleCallback(url)) showMainWindow();
	} catch {
		logger?.warn("auth.protocol_callback_failed");
	}
}
var mainWindow = null;
var logger = null;
var settings = null;
var helperClient = null;
var trayManager = null;
var overlayService = null;
var gameBoosterService = null;
var maintenanceService = null;
var profileService = null;
var authService = null;
var updateService = null;
var pendingProtocolUrl = null;
var quitting = false;
function hardenSession() {
	const csp = buildContentSecurityPolicy({
		dev: isDev,
		connectOrigins: brand.supabase.enabled && brand.supabase.url ? [brand.supabase.url] : []
	});
	const defaultSession = electron.session.defaultSession;
	defaultSession.webRequest.onHeadersReceived((details, callback) => {
		callback({ responseHeaders: {
			...details.responseHeaders,
			"Content-Security-Policy": [csp],
			"X-Content-Type-Options": ["nosniff"],
			"Referrer-Policy": ["no-referrer"],
			"Permissions-Policy": ["camera=(), microphone=(), geolocation=(), usb=(), serial=(), hid=()"]
		} });
	});
	defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
		callback(false);
	});
	defaultSession.setPermissionCheckHandler(() => false);
	defaultSession.setDevicePermissionHandler(() => false);
	defaultSession.on("will-download", (event) => {
		event.preventDefault();
	});
}
function trustedRendererContext() {
	return {
		getMainWindow: () => mainWindow,
		getOverlayWindow: () => overlayService?.getWindow() ?? null,
		isDev,
		devUrl: rendererDevUrl,
		rendererIndexPath
	};
}
function showMainWindow() {
	createWindow(true);
}
function createWindow(forceVisible = false) {
	if (mainWindow && !mainWindow.isDestroyed()) {
		if (mainWindow.isMinimized()) mainWindow.restore();
		mainWindow.show();
		mainWindow.focus();
		return;
	}
	const traySettings = settings?.getTraySettings();
	const startHidden = !forceVisible && Boolean(traySettings?.enabled && traySettings.startMinimized);
	const window = createMainWindow({
		preloadPath,
		rendererIndexPath,
		devUrl: rendererDevUrl,
		isDev,
		startHidden,
		onClosed: () => {
			mainWindow = null;
		}
	});
	window.on("minimize", () => {
		if (quitting) return;
		const current = settings?.getTraySettings();
		if (current?.enabled && current.minimizeToTray) window.hide();
	});
	window.on("close", (event) => {
		if (quitting) return;
		const current = settings?.getTraySettings();
		if (current?.enabled && current.closeToTray) {
			event.preventDefault();
			window.hide();
		}
	});
	mainWindow = window;
	logger?.info("app.window_created", { startHidden });
}
async function start() {
	logger = new RotatingLogger({ directory: node_path.default.join(electron.app.getPath("userData"), "logs") });
	logger.info("app.start", {
		version: electron.app.getVersion(),
		isPackaged: electron.app.isPackaged
	});
	hardenSession();
	settings = new SettingsService(resolveInitialLocale(electron.app.getLocale()));
	helperClient = new HelperClient({
		logger,
		userDataPath: electron.app.getPath("userData"),
		resourcesPath: process.resourcesPath,
		appPath: electron.app.getAppPath(),
		isPackaged: electron.app.isPackaged,
		appVersion: electron.app.getVersion()
	});
	const localReadExecutor = new NodeCommandExecutor({
		mode: "real",
		allowElevation: false
	});
	const runtimeClock = { now: () => /* @__PURE__ */ new Date() };
	const authGateway = new SupabaseAuthGateway({
		supabaseUrl: brand.supabase.url,
		anonKey: brand.supabase.anonKey,
		clock: runtimeClock,
		timeoutMs: 6e3
	});
	const auth = new DefaultAuthService({
		userDataPath: electron.app.getPath("userData"),
		supabaseUrl: brand.supabase.url,
		supabaseEnabled: brand.supabase.enabled,
		discordFeatureEnabled: brand.features.discordLogin,
		cloudFeatureEnabled: brand.features.cloudSync,
		portable: isPortable,
		redirectUrl: `${brand.protocol}://auth/callback`,
		gateway: authGateway,
		safeStorage: electronSafeStorage,
		openExternal: (url) => electron.shell.openExternal(url),
		saveFile: async (defaultFileName) => await showSaveFileDialog(defaultFileName),
		clock: runtimeClock,
		logger
	});
	authService = auth;
	if (pendingProtocolUrl) {
		const initialProtocolUrl = pendingProtocolUrl;
		pendingProtocolUrl = null;
		handleProtocolUrl(initialProtocolUrl);
	}
	const hardware = createHardwareService({
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger
	});
	const compatibility = new HardwareCompatibilityEvaluator({ hardware });
	const catalog = createCatalogService({
		url: brand.catalog.url,
		publicKeys: brand.catalog.publicKeys,
		maxBytes: brand.catalog.maxBytes,
		maxAgeHours: brand.catalog.maxAgeHours,
		enforceAntiRollback: brand.catalog.enforceAntiRollback,
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		http: new NodeCatalogHttpClient(),
		clock: runtimeClock,
		logger
	});
	try {
		await catalog.initialize();
	} catch {
		logger.warn("catalog.initialize_failed");
	}
	const activeCatalog = catalog.getPayload();
	const tweakEngine = createTweakEngine({
		helper: helperClient,
		logger,
		userDataPath: electron.app.getPath("userData"),
		documentsPath: electron.app.getPath("documents"),
		appVersion: electron.app.getVersion(),
		compatibility,
		definitions: activeCatalog.tweaks,
		killedTweaks: activeCatalog.killedTweaks
	});
	catalog.setUpdateListener((payload) => {
		tweakEngine.setCatalog(payload.tweaks, payload.killedTweaks);
	});
	const recommendation = createRecommendationService({
		hardware,
		tweaks: tweakEngine,
		executor: localReadExecutor,
		clock: runtimeClock,
		logger
	});
	const latency = createLatencyService({
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock
	});
	const overlayMetrics = new OverlayMetricsService({
		executor: localReadExecutor,
		latency,
		clock: runtimeClock
	});
	const overlay = new OverlayService({
		settings,
		preloadPath,
		rendererIndexPath,
		devUrl: rendererDevUrl,
		isDev,
		logger
	});
	const processes = new DefaultProcessService({
		executor: localReadExecutor,
		logger
	});
	const health = new DefaultHealthService({
		executor: localReadExecutor,
		hardware,
		documentsPath: electron.app.getPath("documents"),
		clock: runtimeClock,
		listProcesses: () => processes.list(),
		logger
	});
	const storage = new DefaultStorageService({
		executor: localReadExecutor,
		hardware,
		clock: runtimeClock,
		logger
	});
	const dialogs = new DefaultDialogService({ getMainWindow: () => mainWindow });
	const winget = new DefaultWingetService({
		executor: localReadExecutor,
		logger,
		clock: runtimeClock
	});
	const peripherals = new DefaultPeripheralService({
		userDataPath: electron.app.getPath("userData"),
		hardware,
		winget,
		openExternal: (url) => electron.shell.openExternal(url),
		clock: runtimeClock,
		logger
	});
	const uninstaller = new DefaultUninstallerService({
		executor: localReadExecutor,
		winget,
		documentsPath: electron.app.getPath("documents"),
		clock: runtimeClock,
		logger
	});
	const gameLibrary = new DefaultGameLibrary({
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger
	});
	const gameBooster = new DefaultGameBoosterService({
		library: gameLibrary,
		executor: localReadExecutor,
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger,
		overlay,
		overlayMetrics,
		autoStart: true
	});
	gameBoosterService = gameBooster;
	const automation = new DefaultAutomationService({
		userDataPath: electron.app.getPath("userData"),
		hardware,
		gameBooster,
		executor: localReadExecutor,
		clock: runtimeClock,
		logger
	});
	const saves = new DefaultSavesService({
		userDataPath: electron.app.getPath("userData"),
		documentsPath: electron.app.getPath("documents"),
		games: gameLibrary,
		clock: runtimeClock,
		logger
	});
	const backup = new DefaultBackupService({
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		saves,
		clock: runtimeClock,
		logger
	});
	const vault = new DefaultVaultService({
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock
	});
	const checklist = new DefaultChecklistService({
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock
	});
	const restore = new DefaultRestoreService({
		userDataPath: electron.app.getPath("userData"),
		documentsPath: electron.app.getPath("documents"),
		winget,
		peripherals,
		backup,
		tweaks: tweakEngine,
		clock: runtimeClock,
		logger
	});
	const maintenance = new DefaultMaintenanceService({
		userDataPath: electron.app.getPath("userData"),
		tweaks: tweakEngine,
		storage,
		health,
		winget,
		clock: runtimeClock,
		notify: (notification) => {
			if (gameBooster.areNotificationsMuted()) return false;
			if (!electron.Notification.isSupported()) return false;
			new electron.Notification({
				title: notification.title,
				body: notification.body
			}).show();
			return true;
		},
		isGameActive: () => gameBooster.isMaintenancePaused(),
		logger,
		autoStart: true
	});
	maintenanceService = maintenance;
	const mascot = new DefaultMascotService({
		userDataPath: electron.app.getPath("userData"),
		clock: runtimeClock,
		logger,
		getHealthAlertCount: async () => (await health.getOverview()).alerts.length,
		getBackupCount: async () => (await backup.getHistory()).length
	});
	const achievements = new DefaultAchievementService({
		userDataPath: electron.app.getPath("userData"),
		mascot,
		clock: runtimeClock,
		logger
	});
	const profile = new DefaultProfileService({
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		safeStorage: electronSafeStorage,
		auth: { getOwner: () => auth.getOwner() },
		mascot: {
			getState: () => mascot.getProfileState(),
			replaceState: (state) => mascot.replaceProfileState(state)
		},
		achievements: {
			getProgress: () => achievements.getProgress(),
			replaceProgress: (progress) => achievements.replaceProgress(progress)
		},
		pickProfileFile: async () => await showOpenProfileDialog(),
		saveProfileFile: async (defaultFileName) => await showSaveFileDialog(defaultFileName),
		clock: runtimeClock,
		logger
	});
	profileService = profile;
	const cloud = new DefaultCloudService({
		userDataPath: electron.app.getPath("userData"),
		appVersion: electron.app.getVersion(),
		rest: new SupabaseCloudRest({
			supabaseUrl: brand.supabase.url,
			anonKey: brand.supabase.anonKey
		}),
		auth: {
			getAuthUser: () => auth.getAuthUser(),
			getAccessToken: () => auth.getAccessToken()
		},
		profile: {
			getActiveProfile: () => profile.getActiveProfile(),
			importRemoteProfile: (candidate, mode) => profile.importRemoteProfile(candidate, mode),
			sanitizeForTransfer: (candidate) => profile.sanitizeForTransfer(candidate)
		},
		cloudFeatureEnabled: brand.features.cloudSync,
		supabaseEnabled: brand.supabase.enabled,
		clock: runtimeClock,
		logger
	});
	auth.setAccountDataPort({
		exportAccountData: () => profile.exportAccountData(),
		deleteAllLocalData: () => profile.deleteAllLocalData()
	});
	auth.setCloudDataPort({
		wipeAccountData: () => cloud.wipeCloud(),
		clearSensitiveSession: () => cloud.clearSensitiveSession()
	});
	const tray = new TrayManager({
		getMainWindow: () => mainWindow,
		showMainWindow,
		onQuit: () => electron.app.quit(),
		settings,
		logger
	});
	overlayService = overlay;
	trayManager = tray;
	const appUpdateYaml = electron.app.isPackaged ? await (0, node_fs_promises.readFile)(node_path.default.join(process.resourcesPath, "app-update.yml"), "utf8").catch(() => null) : null;
	const updateAvailability = resolveUpdateAvailability({
		isPackaged: electron.app.isPackaged,
		isPortable,
		isInstalled: process.platform === "win32" && require("node:fs").existsSync(node_path.default.join(node_path.default.dirname(process.execPath), "postformat-installed.marker")),
		enabled: brand.update.enabled,
		owner: brand.update.owner,
		repo: brand.update.repo,
		requireSignedUpdates: brand.update.requireSignedUpdates,
		appUpdateYaml
	});
	let updateAdapter = null;
	if (updateAvailability.ready) try {
		const { ElectronUpdaterAdapter: Adapter } = await Promise.resolve().then(() => require("./chunks/electronUpdaterAdapter-DMwYJ-UF.js"));
		updateAdapter = new Adapter({
			owner: updateAvailability.owner,
			repo: updateAvailability.repo,
			logger
		});
	} catch {
		logger.warn("update.adapter_init_failed");
	}
	const updates = new DefaultUpdateService({
		currentVersion: electron.app.getVersion(),
		availability: updateAvailability,
		adapter: updateAdapter,
		clock: runtimeClock,
		logger
	});
	updateService = updates;
	updates.startAutomaticChecks();
	const releaseSite = brand.links.website.trim();
	const releaseFeedUrl = releaseSite.startsWith("https://") ? new URL("/releases/latest.json", releaseSite).toString() : null;
	const releaseFeed = new DefaultReleaseFeedService({
		currentVersion: electron.app.getVersion(),
		siteUrl: releaseSite.startsWith("https://") ? releaseSite : null,
		feedUrl: releaseFeedUrl,
		clock: runtimeClock,
		logger
	});
	registerIpcHandlers({
		trustedRenderer: trustedRendererContext(),
		logger,
		settings,
		helper: helperClient,
		tweaks: tweakEngine,
		hardware,
		recommendation,
		latency,
		catalog,
		tray,
		overlay,
		overlayMetrics,
		dialogs,
		winget,
		peripherals,
		backup,
		games: gameLibrary,
		saves,
		vault,
		checklist,
		restore,
		health,
		processes,
		storage,
		uninstaller,
		maintenance,
		gameBooster,
		automation,
		mascot,
		achievements,
		profile,
		auth,
		cloud,
		updates,
		release: releaseFeed,
		showMainWindow
	});
	if (electron.app.isPackaged) electron.Menu.setApplicationMenu(null);
	createWindow();
	tray.apply();
	overlay.initialize();
	catalog.refresh().catch(() => void 0);
}
if (!electron.app.requestSingleInstanceLock()) electron.app.quit();
else {
	electron.app.setAppUserModelId(brand.appId);
	registerPostFormatProtocol();
	pendingProtocolUrl = findProtocolUrl(process.argv);
	electron.app.on("second-instance", (_event, argv) => {
		const protocolUrl = findProtocolUrl(argv);
		if (protocolUrl) handleProtocolUrl(protocolUrl);
		showMainWindow();
	});
	electron.app.on("open-url", (event, url) => {
		event.preventDefault();
		handleProtocolUrl(url);
	});
	electron.app.on("web-contents-created", (_event, contents) => {
		contents.setWindowOpenHandler(() => ({ action: "deny" }));
		contents.on("will-attach-webview", (event) => {
			event.preventDefault();
		});
	});
	electron.app.whenReady().then(start).catch(() => {
		electron.app.quit();
	});
	electron.app.on("activate", () => {
		showMainWindow();
	});
	electron.app.on("window-all-closed", () => {
		if (quitting) return;
		if (process.platform !== "darwin") electron.app.quit();
	});
	electron.app.on("before-quit", (event) => {
		if (quitting) return;
		event.preventDefault();
		quitting = true;
		(async () => {
			maintenanceService?.dispose();
			profileService?.dispose();
			updateService?.dispose();
			try {
				await gameBoosterService?.dispose();
			} catch {}
			try {
				overlayService?.dispose();
			} catch {}
			try {
				trayManager?.destroy();
			} catch {}
			try {
				await helperClient?.shutdown();
			} catch {}
			try {
				await logger?.flush();
			} catch {}
			electron.app.quit();
		})();
	});
}

