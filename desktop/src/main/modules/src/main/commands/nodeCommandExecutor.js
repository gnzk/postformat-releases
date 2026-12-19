// src/main/commands/nodeCommandExecutor.ts
/**
* Resolve binários a partir do diretório do sistema, nunca do PATH/CWD. Isso
* impede que um `powershell.exe`/`reg.exe` plantado no diretório atual seja
* executado, especialmente no helper elevado.
*/
function resolveTrustedExecutable(executable) {
	const windowsDirectory = process.env["SystemRoot"] ?? "C:\\Windows";
	if (executable === "powershell.exe") return node_path.default.win32.join(windowsDirectory, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
	if (executable === "winget.exe") {
		const localAppData = process.env["LOCALAPPDATA"];
		return localAppData ? node_path.default.win32.join(localAppData, "Microsoft", "WindowsApps", "winget.exe") : executable;
	}
	return node_path.default.win32.join(windowsDirectory, "System32", executable);
}
function simulatedResult(request) {
	return {
		executable: request.executable,
		mode: "simulation",
		dryRun: true,
		exitCode: 0,
		stdout: "",
		stderr: "",
		durationMs: 0,
		timedOut: false
	};
}
function spawnFailure() {
	return new AppErrorException(createAppError({
		code: "IO",
		messageKey: "errors.command.spawnFailed",
		retryable: true
	}));
}
function runReal(request) {
	return new Promise((resolve, reject) => {
		const startedAt = Date.now();
		(0, node_child_process.execFile)(resolveTrustedExecutable(request.executable), request.args, {
			windowsHide: true,
			timeout: request.timeoutMs,
			maxBuffer: MAX_COMMAND_OUTPUT_CHARS,
			encoding: "utf8",
			env: {
				...process.env,
				...request.env
			}
		}, (error, stdout, stderr) => {
			const durationMs = Date.now() - startedAt;
			const output = {
				stdout: (stdout ?? "").slice(0, MAX_COMMAND_OUTPUT_CHARS),
				stderr: (stderr ?? "").slice(0, MAX_COMMAND_OUTPUT_CHARS)
			};
			if (!error) {
				resolve({
					executable: request.executable,
					mode: "real",
					dryRun: false,
					exitCode: 0,
					...output,
					durationMs,
					timedOut: false
				});
				return;
			}
			const timedOut = Boolean(error.killed);
			if (typeof error.code === "number" || timedOut) {
				resolve({
					executable: request.executable,
					mode: "real",
					dryRun: false,
					exitCode: typeof error.code === "number" ? error.code : null,
					...output,
					durationMs,
					timedOut
				});
				return;
			}
			reject(spawnFailure());
		});
	});
}
var NodeCommandExecutor = class {
	mode;
	allowElevation;
	constructor(options) {
		this.mode = options.mode;
		this.allowElevation = options.allowElevation === true;
	}
	async run(rawRequest) {
		const parsed = CommandRequestSchema.safeParse(rawRequest);
		if (!parsed.success) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.command.invalidRequest",
			retryable: false
		}));
		const request = parsed.data;
		if (isForbiddenExecutable(request.executable)) throw new AppErrorException(createAppError({
			code: "BLOCKED",
			messageKey: "errors.command.blockedExecutable",
			retryable: false
		}));
		if (this.mode === "simulation") return simulatedResult(request);
		if (request.requiresElevation && !this.allowElevation) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.command.elevationRequired",
			retryable: false
		}));
		return runReal(request);
	}
};
