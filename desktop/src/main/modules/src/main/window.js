// src/main/window.ts
function createMainWindow(options) {
	const window = new electron.BrowserWindow({
		width: 1280,
		height: 820,
		minWidth: 980,
		minHeight: 640,
		show: false,
		backgroundColor: brand.colors.background,
		title: brand.name,
		autoHideMenuBar: true,
		webPreferences: {
			preload: options.preloadPath,
			contextIsolation: true,
			nodeIntegration: false,
			nodeIntegrationInWorker: false,
			nodeIntegrationInSubFrames: false,
			sandbox: true,
			webSecurity: true,
			allowRunningInsecureContent: false,
			webviewTag: false,
			navigateOnDragDrop: false,
			spellcheck: false,
			devTools: options.isDev
		}
	});
	window.once("ready-to-show", () => {
		if (!options.startHidden) window.show();
	});
	window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
	window.webContents.on("will-navigate", (event) => {
		event.preventDefault();
	});
	window.webContents.on("will-redirect", (event) => {
		event.preventDefault();
	});
	window.webContents.on("will-attach-webview", (event) => {
		event.preventDefault();
	});
	const loading = options.isDev && options.devUrl
		? window.loadURL(options.devUrl)
		: window.loadFile(options.rendererIndexPath);
	loading.catch(() => {
		if (window.isDestroyed()) return;
		electron.dialog.showErrorBox("PostFormat", "Não foi possível carregar a interface. Verifique os arquivos do aplicativo e tente novamente.");
		window.close();
	});
	window.on("closed", options.onClosed);
	return window;
}
