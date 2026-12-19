// src/main/programs/wingetParser.ts
/** Parsers dos textos fixos do winget/registro. Nunca executam comandos. */
function parseWingetUpgradeOutput(stdout) {
	const lines = stdout.split(/\r?\n/);
	const entries = [];
	const seen = /* @__PURE__ */ new Set();
	let inTable = false;
	for (const rawLine of lines) {
		const line = rawLine.trimEnd();
		if (!line.trim()) continue;
		if (/^-{3,}/.test(line.trim())) {
			inTable = true;
			continue;
		}
		if (!inTable) continue;
		const parts = line.split(/\s{2,}/).map((part) => part.trim());
		if (parts.length < 5) continue;
		const [displayName, packageId, currentVersion, availableVersion] = parts;
		if (!displayName || !packageId || !currentVersion || !availableVersion) continue;
		if (!WingetPackageIdSchema.safeParse(packageId).success) continue;
		if (seen.has(packageId)) continue;
		const parsed = WingetUpgradeEntrySchema.safeParse({
			packageId,
			displayName: displayName.slice(0, 240),
			currentVersion: currentVersion.slice(0, 80),
			availableVersion: availableVersion.slice(0, 80),
			...parts[4] ? { source: parts[4].slice(0, 80) } : {}
		});
		if (parsed.success) {
			seen.add(packageId);
			entries.push(parsed.data);
		}
	}
	return entries;
}
/**
* `winget list` usa uma tabela com colunas separadas por dois ou mais espaços.
* Só aceitamos IDs que passam pelo schema oficial; nomes não são usados como
* entrada de comando, apenas para correlacionar a lista do registro.
*/
function parseWingetListOutput(stdout) {
	const lines = stdout.split(/\r?\n/);
	const entries = [];
	const seen = /* @__PURE__ */ new Set();
	let inTable = false;
	for (const rawLine of lines) {
		const line = rawLine.trimEnd();
		if (!line.trim()) continue;
		if (/^-{3,}/.test(line.trim())) {
			inTable = true;
			continue;
		}
		if (!inTable) continue;
		const parts = line.split(/\s{2,}/).map((part) => part.trim());
		if (parts.length < 3) continue;
		const displayName = parts[0];
		const packageId = parts[1];
		const version = parts[2] ?? null;
		if (!displayName || !packageId || !WingetPackageIdSchema.safeParse(packageId).success) continue;
		if (seen.has(packageId)) continue;
		seen.add(packageId);
		entries.push({
			packageId,
			displayName: displayName.slice(0, 240),
			version: version?.slice(0, 80) ?? null
		});
	}
	return entries;
}
function normalizeProgramName(value) {
	return value.replace(/[®™©]/g, "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function hashInstalledProgramId(displayName, publisher) {
	return (0, node_crypto.createHash)("sha256").update(`${displayName.trim().toLowerCase()}|${(publisher ?? "").trim().toLowerCase()}`).digest("hex");
}
function asString(value) {
	return typeof value === "string" && value.trim() ? value.trim() : null;
}
function parseInstalledPrograms(raw) {
	const records = Array.isArray(raw) ? raw : raw && typeof raw === "object" ? [raw] : [];
	const programs = [];
	const seen = /* @__PURE__ */ new Set();
	for (const record of records) {
		const displayName = asString(record.DisplayName);
		if (!displayName) continue;
		const publisher = asString(record.Publisher);
		const id = hashInstalledProgramId(displayName, publisher);
		if (seen.has(id)) continue;
		seen.add(id);
		const estimatedKb = typeof record.EstimatedSize === "number" && Number.isFinite(record.EstimatedSize) ? record.EstimatedSize : null;
		const parsed = InstalledProgramSchema.safeParse({
			id,
			wingetId: null,
			displayName: displayName.slice(0, 240),
			publisher: publisher?.slice(0, 200) ?? null,
			version: asString(record.DisplayVersion)?.slice(0, 80) ?? null,
			installDate: asString(record.InstallDate)?.slice(0, 40) ?? null,
			source: "registry",
			estimatedSizeMb: estimatedKb !== null ? Math.round(estimatedKb / 1024 * 10) / 10 : null
		});
		if (parsed.success) programs.push(parsed.data);
	}
	return programs.sort((a, b) => a.displayName.localeCompare(b.displayName));
}
