// src/main/programs/wingetService.ts
var INSTALL_ARGS = (packageId, action) => [
	action,
	"--id",
	packageId,
	"-e",
	"--silent",
	...action === "uninstall" ? [] : ["--accept-package-agreements"],
	"--accept-source-agreements",
	"--disable-interactivity"
];
var REGISTRY_SCRIPT = [
	"[Console]::OutputEncoding=[System.Text.Encoding]::UTF8",
	"$ProgressPreference='SilentlyContinue'",
	"$paths=@('HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*')",
	"Get-ItemProperty $paths -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -and -not $_.SystemComponent } | Select-Object DisplayName,Publisher,DisplayVersion,InstallDate,EstimatedSize | ConvertTo-Json -Compress -Depth 3"
].join("; ");
function wingetError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function safeJson$3(stdout) {
	try {
		return JSON.parse(stdout.trim());
	} catch {
		return null;
	}
}
var DefaultWingetService = class {
	executor;
	logger;
	clock;
	jobs = /* @__PURE__ */ new Map();
	installedCache = null;
	upgradesCache = null;
	wingetListCache = null;
	knownUpgradeIds = /* @__PURE__ */ new Set();
	knownInstalledWingetIds = /* @__PURE__ */ new Set();
	constructor(options) {
		this.executor = options.executor;
		this.logger = options.logger;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async getStatus() {
		const executablePath = process.env["LOCALAPPDATA"] ? node_path.default.join(process.env["LOCALAPPDATA"], "Microsoft", "WindowsApps", "winget.exe") : null;
		let appInstallerPresent = false;
		if (executablePath) try {
			appInstallerPresent = (await (0, node_fs_promises.stat)(executablePath)).isFile();
		} catch {
			appInstallerPresent = false;
		}
		try {
			const result = await this.executor.run({
				executable: "winget.exe",
				args: ["--version"],
				purpose: "winget.status",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: true,
				env: {}
			});
			const version = result.exitCode === 0 ? result.stdout.trim().slice(0, 80) : null;
			const available = result.exitCode === 0 && Boolean(version);
			if (!available) this.logger?.warn("winget.status_unavailable");
			return AppInstallerStatusSchema.parse({
				wingetAvailable: available,
				appInstallerPresent: appInstallerPresent || available,
				wingetVersion: version || null,
				messageKey: available ? "winget.status.ready" : "winget.status.missing"
			});
		} catch {
			return AppInstallerStatusSchema.parse({
				wingetAvailable: false,
				appInstallerPresent,
				wingetVersion: null,
				messageKey: "winget.status.missing"
			});
		}
	}
	async ensureAppInstaller() {
		return this.getStatus();
	}
	async getCatalog() {
		return {
			packages: WINGET_PACKAGES,
			collections: PROGRAM_COLLECTIONS
		};
	}
	async getInstalled(force = false) {
		if (!force && this.installedCache && this.installedCache.expiresAt > Date.now()) return this.installedCache.value;
		const request = {
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				REGISTRY_SCRIPT
			],
			purpose: "winget.installed.registry",
			requiresElevation: false,
			timeoutMs: 6e4,
			sensitiveOutput: true,
			env: {}
		};
		try {
			const result = await this.executor.run(request);
			if (result.exitCode !== 0) throw new Error("registry query failed");
			const programs = parseInstalledPrograms(safeJson$3(result.stdout));
			const wingetNames = await this.getWingetListMap();
			const merged = wingetNames ? programs.map((program) => {
				const wingetId = wingetNames.get(normalizeProgramName(program.displayName));
				return wingetId ? {
					...program,
					wingetId
				} : program;
			}) : programs;
			this.knownInstalledWingetIds = new Set(merged.map((program) => program.wingetId).filter((id) => id !== null));
			this.installedCache = {
				value: merged,
				expiresAt: Date.now() + 3e5
			};
			return merged;
		} catch {
			throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.winget.installedFailed",
				retryable: true
			}));
		}
	}
	async getUpgrades() {
		if (this.upgradesCache && this.upgradesCache.expiresAt > Date.now()) return this.upgradesCache.value;
		try {
			const result = await this.executor.run({
				executable: "winget.exe",
				args: [
					"upgrade",
					"--include-unknown",
					"--accept-source-agreements",
					"--disable-interactivity"
				],
				purpose: "winget.upgrades",
				requiresElevation: false,
				timeoutMs: 12e4,
				sensitiveOutput: true,
				env: {}
			});
			const entries = result.exitCode === 0 ? parseWingetUpgradeOutput(result.stdout) : [];
			this.upgradesCache = {
				value: entries,
				expiresAt: Date.now() + 3e5
			};
			this.knownUpgradeIds = new Set(entries.map((entry) => entry.packageId));
			return entries;
		} catch {
			this.logger?.warn("winget.upgrades_failed");
			return [];
		}
	}
	async startInstall(packageIds) {
		const ids = this.validatePackageIds(packageIds, "install");
		return this.createJob("install", ids);
	}
	async startUpgrade(packageIds) {
		const ids = this.validatePackageIds(packageIds, "upgrade");
		return this.createJob("upgrade", ids);
	}
	async startUninstall(packageIds) {
		const request = WingetActionRequestSchema.parse({ packageIds: [...packageIds] });
		const unique = [...new Set(request.packageIds)];
		if (unique.length !== request.packageIds.length) throw wingetError("VALIDATION", "errors.winget.duplicatePackage");
		if (this.knownInstalledWingetIds.size === 0) await this.getInstalled(true);
		if (unique.filter((id) => !this.knownInstalledWingetIds.has(id)).length > 0) throw wingetError("BLOCKED", "errors.winget.packageNotInstalled");
		return this.createJob("uninstall", unique);
	}
	async getJob(jobId) {
		const internal = this.jobs.get(jobId);
		return internal ? WingetJobSchema.parse(internal.job) : null;
	}
	async cancel(jobId) {
		const internal = this.jobs.get(jobId);
		if (!internal) throw wingetError("NOT_FOUND", "errors.winget.jobNotFound");
		if (internal.job.status !== "queued" && internal.job.status !== "running") return;
		internal.cancelRequested = true;
		internal.job = {
			...internal.job,
			updatedAt: this.nowIso()
		};
	}
	async waitForJob(jobId, timeoutMs = 18e5) {
		const startedAt = Date.now();
		for (;;) {
			const job = await this.getJob(jobId);
			if (!job) throw wingetError("NOT_FOUND", "errors.winget.jobNotFound");
			if ([
				"succeeded",
				"failed",
				"partial",
				"cancelled"
			].includes(job.status)) return job;
			if (Date.now() - startedAt > timeoutMs) throw wingetError("VALIDATION", "errors.winget.jobTimeout");
			await new Promise((resolve) => setTimeout(resolve, 700));
		}
	}
	async getWingetListMap() {
		if (this.wingetListCache && this.wingetListCache.expiresAt > Date.now()) return this.wingetListCache.value;
		try {
			const result = await this.executor.run({
				executable: "winget.exe",
				args: [
					"list",
					"--accept-source-agreements",
					"--disable-interactivity"
				],
				purpose: "winget.list",
				requiresElevation: false,
				timeoutMs: 12e4,
				sensitiveOutput: true,
				env: {}
			});
			if (result.exitCode !== 0) return null;
			const map = /* @__PURE__ */ new Map();
			for (const entry of parseWingetListOutput(result.stdout)) {
				const key = normalizeProgramName(entry.displayName);
				if (key && !map.has(key)) map.set(key, entry.packageId);
			}
			this.wingetListCache = {
				value: map,
				expiresAt: Date.now() + 3e5
			};
			return map;
		} catch {
			this.logger?.warn("winget.list_failed");
			return null;
		}
	}
	validatePackageIds(packageIds, action) {
		const request = WingetActionRequestSchema.parse({ packageIds: [...packageIds] });
		const unique = [...new Set(request.packageIds)];
		if (unique.filter((id) => !isCatalogPackageId(id) && (action === "install" || !this.knownUpgradeIds.has(id))).length > 0) throw wingetError("BLOCKED", "errors.winget.packageNotAllowed");
		return unique;
	}
	createJob(action, packageIds) {
		const now = this.nowIso();
		const job = WingetJobSchema.parse({
			id: (0, node_crypto.randomUUID)(),
			action,
			status: "queued",
			packages: packageIds.map((packageId) => ({
				packageId,
				status: "queued",
				attempts: 0
			})),
			overallPercent: 0,
			startedAt: now,
			updatedAt: now
		});
		this.jobs.set(job.id, {
			job,
			cancelRequested: false
		});
		this.runJob(job.id, action);
		return { jobId: job.id };
	}
	async runJob(jobId, action) {
		const internal = this.jobs.get(jobId);
		if (!internal) return;
		internal.job = {
			...internal.job,
			status: "running",
			updatedAt: this.nowIso()
		};
		const total = internal.job.packages.length;
		let succeeded = 0;
		let failed = 0;
		for (const [index, packageState] of internal.job.packages.entries()) {
			if (internal.cancelRequested) {
				internal.job = {
					...internal.job,
					packages: internal.job.packages.map((pkg) => pkg.status === "queued" ? {
						...pkg,
						status: "cancelled"
					} : pkg),
					updatedAt: this.nowIso()
				};
				break;
			}
			internal.job = {
				...internal.job,
				packages: internal.job.packages.map((pkg) => pkg.packageId === packageState.packageId ? {
					...pkg,
					status: "running",
					attempts: pkg.attempts + 1
				} : pkg),
				updatedAt: this.nowIso()
			};
			try {
				const success = (await this.executor.run({
					executable: "winget.exe",
					args: INSTALL_ARGS(packageState.packageId, action),
					purpose: `winget.${action}`,
					requiresElevation: false,
					timeoutMs: 6e5,
					sensitiveOutput: true,
					env: {}
				})).exitCode === 0;
				if (success) succeeded += 1;
				else failed += 1;
				internal.job = {
					...internal.job,
					packages: internal.job.packages.map((pkg) => pkg.packageId === packageState.packageId ? {
						...pkg,
						status: success ? "succeeded" : "failed",
						...success ? {} : { error: {
							code: "IO",
							messageKey: "errors.winget.packageFailed",
							params: { packageId: packageState.packageId },
							retryable: true
						} }
					} : pkg),
					overallPercent: Math.round((index + 1) / total * 100),
					updatedAt: this.nowIso()
				};
			} catch {
				failed += 1;
				internal.job = {
					...internal.job,
					packages: internal.job.packages.map((pkg) => pkg.packageId === packageState.packageId ? {
						...pkg,
						status: "failed",
						error: {
							code: "IO",
							messageKey: "errors.winget.packageFailed",
							params: { packageId: packageState.packageId },
							retryable: true
						}
					} : pkg),
					overallPercent: Math.round((index + 1) / total * 100),
					updatedAt: this.nowIso()
				};
			}
		}
		const status = internal.cancelRequested ? "cancelled" : failed === 0 ? "succeeded" : succeeded === 0 ? "failed" : "partial";
		internal.job = {
			...internal.job,
			status,
			overallPercent: status === "cancelled" ? internal.job.overallPercent : 100,
			updatedAt: this.nowIso(),
			completedAt: this.nowIso()
		};
		if (action === "uninstall") {
			this.installedCache = null;
			this.wingetListCache = null;
		}
		this.logger?.info("winget.job_finished", {
			action,
			status
		});
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
};
