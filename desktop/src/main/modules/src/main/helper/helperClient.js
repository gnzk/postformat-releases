// src/main/helper/helperClient.ts
var CONNECT_TIMEOUT_MS = 3e4;
var HANDSHAKE_TIMEOUT_MS = 15e3;
var REQUEST_TIMEOUT_MS = 3e5;
var RESTORE_POINT_TIMEOUT_MS = 6e5;
var SHUTDOWN_TIMEOUT_MS = 1500;
function delay(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
function helperError(messageKey, retryable = true) {
	return new AppErrorException(createAppError({
		code: "HELPER_UNAVAILABLE",
		messageKey,
		retryable
	}));
}
/**
* Cliente do helper elevado. Ele NÃO inicia o helper no boot: só em
* `executeOperation`, quando houver uma operação privilegiada real.
* O renderer não tem acesso a este método na Fase 1.
*/
var HelperClient = class {
	options;
	runtimePaths;
	status = {
		state: "not-started",
		protocolVersion: 1,
		helperPid: null,
		startedAt: null,
		lastError: null
	};
	connection = null;
	starting = null;
	requestChain = Promise.resolve();
	shuttingDown = false;
	constructor(options) {
		this.options = options;
		this.runtimePaths = resolveHelperRuntimePaths({
			isPackaged: options.isPackaged,
			resourcesPath: options.resourcesPath,
			appPath: options.appPath
		});
	}
	getStatus() {
		const status = HelperStatusSchema.parse(this.status);
		return {
			...status,
			lastError: status.lastError ? {
				...status.lastError,
				params: { ...status.lastError.params }
			} : null
		};
	}
	async ensureStarted() {
		if (this.status.state === "ready" && this.connection?.isOpen()) return this.getStatus();
		if (this.starting) {
			await this.starting;
			return this.getStatus();
		}
		this.starting = this.startInternal();
		try {
			await this.starting;
		} finally {
			this.starting = null;
		}
		return this.getStatus();
	}
	executeOperation(operation, options = {}) {
		const task = this.requestChain.then(() => this.executeOperationInternal(operation, options));
		this.requestChain = task.then(() => void 0, () => void 0);
		return task;
	}
	/**
	* Ação fixa do helper, sem dados controlados pelo catálogo. Só deve ser
	* chamada pelo serviço de ponto de restauração antes de um apply real.
	*/
	createRestorePoint() {
		const task = this.requestChain.then(() => this.createRestorePointInternal());
		this.requestChain = task.then(() => void 0, () => void 0);
		return task;
	}
	async shutdown(timeoutMs = SHUTDOWN_TIMEOUT_MS) {
		this.shuttingDown = true;
		if (this.starting) await Promise.race([this.starting.catch(() => void 0), delay(timeoutMs)]);
		const connection = this.connection;
		this.connection = null;
		if (connection?.isOpen()) try {
			const requestId = (0, node_crypto.randomUUID)();
			await connection.send({
				type: "shutdown",
				requestId
			});
			const response = await connection.nextResponse(timeoutMs);
			if (response.type !== "shutdown-ok" || response.requestId !== requestId) connection.close();
		} catch {
			connection.close();
		}
		if (this.status.state !== "not-started") this.setStatus({
			...this.status,
			state: "stopped",
			helperPid: null,
			startedAt: null
		});
	}
	async startInternal() {
		if (this.shuttingDown) throw helperError("errors.helper.shuttingDown", false);
		this.setStatus({
			state: "starting",
			protocolVersion: 1,
			helperPid: null,
			startedAt: null,
			lastError: null
		});
		let connection = null;
		try {
			await assertHelperRuntimeFiles(this.runtimePaths);
			const created = await createHelperSession(this.options.userDataPath, this.options.appVersion);
			try {
				await launchElevatedHelper({
					launcherScriptPath: this.runtimePaths.launcherScriptPath,
					helperExecutablePath: process.execPath,
					helperScriptPath: this.runtimePaths.helperScriptPath,
					sessionFilePath: created.filePath
				});
				connection = new HelperConnection(await this.connectWithRetry(created.session.pipeName), () => this.handleConnectionClosed(connection));
				this.connection = connection;
				await connection.send({
					type: "hello",
					protocol: 1,
					token: created.session.token
				});
				const helloResponse = await connection.nextResponse(HANDSHAKE_TIMEOUT_MS);
				const hello = HelperHelloResponseSchema.safeParse(helloResponse);
				if (!hello.success || hello.data.type !== "hello-ok") throw helperError("errors.helper.handshakeFailed");
				if (!connection.isOpen()) throw helperError("errors.helper.handshakeFailed");
				this.applyHello(hello.data);
				this.options.logger.info("helper.start_ready");
			} finally {
				await removeHelperSessionFile(created.filePath);
			}
		} catch (cause) {
			connection?.close();
			this.connection = null;
			const appError = toAppError(cause, "errors.helper.startFailed");
			this.setStatus({
				state: "error",
				protocolVersion: 1,
				helperPid: null,
				startedAt: null,
				lastError: appError
			});
			this.options.logger.warn("helper.start_failed", { errorCode: appError.code });
			throw new AppErrorException(appError);
		}
	}
	applyHello(hello) {
		this.status = {
			state: "ready",
			protocolVersion: hello.protocol,
			helperPid: hello.helperPid,
			startedAt: hello.startedAt,
			lastError: null
		};
	}
	async executeOperationInternal(operation, options) {
		const security = validateOperationSecurity(operation);
		if (!security.allowed) throw new AppErrorException(createAppError({
			code: "BLOCKED",
			messageKey: security.messageKey,
			params: { kind: operation.kind },
			retryable: false
		}));
		await this.ensureStarted();
		const connection = this.connection;
		if (!connection?.isOpen()) throw helperError("errors.helper.connectionClosed");
		const requestId = (0, node_crypto.randomUUID)();
		await connection.send({
			type: "execute",
			requestId,
			operation,
			dryRun: options.dryRun === true
		});
		const rawResponse = await connection.nextResponse(REQUEST_TIMEOUT_MS);
		const parsed = HelperExecuteResultSchema.safeParse(rawResponse);
		if (!parsed.success || parsed.data.requestId !== requestId) {
			this.options.logger.warn("helper.invalid_response");
			throw helperError("errors.helper.invalidResponse");
		}
		return parsed.data;
	}
	async createRestorePointInternal() {
		await this.ensureStarted();
		const connection = this.connection;
		if (!connection?.isOpen()) throw helperError("errors.helper.connectionClosed");
		const requestId = (0, node_crypto.randomUUID)();
		await connection.send({
			type: "create-restore-point",
			requestId,
			dryRun: false
		});
		const rawResponse = await connection.nextResponse(RESTORE_POINT_TIMEOUT_MS);
		const parsed = HelperRestorePointResultSchema.safeParse(rawResponse);
		if (!parsed.success || parsed.data.requestId !== requestId) {
			this.options.logger.warn("helper.invalid_response");
			throw helperError("errors.helper.invalidResponse");
		}
		return parsed.data;
	}
	handleConnectionClosed(connection) {
		if (this.connection !== connection) return;
		this.connection = null;
		if (this.status.state === "ready" && !this.shuttingDown) {
			this.setStatus({
				state: "stopped",
				protocolVersion: 1,
				helperPid: null,
				startedAt: null,
				lastError: null
			});
			this.options.logger.info("helper.connection_closed");
		}
	}
	async connectWithRetry(pipeName) {
		const deadline = Date.now() + CONNECT_TIMEOUT_MS;
		let lastError = null;
		while (Date.now() < deadline) try {
			return await this.tryConnect(pipeName);
		} catch (cause) {
			lastError = cause;
			await delay(250);
		}
		this.options.logger.warn("helper.connect_timeout");
		if (lastError instanceof Error) throw helperError("errors.helper.connectFailed");
		throw helperError("errors.helper.connectFailed");
	}
	tryConnect(pipeName) {
		return new Promise((resolve, reject) => {
			const socket = node_net.default.createConnection({ path: pipeName });
			const handleError = () => {
				socket.destroy();
				reject(helperError("errors.helper.connectFailed"));
			};
			socket.once("error", handleError);
			socket.once("connect", () => {
				socket.off("error", handleError);
				resolve(socket);
			});
		});
	}
	setStatus(status) {
		this.status = status;
	}
};
