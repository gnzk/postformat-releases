// src/main/backup/backupService.ts
var SUPPORTED_SETTINGS = /* @__PURE__ */ new Set([
	"gitconfig",
	"vscode",
	"browser-favorites"
]);
var UNSUPPORTED_SETTINGS_WARNING = {
	wallpaper: "backup.warning.categoryWallpaper",
	theme: "backup.warning.categoryTheme",
	explorer: "backup.warning.categoryExplorer",
	"startup-apps": "backup.warning.categoryStartup",
	taskbar: "backup.warning.categoryTaskbar",
	"winget-export": "backup.warning.categoryWingetExport",
	"wifi-profiles": "backup.warning.categoryWifi"
};
var PRESETS = [
	{
		id: "quick",
		nameKey: "backup.preset.quick.name",
		descriptionKey: "backup.preset.quick.description"
	},
	{
		id: "full",
		nameKey: "backup.preset.full.name",
		descriptionKey: "backup.preset.full.description"
	},
	{
		id: "games",
		nameKey: "backup.preset.games.name",
		descriptionKey: "backup.preset.games.description"
	},
	{
		id: "custom",
		nameKey: "backup.preset.custom.name",
		descriptionKey: "backup.preset.custom.description"
	}
];
function backupError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: false
	}));
}
function normalized(value) {
	return node_path.default.resolve(value).replace(/[\\/]+$/, "").toLowerCase();
}
function isInside(candidate, parent) {
	const relative = node_path.default.relative(parent, candidate);
	return relative === "" || !relative.startsWith("..") && !node_path.default.isAbsolute(relative);
}
function safeSegments(sourcePath) {
	const parsed = node_path.default.win32.parse(sourcePath);
	return [
		parsed.root.replace(/[^A-Za-z0-9]/g, "") || "drive",
		...parsed.dir.slice(parsed.root.length).split(/[\\/]+/).filter(Boolean).map((segment) => segment.replace(/[^A-Za-z0-9._ -]+/g, "_")).filter((segment) => segment && segment !== "." && segment !== ".."),
		parsed.base.replace(/[^A-Za-z0-9._ -]+/g, "_")
	];
}
function restoreRelativePathFor(sourcePath) {
	return node_path.default.join(...safeSegments(sourcePath));
}
async function freeBytesFor(targetPath) {
	let current = node_path.default.resolve(targetPath);
	for (let attempt = 0; attempt < 30; attempt += 1) {
		try {
			if ((await (0, node_fs_promises.lstat)(current)).isDirectory()) {
				const stats = await (0, node_fs_promises.statfs)(current);
				return Number(stats.bavail) * Number(stats.bsize);
			}
		} catch {}
		const parent = node_path.default.dirname(current);
		if (parent === current) break;
		current = parent;
	}
	return null;
}
var DefaultBackupService = class {
	store;
	appVersion;
	saves;
	clock;
	logger;
	jobs = /* @__PURE__ */ new Map();
	constructor(options) {
		this.store = new BackupStore(options.userDataPath);
		this.appVersion = options.appVersion;
		this.saves = options.saves;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async getPresets() {
		return PRESETS.map((preset) => BackupPresetSchema.parse(preset));
	}
	async preview(rawRequest) {
		const request = BackupPreviewRequestSchema.parse(rawRequest);
		const destinationRoot = backupRootFor(request.destination.path);
		const collected = await this.collectRoots(request.selection);
		const warnings = [...collected.warnings];
		if (collected.roots.length === 0) warnings.push("backup.warning.noSources");
		for (const root of collected.roots) if (isInside(destinationRoot, root.path)) throw backupError("VALIDATION", "errors.backup.destinationInsideSource");
		const scan = await scanRoots(collected.roots, { excludePaths: [destinationRoot] });
		if (scan.longPathCount > 0) warnings.push("backup.warning.longPaths");
		if (scan.limitReached) warnings.push("backup.warning.fileLimit");
		if (scan.skippedCount > 0) warnings.push("backup.warning.blockedFiles");
		const destinationFreeBytes = await freeBytesFor(request.destination.path);
		const requiredBytes = Math.ceil(scan.totalBytes * 1.05);
		const spaceSufficient = destinationFreeBytes === null ? null : destinationFreeBytes >= requiredBytes;
		return BackupPreviewSchema.parse({
			filesCount: scan.files.length,
			totalBytes: scan.totalBytes,
			destinationFreeBytes,
			spaceSufficient,
			longPathCount: scan.longPathCount,
			skippedCount: scan.skippedCount,
			blockedFiles: scan.blocked.slice(0, 200),
			estimatedDurationSec: scan.files.length === 0 ? 0 : Math.max(1, Math.round(scan.totalBytes / 52428800 + scan.files.length * .01)),
			warnings: [...new Set(warnings)].slice(0, 20)
		});
	}
	async start(rawRequest) {
		const request = BackupStartRequestSchema.parse(rawRequest);
		if (request.encryption.enabled && !request.encryption.passphrase) throw backupError("VALIDATION", "errors.backup.passphraseRequired");
		const destinationRoot = backupRootFor(request.destination.path);
		const collected = await this.collectRoots(request.selection);
		for (const root of collected.roots) if (isInside(destinationRoot, root.path)) throw backupError("VALIDATION", "errors.backup.destinationInsideSource");
		const jobId = (0, node_crypto.randomUUID)();
		const backupId = (0, node_crypto.randomUUID)();
		const startedAt = this.nowIso();
		const state = BackupJobStateSchema.parse({
			jobId,
			backupId,
			status: "queued",
			copiedFiles: 0,
			totalFiles: 0,
			copiedBytes: 0,
			totalBytes: 0,
			skippedFiles: 0,
			currentItemKey: "backup.progress.preparing",
			startedAt,
			updatedAt: startedAt
		});
		this.jobs.set(jobId, {
			state,
			cancelRequested: false
		});
		this.runBackup({
			store: this.store,
			jobId,
			backupId,
			request,
			startedAt
		});
		return { jobId };
	}
	async getJob(jobId) {
		const internal = this.jobs.get(jobId);
		return internal ? BackupJobStateSchema.parse(internal.state) : null;
	}
	async cancel(jobId) {
		const internal = this.jobs.get(jobId);
		if (!internal) throw backupError("NOT_FOUND", "errors.backup.jobNotFound");
		if (!["queued", "running"].includes(internal.state.status)) return;
		internal.cancelRequested = true;
		this.updateJob(jobId, {
			currentItemKey: "backup.progress.cancelling",
			updatedAt: this.nowIso()
		});
	}
	async getHistory() {
		return this.store.getHistory();
	}
	async verify(backupId, mode = "sample") {
		const record = await this.store.getRecord(backupId);
		if (!record) throw backupError("NOT_FOUND", "errors.backup.notFound");
		const manifest = await this.store.readManifest(record);
		const candidates = manifest.entries.filter((entry) => entry.status === "copied" || entry.status === "skipped");
		const selected = mode === "full" ? candidates : candidates.filter((_entry, index) => index < 5 || candidates.length <= 25 || index % Math.ceil(candidates.length / 20) === 0);
		let missingFiles = 0;
		let mismatchedFiles = 0;
		let filesChecked = 0;
		for (const entry of selected) {
			const targetPath = node_path.default.join(record.destinationPath, entry.relativePath);
			let exists = false;
			try {
				exists = (await (0, node_fs_promises.lstat)(targetPath)).isFile();
			} catch {
				exists = false;
			}
			if (!exists) {
				missingFiles += 1;
				continue;
			}
			filesChecked += 1;
			if (!manifest.encrypted && entry.sha256) try {
				if (await hashFile$1(targetPath) !== entry.sha256) mismatchedFiles += 1;
			} catch {
				mismatchedFiles += 1;
			}
		}
		const status = missingFiles > 0 || mismatchedFiles > 0 ? "failed" : manifest.encrypted ? "sample" : mode === "full" ? "full" : "sample";
		const result = BackupVerificationResultSchema.parse({
			backupId,
			checkedAt: this.nowIso(),
			algorithm: "sha-256",
			filesChecked,
			missingFiles,
			mismatchedFiles,
			status
		});
		await this.store.setVerification(backupId, status);
		return result;
	}
	async getManifest(backupId) {
		const record = await this.store.getRecord(backupId);
		if (!record) throw backupError("NOT_FOUND", "errors.backup.notFound");
		return this.store.readManifest(record);
	}
	async restore(rawRequest) {
		const request = BackupRestoreRequestSchema.parse(rawRequest);
		const record = await this.store.getRecord(request.backupId);
		if (!record) throw backupError("NOT_FOUND", "errors.backup.notFound");
		const manifest = await this.store.readManifest(record);
		let key = null;
		if (manifest.encrypted) {
			if (!request.passphrase) throw backupError("PERMISSION_DENIED", "errors.backup.passphraseRequired");
			const keyInfo = await this.store.readKeyInfo(record.destinationPath, record.id);
			key = await deriveBackupKey(request.passphrase, keyInfo.kdf);
		}
		const destinationRoot = node_path.default.resolve(request.destinationPath);
		if (isInside(destinationRoot, record.destinationPath)) throw backupError("VALIDATION", "errors.backup.restoreInsideBackup");
		await (0, node_fs_promises.mkdir)(destinationRoot, { recursive: true });
		let filesRestored = 0;
		let filesSkipped = 0;
		let bytesRestored = 0;
		let verified = true;
		for (const entry of manifest.entries) {
			if (entry.status === "blocked") continue;
			const sourcePath = node_path.default.join(record.destinationPath, entry.relativePath);
			const targetPath = node_path.default.join(destinationRoot, restoreRelativePathFor(entry.sourcePath));
			if (entry.relativePath.includes("..") || targetPath.includes("\0")) {
				filesSkipped += 1;
				continue;
			}
			try {
				if (!request.overwrite) try {
					await (0, node_fs_promises.lstat)(targetPath);
					filesSkipped += 1;
					continue;
				} catch {}
				await ensureParentDirectory(targetPath);
				const result = key ? await decryptFileTo(sourcePath, targetPath, key) : await copyFileWithHash(sourcePath, targetPath);
				if (entry.sha256 && result.sha256 !== entry.sha256) verified = false;
				filesRestored += 1;
				bytesRestored += result.bytes;
			} catch {
				filesSkipped += 1;
				verified = false;
			}
		}
		this.logger?.info("backup.restore_finished", {
			filesRestored,
			filesSkipped,
			verified
		});
		return BackupRestoreResultSchema.parse({
			backupId: request.backupId,
			destinationPath: destinationRoot,
			filesRestored,
			filesSkipped,
			bytesRestored,
			verified
		});
	}
	async runBackup(context) {
		const { jobId, backupId, request, startedAt } = context;
		this.updateJob(jobId, {
			status: "running",
			updatedAt: this.nowIso()
		});
		const destinationRoot = backupRootFor(request.destination.path);
		let sourcesCount = 0;
		const manifestEntries = [];
		let copiedFiles = 0;
		let copiedBytes = 0;
		let skippedFiles = 0;
		try {
			const collected = await this.collectRoots(request.selection);
			if (collected.roots.length === 0) throw backupError("VALIDATION", "errors.backup.noSources");
			sourcesCount = collected.roots.length;
			const scan = await scanRoots(collected.roots, { excludePaths: [destinationRoot] });
			this.updateJob(jobId, {
				totalFiles: scan.files.length,
				totalBytes: scan.totalBytes,
				updatedAt: this.nowIso()
			});
			await (0, node_fs_promises.mkdir)(destinationRoot, { recursive: true });
			let key = null;
			let kdf = null;
			if (request.encryption.enabled && request.encryption.passphrase) {
				kdf = createBackupKdf();
				key = await deriveBackupKey(request.encryption.passphrase, kdf);
				await this.store.writeKeyInfo(destinationRoot, backupId, kdf);
			}
			let index = 0;
			const workers = Math.min(request.options.maxConcurrency, Math.max(1, scan.files.length));
			const processNext = async () => {
				for (;;) {
					const internal = this.jobs.get(jobId);
					if (!internal || internal.cancelRequested) return;
					const currentIndex = index;
					index += 1;
					const file = scan.files[currentIndex];
					if (!file) return;
					const relativeBackupPath = key ? `encrypted/${backupId}/${file.rootLabel}/${file.relativePath}.pfenc` : `files/${file.rootLabel}/${file.relativePath}`;
					const targetPath = node_path.default.join(destinationRoot, relativeBackupPath);
					try {
						await ensureParentDirectory(targetPath);
						if (!key && await this.isUnchanged(file.sourcePath, targetPath, file.modifiedAt)) {
							skippedFiles += 1;
							manifestEntries.push({
								sourcePath: file.sourcePath,
								relativePath: relativeBackupPath.split(node_path.default.sep).join("/"),
								sizeBytes: file.sizeBytes,
								modifiedAt: file.modifiedAt,
								sha256: null,
								status: "skipped"
							});
						} else {
							const result = key !== null ? await encryptFileTo(file.sourcePath, targetPath, key) : await copyFileWithHash(file.sourcePath, targetPath);
							if (request.options.preserveTimestamps && file.modifiedAt) {
								const date = new Date(file.modifiedAt);
								await (0, node_fs_promises.utimes)(targetPath, date, date).catch(() => void 0);
							}
							manifestEntries.push({
								sourcePath: file.sourcePath,
								relativePath: relativeBackupPath.split(node_path.default.sep).join("/"),
								sizeBytes: file.sizeBytes,
								modifiedAt: file.modifiedAt,
								sha256: result.sha256,
								status: "copied"
							});
							copiedFiles += 1;
							copiedBytes += "plainBytes" in result ? result.plainBytes : result.bytes;
						}
					} catch {
						skippedFiles += 1;
						manifestEntries.push({
							sourcePath: file.sourcePath,
							relativePath: relativeBackupPath.split(node_path.default.sep).join("/"),
							sizeBytes: file.sizeBytes,
							modifiedAt: file.modifiedAt,
							sha256: null,
							status: "blocked"
						});
					}
					this.updateJob(jobId, {
						copiedFiles,
						copiedBytes,
						skippedFiles,
						currentItemKey: "backup.progress.copying",
						updatedAt: this.nowIso()
					});
				}
			};
			await Promise.all(Array.from({ length: workers }, () => processNext()));
			const cancelled = this.jobs.get(jobId)?.cancelRequested === true;
			const manifest = BackupManifestSchema.parse({
				schemaVersion: 1,
				backupId,
				appVersion: this.appVersion,
				createdAt: this.nowIso(),
				entries: manifestEntries,
				totalBytes: copiedBytes,
				copiedFiles,
				skippedFiles,
				encrypted: Boolean(key)
			});
			await this.store.writeManifest(destinationRoot, manifest);
			const finishedAt = this.nowIso();
			const status = cancelled ? "cancelled" : "succeeded";
			const record = BackupRecordSchema.parse({
				id: backupId,
				createdAt: startedAt,
				finishedAt,
				profileId: "custom",
				destinationPath: destinationRoot,
				sourcePathCount: sourcesCount,
				filesCount: copiedFiles,
				totalBytes: copiedBytes,
				encrypted: Boolean(key),
				verification: "not-run",
				status,
				...cancelled ? { errorKey: "backup.cancelled" } : {}
			});
			await this.store.addRecord(record);
			this.updateJob(jobId, {
				status,
				currentItemKey: cancelled ? "backup.progress.cancelled" : "backup.progress.done",
				finishedAt,
				updatedAt: finishedAt
			});
			this.logger?.info("backup.finished", {
				files: copiedFiles,
				skipped: skippedFiles,
				encrypted: Boolean(key),
				status
			});
		} catch (cause) {
			const finishedAt = this.nowIso();
			const messageKey = cause instanceof AppErrorException ? cause.appError.messageKey : "errors.backup.failed";
			try {
				await this.store.addRecord(BackupRecordSchema.parse({
					id: backupId,
					createdAt: startedAt,
					finishedAt,
					profileId: "custom",
					destinationPath: destinationRoot,
					sourcePathCount: sourcesCount,
					filesCount: copiedFiles,
					totalBytes: copiedBytes,
					encrypted: request.encryption.enabled,
					verification: "not-run",
					status: "failed",
					errorKey: messageKey
				}));
			} catch {}
			this.updateJob(jobId, {
				status: "failed",
				error: {
					code: cause instanceof AppErrorException ? cause.appError.code : "IO",
					messageKey,
					params: {},
					retryable: true
				},
				finishedAt,
				updatedAt: finishedAt
			});
			this.logger?.warn("backup.failed", { errorCode: messageKey });
		}
	}
	async collectRoots(selection) {
		const roots = [];
		const warnings = [];
		const seen = /* @__PURE__ */ new Set();
		const addRoot = (rootPath, label) => {
			const key = normalized(rootPath);
			if (seen.has(key)) return;
			seen.add(key);
			roots.push(label ? {
				path: rootPath,
				label
			} : { path: rootPath });
		};
		for (const includePath of selection.includePaths) addRoot(includePath);
		if (selection.includeSaves && selection.gameIds.length > 0 && this.saves) try {
			const discovered = await this.saves.detectForGames(selection.gameIds);
			for (const save of discovered) for (const location of save.locations) if (location.exists) addRoot(location.path);
		} catch {
			warnings.push("backup.warning.savesUnavailable");
		}
		const home = node_os.default.homedir();
		const appData = process.env["APPDATA"];
		const localAppData = process.env["LOCALAPPDATA"];
		for (const category of selection.settingsCategories) {
			if (!SUPPORTED_SETTINGS.has(category)) {
				const key = UNSUPPORTED_SETTINGS_WARNING[category];
				if (key) warnings.push(key);
				continue;
			}
			if (category === "gitconfig") addRoot(node_path.default.join(home, ".gitconfig"));
			else if (category === "vscode" && appData) addRoot(node_path.default.join(appData, "Code", "User"));
			else if (category === "browser-favorites" && localAppData) {
				addRoot(node_path.default.join(localAppData, "Microsoft", "Edge", "User Data", "Default", "Bookmarks"));
				addRoot(node_path.default.join(localAppData, "Google", "Chrome", "User Data", "Default", "Bookmarks"));
			}
		}
		return {
			roots,
			warnings
		};
	}
	async isUnchanged(sourcePath, targetPath, sourceModifiedAt) {
		try {
			const [sourceInfo, targetInfo] = await Promise.all([(0, node_fs_promises.lstat)(sourcePath), (0, node_fs_promises.lstat)(targetPath)]);
			if (!targetInfo.isFile() || sourceInfo.size !== targetInfo.size) return false;
			if (!sourceModifiedAt) return false;
			return Math.abs(new Date(sourceModifiedAt).getTime() - targetInfo.mtime.getTime()) < 2e3;
		} catch {
			return false;
		}
	}
	updateJob(jobId, patch) {
		const internal = this.jobs.get(jobId);
		if (!internal) return;
		internal.state = BackupJobStateSchema.parse({
			...internal.state,
			...patch,
			updatedAt: patch.updatedAt ?? this.nowIso()
		});
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
};
var NavItemIdSchema = zod.z.enum([
	"home",
	"optimize",
	"health",
	"games",
	"network",
	"programs",
	"drivers",
	"backup",
	"restore",
	"tools",
	"vault",
	"profile",
	"customize",
	"news",
	"settings"
]);
NavItemIdSchema.options;
var DEFAULT_NAV_ORDER = [
	"home",
	"optimize",
	"health",
	"games",
	"network",
	"programs",
	"drivers",
	"backup",
	"restore",
	"tools",
	"vault",
	"profile",
	"customize",
	"news",
	"settings"
];
var SidebarPositionSchema = zod.z.enum([
	"left",
	"right",
	"top",
	"icons"
]);
var ThemePreferenceSchema = zod.z.enum([
	"light",
	"dark",
	"system",
	"time-based"
]);
var GradientSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	colors: zod.z.array(HexColorSchema).min(2).max(3).prefault(["#8B5CF6", "#22D3EE"]),
	angle: zod.z.number().int().min(0).max(360).prefault(135),
	animated: zod.z.boolean().prefault(false),
	animationSpeedSec: zod.z.number().min(4).max(120).prefault(24)
});
var TimeOfDaySchema = zod.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido (HH:mm)");
var TimeBasedThemeSettingsSchema = zod.z.object({
	lightFrom: TimeOfDaySchema.prefault("07:00"),
	darkFrom: TimeOfDaySchema.prefault("19:00")
});
var ThemeSettingsSchema = zod.z.object({
	presetId: ThemePresetIdSchema.prefault(DEFAULT_THEME_PRESET_ID),
	mode: ThemePreferenceSchema.prefault("dark"),
	customThemeName: createUserTextSchema(60).prefault(""),
	customTokens: ThemeTokensSchema.nullable().prefault(null),
	syncWithWindowsAccent: zod.z.boolean().prefault(false),
	derivePaletteFromWallpaper: zod.z.boolean().prefault(false),
	gradient: GradientSettingsSchema.prefault({}),
	timeWindow: TimeBasedThemeSettingsSchema.prefault({})
});
var BackgroundKindSchema = zod.z.enum([
	"solid",
	"gradient",
	"image",
	"windows-wallpaper",
	"animated"
]);
var AnimatedBackgroundEffectSchema = zod.z.enum([
	"particles",
	"aurora",
	"neon-grid",
	"waves",
	"stars",
	"digital-rain",
	"none"
]);
var BackgroundFpsLimitSchema = zod.z.union([
	zod.z.literal(30),
	zod.z.literal(60),
	zod.z.literal(120)
]);
var BackgroundSettingsSchema = zod.z.object({
	kind: BackgroundKindSchema.prefault("gradient"),
	/** Caminho local escolhido pelo usuário; nunca uma URL remota. */
	imagePath: WindowsAbsolutePathSchema.nullable().prefault(null),
	animatedEffect: AnimatedBackgroundEffectSchema.prefault("aurora"),
	effectIntensity: zod.z.number().min(0).max(1).prefault(.45),
	effectSpeed: zod.z.number().min(.2).max(3).prefault(1),
	blur: zod.z.number().min(0).max(60).prefault(12),
	brightness: zod.z.number().min(.2).max(2).prefault(1),
	opacity: zod.z.number().min(0).max(1).prefault(.85),
	glass: zod.z.number().min(0).max(1).prefault(.35),
	grain: zod.z.number().min(0).max(1).prefault(.04),
	vignette: zod.z.number().min(0).max(1).prefault(.25),
	parallax: zod.z.boolean().prefault(true),
	cursorGlow: zod.z.boolean().prefault(false),
	particlesReactToMouse: zod.z.boolean().prefault(true),
	fpsLimit: BackgroundFpsLimitSchema.prefault(60),
	economyOnBattery: zod.z.boolean().prefault(true)
});
zod.z.object({
	source: zod.z.enum(["image", "windows-wallpaper"]),
	primary: HexColorSchema,
	secondary: HexColorSchema,
	accent: HexColorSchema,
	background: HexColorSchema,
	surface: HexColorSchema,
	text: HexColorSchema
}).strict();
zod.z.object({
	sourcePath: WindowsAbsolutePathSchema,
	assetUrl: zod.z.string().max(2048).url().refine((value) => value.startsWith("postformat-asset://"), "Protocolo de asset inválido"),
	fileName: zod.z.string().min(1).max(260),
	mimeType: zod.z.enum([
		"image/png",
		"image/jpeg",
		"image/webp"
	]),
	widthPx: zod.z.number().int().positive(),
	heightPx: zod.z.number().int().positive()
}).strict();
var DensitySchema = zod.z.enum([
	"compact",
	"comfortable",
	"spacious"
]);
var IconStyleSchema = zod.z.enum([
	"outline",
	"filled",
	"duotone"
]);
var TypographySettingsSchema = zod.z.object({
	fontFamily: FontFamilyIdSchema.prefault("inter"),
	headingFontFamily: FontFamilyIdSchema.prefault("space-grotesk"),
	fontScale: zod.z.number().int().min(80).max(130).prefault(100),
	cornerRadius: zod.z.number().int().min(0).max(32).prefault(16),
	pillButtons: zod.z.boolean().prefault(false),
	borderWidth: zod.z.number().int().min(0).max(4).prefault(1),
	shadowIntensity: zod.z.number().min(0).max(1).prefault(.4),
	neonIntensity: zod.z.number().min(0).max(1).prefault(.55),
	letterSpacing: zod.z.number().min(-.05).max(.15).prefault(0),
	lineHeight: zod.z.number().min(1.2).max(2).prefault(1.5),
	density: DensitySchema.prefault("comfortable"),
	iconStyle: IconStyleSchema.prefault("outline")
});
var DashboardPresetIdSchema = zod.z.enum([
	"gamer",
	"minimalist",
	"technical",
	"simple",
	"custom"
]);
var DashboardWidgetTypeSchema = zod.z.enum([
	"score",
	"hardware",
	"ping",
	"last-backup",
	"applied-tweaks",
	"health",
	"shortcuts",
	"clock",
	"notes",
	"game-status",
	"mascot",
	"catalog"
]);
var DashboardWidgetSchema = zod.z.object({
	instanceId: zod.z.string().min(2).max(40).regex(/^[a-z0-9][a-z0-9-]*$/, "ID de instância inválido"),
	type: DashboardWidgetTypeSchema,
	x: zod.z.number().int().min(0).max(11).prefault(0),
	y: zod.z.number().int().min(0).max(100).prefault(0),
	width: zod.z.number().int().min(2).max(12).prefault(4),
	height: zod.z.number().int().min(2).max(10).prefault(3),
	visible: zod.z.boolean().prefault(true)
});
var DashboardSettingsSchema = zod.z.object({
	presetId: DashboardPresetIdSchema.prefault("gamer"),
	editable: zod.z.boolean().prefault(true),
	layout: zod.z.array(DashboardWidgetSchema).max(30).prefault([
		{
			instanceId: "score-main",
			type: "score",
			x: 0,
			y: 0,
			width: 4,
			height: 3
		},
		{
			instanceId: "health-main",
			type: "health",
			x: 4,
			y: 0,
			width: 4,
			height: 3
		},
		{
			instanceId: "backup-main",
			type: "last-backup",
			x: 8,
			y: 0,
			width: 4,
			height: 3
		},
		{
			instanceId: "mascot-main",
			type: "mascot",
			x: 0,
			y: 3,
			width: 4,
			height: 4
		},
		{
			instanceId: "ping-main",
			type: "ping",
			x: 4,
			y: 3,
			width: 4,
			height: 4
		},
		{
			instanceId: "clock-main",
			type: "clock",
			x: 8,
			y: 3,
			width: 4,
			height: 2
		}
	])
}).superRefine((dashboard, context) => {
	const seen = /* @__PURE__ */ new Set();
	for (const widget of dashboard.layout) {
		if (seen.has(widget.instanceId)) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: "Widget duplicado no dashboard",
			path: ["layout"]
		});
		seen.add(widget.instanceId);
		if (widget.x + widget.width > 12) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: "Widget ultrapassa as 12 colunas",
			path: ["layout"]
		});
		if (widget.y + widget.height > 100) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: "Widget fora dos limites verticais",
			path: ["layout"]
		});
	}
});
var TraySettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	minimizeToTray: zod.z.boolean().prefault(true),
	closeToTray: zod.z.boolean().prefault(false),
	startMinimized: zod.z.boolean().prefault(false)
});
var LayoutSettingsSchema = zod.z.object({
	sidebarPosition: SidebarPositionSchema.prefault("left"),
	sidebarCompact: zod.z.boolean().prefault(false),
	navOrder: zod.z.array(NavItemIdSchema).min(1).max(15).refine((items) => new Set(items).size === items.length, "Itens de navegação duplicados").prefault(DEFAULT_NAV_ORDER),
	hiddenNavItems: zod.z.array(NavItemIdSchema).max(15).prefault([]),
	dashboard: DashboardSettingsSchema.prefault({}),
	focusMode: zod.z.boolean().prefault(false),
	tray: TraySettingsSchema.prefault({})
});
var AnimationIntensitySchema = zod.z.enum([
	"off",
	"reduced",
	"normal",
	"exaggerated"
]);
var TransitionStyleSchema = zod.z.enum([
	"fade",
	"slide",
	"zoom",
	"blur"
]);
var SpringStyleSchema = zod.z.enum([
	"soft",
	"elastic",
	"snappy"
]);
var CompletionAnimationSchema = zod.z.enum([
	"confetti",
	"fireworks",
	"glow",
	"none"
]);
var SplashSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(true),
	style: zod.z.enum([
		"logo",
		"mascot",
		"minimal"
	]).prefault("mascot"),
	durationMs: zod.z.number().int().min(400).max(8e3).prefault(1600)
});
var SoundSettingsSchema = zod.z.object({
	enabled: zod.z.boolean().prefault(false),
	volume: zod.z.number().min(0).max(1).prefault(.4),
	pack: zod.z.enum([
		"soft",
		"digital",
		"none"
	]).prefault("soft")
});
var AnimationSettingsSchema = zod.z.object({
	intensity: AnimationIntensitySchema.prefault("normal"),
	transition: TransitionStyleSchema.prefault("fade"),
	spring: SpringStyleSchema.prefault("soft"),
	splash: SplashSettingsSchema.prefault({}),
	completionAnimation: CompletionAnimationSchema.prefault("confetti"),
	sounds: SoundSettingsSchema.prefault({}),
	ripple: zod.z.boolean().prefault(true),
	elasticSwitches: zod.z.boolean().prefault(true),
	tiltCards: zod.z.boolean().prefault(true),
	animatedCounters: zod.z.boolean().prefault(true),
	respectReducedMotion: zod.z.boolean().prefault(true)
});
var ProfileFrameIdSchema = zod.z.enum([
	"simple",
	"neon",
	"gold",
	"glitch",
	"flame",
	"holographic"
]);
var AvatarSettingsSchema = zod.z.object({
	source: zod.z.enum([
		"initials",
		"local",
		"discord"
	]).prefault("initials"),
	localPath: WindowsAbsolutePathSchema.nullable().prefault(null),
	initials: zod.z.string().min(1).max(2).regex(/^[\p{L}\p{N}]{1,2}$/u, "Iniciais inválidas").prefault("PF")
});
var BannerSettingsSchema = zod.z.object({
	source: zod.z.enum([
		"none",
		"gradient",
		"local"
	]).prefault("gradient"),
	localPath: WindowsAbsolutePathSchema.nullable().prefault(null),
	colors: zod.z.array(HexColorSchema).length(2).prefault(["#8B5CF6", "#22D3EE"])
});
var ProfileCardSettingsSchema = zod.z.object({
	showLevel: zod.z.boolean().prefault(true),
	showAchievements: zod.z.boolean().prefault(true),
	showHardware: zod.z.boolean().prefault(false)
});
var IdentitySettingsSchema = zod.z.object({
	avatar: AvatarSettingsSchema.prefault({}),
	banner: BannerSettingsSchema.prefault({}),
	frame: ProfileFrameIdSchema.prefault("simple"),
	displayTitle: createUserTextSchema(40).prefault(""),
	welcomePhrase: createUserTextSchema(120).prefault(""),
	pcNickname: createUserTextSchema(40).prefault(""),
	card: ProfileCardSettingsSchema.prefault({})
});
var ColorblindFilterSchema = zod.z.enum([
	"none",
	"protanopia",
	"deuteranopia",
	"tritanopia",
	"grayscale"
]);
var MotionPreferenceSchema = zod.z.enum([
	"system",
	"reduce",
	"full"
]);
var ShortcutActionSchema = zod.z.enum([
	"command-palette",
	"open-settings",
	"start-optimization",
	"start-backup",
	"toggle-sidebar",
	"save-current",
	"emergency-rollback",
	"close-dialog",
	"toggle-mascot"
]);
var ACCELERATOR_KEY_PATTERN = /^(?:[A-Z0-9]|F(?:[1-9]|1[0-2])|Escape|Enter|Tab|Space|Backspace|Delete|Home|End|PageUp|PageDown|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Comma|Period|Slash|Backslash|Minus|Equal|BracketLeft|BracketRight|Semicolon|Quote|Backquote)$/;
var ACCELERATOR_MODIFIERS = /* @__PURE__ */ new Set([
	"Ctrl",
	"Alt",
	"Shift",
	"Meta"
]);
var ACCELERATOR_PUNCTUATION_KEYS = /* @__PURE__ */ new Set([
	",",
	".",
	"/",
	"\\",
	"-",
	"=",
	"[",
	"]",
	";",
	"'",
	"`"
]);
function isValidAccelerator(value) {
	const parts = value.split("+");
	const key = parts.pop();
	if (!key) return false;
	if (!ACCELERATOR_KEY_PATTERN.test(key) && !ACCELERATOR_PUNCTUATION_KEYS.has(key)) return false;
	const modifiers = parts;
	if (new Set(modifiers).size !== modifiers.length) return false;
	if (modifiers.some((modifier) => !ACCELERATOR_MODIFIERS.has(modifier))) return false;
	if (modifiers.length === 0) return key === "Escape" || /^F(?:[1-9]|1[0-2])$/.test(key);
	return true;
}
var AcceleratorSchema = zod.z.string().min(1).max(32).refine(isValidAccelerator, "Atalho inválido");
var AccessibilitySettingsSchema = zod.z.object({
	highContrast: zod.z.boolean().prefault(false),
	colorblindFilter: ColorblindFilterSchema.prefault("none"),
	strongFocus: zod.z.boolean().prefault(true),
	largeText: zod.z.boolean().prefault(false),
	keyboardNavigation: zod.z.boolean().prefault(true),
	motionPreference: MotionPreferenceSchema.prefault("system"),
	shortcuts: zod.z.record(ShortcutActionSchema, AcceleratorSchema).prefault({
		"command-palette": "Ctrl+K",
		"open-settings": "Ctrl+,",
		"start-optimization": "Ctrl+Shift+O",
		"start-backup": "Ctrl+Shift+B",
		"toggle-sidebar": "Ctrl+B",
		"save-current": "Ctrl+S",
		"emergency-rollback": "Ctrl+Alt+Shift+R",
		"close-dialog": "Escape",
		"toggle-mascot": "Ctrl+Shift+M"
	})
});
var AppearanceSettingsSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	theme: ThemeSettingsSchema.prefault({}),
	background: BackgroundSettingsSchema.prefault({}),
	typography: TypographySettingsSchema.prefault({}),
	layout: LayoutSettingsSchema.prefault({}),
	animations: AnimationSettingsSchema.prefault({}),
	identity: IdentitySettingsSchema.prefault({}),
	accessibility: AccessibilitySettingsSchema.prefault({})
});
