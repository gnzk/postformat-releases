// src/main/backup/fileScanner.ts
var MAX_DEPTH = 64;
var DEFAULT_MAX_FILES = 2e5;
var LONG_PATH_THRESHOLD = 240;
var MAX_BLOCKED_ITEMS = 500;
function normalizeForCompare(value) {
	return node_path.default.resolve(value).replace(/[\\/]+$/, "").toLowerCase();
}
function isInside$1(candidate, parent) {
	const relative = node_path.default.relative(parent, candidate);
	return relative === "" || !relative.startsWith("..") && !node_path.default.isAbsolute(relative);
}
function safeRootLabel(rawPath, index) {
	const base = node_path.default.basename(rawPath).replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "");
	if (base) return `${base.slice(0, 60)}-${index + 1}`;
	return `${node_path.default.parse(rawPath).root.replace(/[^A-Za-z0-9]+/g, "") || "root"}-${index + 1}`;
}
/**
* Enumera arquivos de forma somente leitura. Nunca segue links simbólicos nem
* junctions; qualquer erro de acesso vira item bloqueado, não uma falha total.
*/
async function scanRoots(roots, options = {}) {
	const maxFiles = options.maxFiles ?? DEFAULT_MAX_FILES;
	const excludes = (options.excludePaths ?? []).map(normalizeForCompare);
	const files = [];
	const blocked = [];
	const assignedRoots = [];
	const seen = /* @__PURE__ */ new Set();
	const usedLabels = /* @__PURE__ */ new Set();
	let totalBytes = 0;
	let skippedCount = 0;
	let longPathCount = 0;
	let limitReached = false;
	const block = (filePath, reasonKey) => {
		skippedCount += 1;
		if (blocked.length < MAX_BLOCKED_ITEMS) blocked.push({
			path: filePath,
			reasonKey
		});
	};
	const addFile = (sourcePath, rootIndex, rootLabel, relativePath, sizeBytes, modifiedAt) => {
		if (files.length >= maxFiles) {
			limitReached = true;
			block(sourcePath, "backup.blocked.fileLimit");
			return;
		}
		const normalized = normalizeForCompare(sourcePath);
		if (seen.has(normalized)) return;
		if (excludes.some((excluded) => isInside$1(normalized, excluded))) return;
		if (sourcePath.length > LONG_PATH_THRESHOLD) longPathCount += 1;
		seen.add(normalized);
		totalBytes += sizeBytes;
		files.push({
			rootIndex,
			rootLabel,
			sourcePath,
			relativePath,
			sizeBytes,
			modifiedAt
		});
	};
	const walk = async (currentPath, rootIndex, rootLabel, depth) => {
		if (limitReached || depth > MAX_DEPTH) return;
		const normalizedCurrent = normalizeForCompare(currentPath);
		if (excludes.some((excluded) => isInside$1(normalizedCurrent, excluded))) return;
		let info;
		try {
			info = await (0, node_fs_promises.lstat)(currentPath);
		} catch {
			block(currentPath, "backup.blocked.unreadable");
			return;
		}
		if (info.isSymbolicLink()) {
			block(currentPath, "backup.blocked.symlink");
			return;
		}
		if (info.isFile()) {
			addFile(currentPath, rootIndex, rootLabel, node_path.default.basename(currentPath), info.size, info.mtime.toISOString());
			return;
		}
		if (!info.isDirectory()) return;
		let entries;
		try {
			entries = await (0, node_fs_promises.readdir)(currentPath, { withFileTypes: true });
		} catch {
			block(currentPath, "backup.blocked.unreadable");
			return;
		}
		entries.sort((a, b) => a.name.localeCompare(b.name));
		for (const entry of entries) {
			if (limitReached) return;
			const child = node_path.default.join(currentPath, entry.name);
			if (entry.isSymbolicLink()) {
				block(child, "backup.blocked.symlink");
				continue;
			}
			if (entry.isFile()) try {
				const childInfo = await (0, node_fs_promises.lstat)(child);
				addFile(child, rootIndex, rootLabel, node_path.default.relative(roots[rootIndex]?.path ?? currentPath, child).split(node_path.default.sep).join("/"), childInfo.size, childInfo.mtime.toISOString());
			} catch {
				block(child, "backup.blocked.unreadable");
			}
			else if (entry.isDirectory()) await walk(child, rootIndex, rootLabel, depth + 1);
		}
	};
	for (const [index, root] of roots.entries()) {
		let label = root.label ?? safeRootLabel(root.path, index);
		let suffix = 2;
		while (usedLabels.has(label)) {
			label = `${safeRootLabel(root.path, index)}-${suffix}`;
			suffix += 1;
		}
		usedLabels.add(label);
		assignedRoots.push({
			path: root.path,
			label
		});
		try {
			if (!(await (0, node_fs_promises.lstat)(root.path)).isSymbolicLink()) await walk(root.path, index, label, 0);
			else block(root.path, "backup.blocked.symlink");
		} catch {
			block(root.path, "backup.blocked.unreadable");
		}
	}
	return {
		files,
		roots: assignedRoots,
		totalBytes,
		skippedCount,
		longPathCount,
		blocked,
		limitReached
	};
}
