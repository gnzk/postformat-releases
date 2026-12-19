// src/main/storage/storageService.ts
var PREVIEW_TTL_MS = 9e5;
var DUPLICATE_TTL_MS = 36e5;
var MAX_DUPLICATE_FILES = 3e4;
var MAX_DUPLICATE_HASH_BYTES = 4 * 1024 ** 3;
var MAX_DUPLICATE_HASH_MS = 12e4;
function storageError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function pathKey(value) {
	return node_path.default.win32.resolve(value).toLowerCase();
}
function isForbiddenDuplicateRoot(rootPath, environment) {
	const resolved = node_path.default.win32.resolve(rootPath);
	if (/^[A-Za-z]:[\\/]?$/.test(resolved)) return true;
	const normalized = pathKey(resolved);
	return [
		environment["SystemRoot"] ?? "C:\\Windows",
		environment["ProgramFiles"],
		environment["ProgramFiles(x86)"],
		environment["ProgramData"]
	].filter((entry) => Boolean(entry)).map(pathKey).some((entry) => normalized === entry || normalized.startsWith(`${entry}\\`));
}
async function measurePath(target, deadline = Number.POSITIVE_INFINITY) {
	const result = {
		bytes: 0,
		files: 0
	};
	async function visit(directory, depth) {
		if (depth > 30 || Date.now() > deadline || result.files > 5e4) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			return;
		}
		for (const entry of entries) {
			if (Date.now() > deadline || result.files > 5e4) return;
			if (entry.isSymbolicLink()) continue;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			try {
				if (entry.isFile()) {
					if (target.filePattern && !target.filePattern.test(entry.name)) continue;
					const info = await (0, node_fs_promises.lstat)(entryPath);
					result.bytes += info.size;
					result.files += 1;
				} else if (entry.isDirectory() && !target.filePattern) await visit(entryPath, depth + 1);
			} catch {}
		}
	}
	for (const targetPath of target.paths) await visit(targetPath, 0);
	return result;
}
async function hashFile(filePath) {
	return new Promise((resolve, reject) => {
		const hash = (0, node_crypto.createHash)("sha256");
		const stream = (0, node_fs.createReadStream)(filePath);
		stream.on("data", (chunk) => hash.update(chunk));
		stream.on("error", reject);
		stream.on("end", () => resolve(hash.digest("hex")));
	});
}
async function walkCandidateFiles(rootPath, budgetMs) {
	const files = [];
	let scanned = 0;
	let inaccessible = 0;
	const deadline = Date.now() + budgetMs;
	async function visit(directory, depth) {
		if (Date.now() > deadline || scanned >= MAX_DUPLICATE_FILES || depth > 25) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			inaccessible += 1;
			return;
		}
		for (const entry of entries) {
			if (Date.now() > deadline || scanned >= MAX_DUPLICATE_FILES) return;
			if (entry.isSymbolicLink()) continue;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			if (entryPath.length > 4096) continue;
			try {
				if (entry.isDirectory()) {
					if (entry.name === "$Recycle.Bin" || entry.name === "System Volume Information" || entry.name === ".git") continue;
					await visit(entryPath, depth + 1);
				} else if (entry.isFile()) {
					scanned += 1;
					const info = await (0, node_fs_promises.lstat)(entryPath);
					if (!info.isFile() || info.size <= 0 || info.size > 8 * 1024 ** 3) continue;
					files.push({
						filePath: entryPath,
						sizeBytes: info.size,
						modifiedMs: info.mtimeMs
					});
				}
			} catch {
				inaccessible += 1;
			}
		}
	}
	await visit(rootPath, 0);
	return {
		files,
		scanned,
		inaccessible
	};
}
async function scanStorageTree(rootPath, rootId, rootLabel, totalBytes, freeBytes, budgetMs) {
	let nodeCounter = 0;
	let inaccessible = 0;
	let entriesVisited = 0;
	const deadline = Date.now() + budgetMs;
	async function visit(directory, depth, retain) {
		let sizeBytes = 0;
		const children = [];
		if (Date.now() > deadline || entriesVisited > 6e4) return retain ? {
			sizeBytes,
			children
		} : { sizeBytes };
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(directory, { withFileTypes: true });
		} catch {
			inaccessible += 1;
			return retain ? {
				sizeBytes,
				children
			} : { sizeBytes };
		}
		for (const entry of entries) {
			if (Date.now() > deadline || entriesVisited > 6e4) break;
			if (entry.isSymbolicLink()) continue;
			entriesVisited += 1;
			const entryPath = node_path.default.win32.join(directory, entry.name);
			try {
				if (entry.isDirectory()) {
					const child = await visit(entryPath, depth + 1, depth < 2);
					sizeBytes += child.sizeBytes;
					if (retain) children.push({
						id: `n${nodeCounter++}`,
						displayName: entry.name.slice(0, 260),
						kind: "folder",
						sizeBytes: child.sizeBytes,
						...child.children && child.children.length > 0 ? { children: child.children } : {}
					});
				} else if (entry.isFile()) {
					const info = await (0, node_fs_promises.lstat)(entryPath);
					if (!info.isFile()) continue;
					sizeBytes += info.size;
					if (retain) children.push({
						id: `n${nodeCounter++}`,
						displayName: entry.name.slice(0, 260),
						kind: "file",
						sizeBytes: info.size
					});
				}
			} catch {
				inaccessible += 1;
			}
		}
		if (!retain) return { sizeBytes };
		children.sort((a, b) => b.sizeBytes - a.sizeBytes);
		return {
			sizeBytes,
			children: children.slice(0, depth === 0 ? 20 : 12)
		};
	}
	const rootChildren = await visit(rootPath, 0, true);
	return StorageAnalysisSchema.parse({
		scanId: (0, node_crypto.randomUUID)(),
		rootLabel,
		totalBytes,
		freeBytes,
		tree: {
			id: rootId,
			displayName: rootLabel,
			kind: "folder",
			sizeBytes: Math.max(0, totalBytes - freeBytes),
			children: rootChildren.children ?? []
		},
		generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		inaccessibleCount: inaccessible
	});
}
var DefaultStorageService = class {
	executor;
	hardware;
	clock;
	logger;
	environment;
	cleanupTargets;
	scanBudgetMs;
	previews = /* @__PURE__ */ new Map();
	duplicateScans = /* @__PURE__ */ new Map();
	constructor(options) {
		this.executor = options.executor;
		if (options.hardware) this.hardware = options.hardware;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		this.environment = options.environment ?? process.env;
		this.cleanupTargets = options.cleanupTargets ?? getDefaultCleanupTargets(this.environment);
		this.scanBudgetMs = options.scanBudgetMs ?? 7e3;
	}
	async previewCleanup() {
		const previewId = (0, node_crypto.randomUUID)();
		const categories = [];
		const targets = /* @__PURE__ */ new Map();
		const deadline = Date.now() + this.scanBudgetMs;
		for (const target of this.cleanupTargets) {
			let measured = {
				bytes: 0,
				files: 0
			};
			if (target.selectable && target.paths.length > 0 && Date.now() < deadline) measured = await measurePath(target, deadline);
			categories.push({
				id: target.id,
				labelKey: target.labelKey,
				descriptionKey: target.descriptionKey,
				estimatedBytes: measured.bytes,
				fileCount: measured.files,
				recommended: target.recommended,
				selectable: target.selectable
			});
			if (target.selectable) targets.set(target.id, target);
		}
		const totalBytes = categories.reduce((sum, category) => sum + category.estimatedBytes, 0);
		const totalFiles = categories.reduce((sum, category) => sum + category.fileCount, 0);
		this.previews.set(previewId, {
			createdAt: Date.now(),
			targets
		});
		return CleanupPreviewSchema.parse({
			schemaVersion: 1,
			previewId,
			categories,
			totalBytes,
			totalFiles,
			createdAt: this.clock.now().toISOString(),
			warnings: ["storage.warnings.closeBrowsers", "storage.warnings.elevatedUnavailable"]
		});
	}
	async runCleanup(rawRequest) {
		const request = CleanupRunRequestSchema.parse(rawRequest);
		const preview = this.previews.get(request.previewId);
		if (!preview || Date.now() - preview.createdAt > PREVIEW_TTL_MS) throw storageError("NOT_FOUND", "errors.storage.previewExpired");
		const selected = request.categoryIds.map((id) => {
			const target = preview.targets.get(id);
			if (!target) throw storageError("VALIDATION", "errors.storage.categoryUnavailable");
			return target;
		});
		let deletedFiles = 0;
		let failures = 0;
		for (const target of selected) for (const targetPath of target.paths) {
			let entries;
			try {
				entries = await (0, node_fs_promises.readdir)(targetPath, { withFileTypes: true });
			} catch {
				continue;
			}
			for (const entry of entries) {
				const entryPath = node_path.default.win32.join(targetPath, entry.name);
				if (entry.isSymbolicLink()) continue;
				if (target.filePattern && (!entry.isFile() || !target.filePattern.test(entry.name))) continue;
				if (!isSafeCleanupChild(targetPath, entryPath, this.environment)) continue;
				try {
					if (target.filePattern && entry.isFile()) {
						await (0, node_fs_promises.unlink)(entryPath);
						deletedFiles += 1;
					} else if (entry.isDirectory() || entry.isFile()) {
						await (0, node_fs_promises.rm)(entryPath, {
							recursive: entry.isDirectory(),
							force: true
						});
						deletedFiles += 1;
					}
				} catch {
					failures += 1;
				}
			}
		}
		this.previews.delete(request.previewId);
		this.logger?.info("storage.cleanup_finished", {
			deletedFiles,
			failures
		});
		if (failures > 0) this.logger?.warn("storage.cleanup_partial", {
			deletedFiles,
			failures
		});
		if (deletedFiles === 0 && failures > 0) throw storageError("IO", "errors.storage.cleanupFailed");
		return { jobId: (0, node_crypto.randomUUID)() };
	}
	async lightCleanupOlderThan(days) {
		const cutoff = Date.now() - Math.max(1, days) * 24 * 60 * 6e4;
		const tempTarget = this.cleanupTargets.find((target) => target.id === "user-temp");
		let files = 0;
		let bytes = 0;
		if (!tempTarget) return {
			files,
			bytes
		};
		for (const targetPath of tempTarget.paths) {
			let entries;
			try {
				entries = await (0, node_fs_promises.readdir)(targetPath, { withFileTypes: true });
			} catch {
				continue;
			}
			for (const entry of entries) {
				if (entry.isSymbolicLink()) continue;
				const entryPath = node_path.default.win32.join(targetPath, entry.name);
				if (!isSafeCleanupChild(targetPath, entryPath, this.environment)) continue;
				try {
					const info = await (0, node_fs_promises.lstat)(entryPath);
					if (info.mtimeMs > cutoff) continue;
					const measured = await measurePath({
						...tempTarget,
						paths: [entryPath]
					});
					await (0, node_fs_promises.rm)(entryPath, {
						recursive: info.isDirectory(),
						force: true
					});
					files += measured.files + (info.isFile() ? 1 : 0);
					bytes += measured.bytes + (info.isFile() ? info.size : 0);
				} catch {}
			}
		}
		return {
			files,
			bytes
		};
	}
	async analyze() {
		const mount = (await this.hardware?.getCached().catch(() => null))?.systemDisk.volumeMount ?? "C:";
		const rootPath = `${mount}\\`;
		let totalBytes = 0;
		let freeBytes = 0;
		try {
			const info = await (0, node_fs_promises.statfs)(rootPath);
			totalBytes = Number(info.blocks) * Number(info.bsize);
			freeBytes = Number(info.bavail) * Number(info.bsize);
		} catch {
			throw storageError("IO", "errors.storage.analyzeFailed");
		}
		return scanStorageTree(rootPath, `disk:${mount.replace(":", "").toLowerCase()}`, mount, totalBytes, freeBytes, this.scanBudgetMs);
	}
	async findDuplicates(rawRootPath) {
		const parsed = WindowsAbsolutePathSchema.safeParse(rawRootPath);
		if (!parsed.success || isForbiddenDuplicateRoot(parsed.data, this.environment)) throw storageError("PERMISSION_DENIED", "errors.storage.rootNotAllowed");
		const rootPath = node_path.default.win32.resolve(parsed.data);
		const startedAt = this.clock.now().toISOString();
		const walk = await walkCandidateFiles(rootPath, 3e4);
		const bySize = /* @__PURE__ */ new Map();
		for (const file of walk.files) {
			const group = bySize.get(file.sizeBytes);
			if (group) group.push(file);
			else bySize.set(file.sizeBytes, [file]);
		}
		const candidates = [...bySize.values()].filter((group) => group.length >= 2).flat().sort((a, b) => a.modifiedMs - b.modifiedMs);
		const byHash = /* @__PURE__ */ new Map();
		let hashedBytes = 0;
		const hashDeadline = Date.now() + MAX_DUPLICATE_HASH_MS;
		for (const candidate of candidates) {
			if (hashedBytes >= MAX_DUPLICATE_HASH_BYTES || Date.now() > hashDeadline) break;
			try {
				const hash = await hashFile(candidate.filePath);
				hashedBytes += candidate.sizeBytes;
				const group = byHash.get(hash);
				if (group) group.push(candidate);
				else byHash.set(hash, [candidate]);
			} catch {}
		}
		const groupRecords = [];
		const scanFiles = /* @__PURE__ */ new Map();
		for (const [hash, groupFiles] of byHash) {
			if (groupFiles.length < 2) continue;
			const sorted = [...groupFiles].sort((a, b) => a.modifiedMs - b.modifiedMs).slice(0, 100);
			const files = sorted.map((file, index) => {
				const id = (0, node_crypto.randomUUID)();
				scanFiles.set(id, file.filePath);
				return {
					id,
					displayPath: file.filePath,
					modifiedAt: new Date(file.modifiedMs).toISOString(),
					keepByDefault: index === 0
				};
			});
			const sizeBytes = sorted[0]?.sizeBytes ?? 0;
			groupRecords.push({
				group: {
					hash,
					sizeBytes,
					files
				},
				wasted: sizeBytes * Math.max(0, files.length - 1)
			});
		}
		groupRecords.sort((a, b) => b.wasted - a.wasted);
		const groups = groupRecords.slice(0, 2e3).map((entry) => entry.group);
		const scanId = (0, node_crypto.randomUUID)();
		this.duplicateScans.set(scanId, {
			createdAt: Date.now(),
			rootPath,
			files: scanFiles
		});
		return DuplicateScanSchema.parse({
			schemaVersion: 1,
			scanId,
			groups,
			totalWastedBytes: groupRecords.reduce((sum, entry) => sum + entry.wasted, 0),
			filesScanned: walk.scanned,
			startedAt,
			finishedAt: this.clock.now().toISOString(),
			algorithm: "sha-256"
		});
	}
	async recycleDuplicates(rawRequest) {
		const request = RecycleDuplicatesRequestSchema.parse(rawRequest);
		const scan = this.duplicateScans.get(request.scanId);
		if (!scan || Date.now() - scan.createdAt > DUPLICATE_TTL_MS) throw storageError("NOT_FOUND", "errors.storage.scanExpired");
		const rootKey = pathKey(scan.rootPath);
		const files = [];
		for (const fileId of request.fileIds) {
			const filePath = scan.files.get(fileId);
			if (!filePath) throw storageError("NOT_FOUND", "errors.storage.fileNotInScan");
			if (!pathKey(filePath).startsWith(`${rootKey}\\`)) throw storageError("PERMISSION_DENIED", "errors.storage.pathNotAllowed");
			try {
				const info = await (0, node_fs_promises.lstat)(filePath);
				if (!info.isFile() || info.isSymbolicLink()) throw new Error("not a regular file");
			} catch {
				throw storageError("NOT_FOUND", "errors.storage.fileMissing");
			}
			files.push(filePath);
		}
		for (const filePath of files) if ((await this.executor.run({
			executable: "powershell.exe",
			args: [
				"-NoProfile",
				"-NonInteractive",
				"-Command",
				"Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($env:PF_TARGET,'OnlyErrorDialogs','SendToRecycleBin')"
			],
			purpose: "storage.recycle-duplicate",
			requiresElevation: false,
			timeoutMs: 3e4,
			sensitiveOutput: true,
			env: { PF_TARGET: filePath }
		})).exitCode !== 0) throw storageError("IO", "errors.storage.recycleFailed");
		this.duplicateScans.delete(request.scanId);
		this.logger?.info("storage.duplicates_recycled", { count: files.length });
	}
};
