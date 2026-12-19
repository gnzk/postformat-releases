// src/main/ipc/trustedSender.ts
function deny() {
	return new AppErrorException(createAppError({
		code: "PERMISSION_DENIED",
		messageKey: "errors.ipc.untrustedSender",
		retryable: false
	}));
}
function normalizedFilePath(filePath) {
	return node_path.default.resolve(filePath).toLowerCase();
}
/**
* Valida que a chamada veio do único webContents confiável, pelo frame
* principal, e ainda está na página do app. O preload é mínimo, mas validar o
* remetente é defesa em profundidade contra conteúdo inesperado.
*/
function assertTrustedIpcSender(event, context) {
	const windows = [context.getMainWindow(), context.getOverlayWindow?.() ?? null].filter((candidate) => candidate !== null && !candidate.isDestroyed());
	if (windows.length === 0) throw deny();
	if (!windows.some((window) => event.sender.id === window.webContents.id)) throw deny();
	const frame = event.senderFrame;
	if (!frame || frame !== event.sender.mainFrame) throw deny();
	const frameUrl = frame.url;
	if (context.isDev) {
		if (!context.devUrl) throw deny();
		try {
			const expected = new URL(context.devUrl);
			const actual = new URL(frameUrl);
			if (!(expected.hostname === "localhost" || expected.hostname === "127.0.0.1") || actual.origin !== expected.origin) throw deny();
			return;
		} catch {
			throw deny();
		}
	}
	try {
		const url = new URL(frameUrl);
		if (url.protocol !== "file:") throw deny();
		url.search = "";
		url.hash = "";
		if (normalizedFilePath((0, node_url.fileURLToPath)(url)) !== normalizedFilePath(context.rendererIndexPath)) throw deny();
	} catch (cause) {
		if (cause instanceof AppErrorException) throw cause;
		throw deny();
	}
}
