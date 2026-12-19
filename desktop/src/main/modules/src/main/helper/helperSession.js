// src/main/helper/helperSession.ts
function resolveHelperRuntimePaths(options) {
	if (options.isPackaged) return {
		helperScriptPath: node_path.default.join(options.resourcesPath, "helper", "helper.cjs"),
		launcherScriptPath: node_path.default.join(options.resourcesPath, "scripts", "launch-helper.ps1")
	};
	return {
		helperScriptPath: node_path.default.join(options.appPath, "dist", "helper", "helper.cjs"),
		launcherScriptPath: node_path.default.join(options.appPath, "dist", "scripts", "launch-helper.ps1")
	};
}
async function assertHelperRuntimeFiles(paths) {
	for (const filePath of [paths.helperScriptPath, paths.launcherScriptPath]) {
		if (!node_path.default.isAbsolute(filePath)) throw helperFileError();
		try {
			await (0, node_fs_promises.access)(filePath);
		} catch {
			throw helperFileError();
		}
	}
}
function helperFileError() {
	return new AppErrorException(createAppError({
		code: "HELPER_UNAVAILABLE",
		messageKey: "errors.helper.filesMissing",
		retryable: false
	}));
}
async function createHelperSession(userDataPath, appVersion) {
	const sessionDirectory = node_path.default.join(userDataPath, HELPER_SESSION_DIRECTORY_NAME);
	await (0, node_fs_promises.mkdir)(sessionDirectory, {
		recursive: true,
		mode: 448
	});
	const token = (0, node_crypto.randomBytes)(32).toString("base64url");
	const pipeName = `${HELPER_PIPE_PREFIX}${(0, node_crypto.randomBytes)(16).toString("hex")}`;
	const fileName = `session-${(0, node_crypto.randomBytes)(16).toString("hex")}.json`;
	const filePath = node_path.default.join(sessionDirectory, fileName);
	const createdAt = /* @__PURE__ */ new Date();
	const expiresAt = new Date(createdAt.getTime() + 3e5);
	const session = HelperSessionSchema.parse({
		version: 1,
		protocol: 1,
		pipeName,
		token,
		createdAt: createdAt.toISOString(),
		expiresAt: expiresAt.toISOString(),
		appVersion
	});
	await (0, node_fs_promises.writeFile)(filePath, JSON.stringify(session), {
		encoding: "utf8",
		mode: 384,
		flag: "wx"
	});
	return {
		session,
		filePath
	};
}
async function removeHelperSessionFile(filePath) {
	await (0, node_fs_promises.rm)(filePath, { force: true }).catch(() => void 0);
}
/**
* A execução externa usa `execFile` com array de argumentos; o único ponto de
* elevação é o script fixo launch-helper.ps1. Nenhum dado do usuário entra nele.
*/
function resolveWindowsPowerShell() {
	return node_path.default.join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
}
async function launchElevatedHelper(options) {
	await new Promise((resolve, reject) => {
		(0, node_child_process.execFile)(resolveWindowsPowerShell(), [
			"-NoProfile",
			"-NonInteractive",
			"-ExecutionPolicy",
			"Bypass",
			"-File",
			options.launcherScriptPath,
			"-HelperExe",
			options.helperExecutablePath,
			"-HelperScript",
			options.helperScriptPath,
			"-SessionFile",
			options.sessionFilePath
		], {
			windowsHide: true,
			timeout: 12e4,
			maxBuffer: 65536,
			encoding: "utf8"
		}, (error) => {
			if (!error) {
				resolve();
				return;
			}
			if (error.killed) {
				reject(new AppErrorException(createAppError({
					code: "HELPER_UNAVAILABLE",
					messageKey: "errors.helper.launchTimedOut",
					retryable: true
				})));
				return;
			}
			if (error.code === 5) {
				reject(new AppErrorException(createAppError({
					code: "UAC_CANCELLED",
					messageKey: "errors.helper.uacCancelled",
					retryable: true
				})));
				return;
			}
			reject(new AppErrorException(createAppError({
				code: "HELPER_UNAVAILABLE",
				messageKey: "errors.helper.launchFailed",
				retryable: true
			})));
		});
	});
}
