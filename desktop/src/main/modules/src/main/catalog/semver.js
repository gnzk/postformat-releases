// src/main/catalog/semver.ts
function parseVersion(version) {
	const match = version.match(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
	if (!match) return null;
	const prerelease = (match[4] ?? "").split(".").filter((part) => part.length > 0).map((part) => /^\d+$/.test(part) ? Number.parseInt(part, 10) : part);
	return {
		core: [
			Number.parseInt(match[1] ?? "0", 10),
			Number.parseInt(match[2] ?? "0", 10),
			Number.parseInt(match[3] ?? "0", 10)
		],
		prerelease
	};
}
function comparePrerelease(left, right) {
	if (left.length === 0 && right.length === 0) return 0;
	if (left.length === 0) return 1;
	if (right.length === 0) return -1;
	const length = Math.min(left.length, right.length);
	for (let index = 0; index < length; index += 1) {
		const a = left[index];
		const b = right[index];
		if (a === void 0 || b === void 0) return 0;
		if (a === b) continue;
		const aNumeric = typeof a === "number";
		const bNumeric = typeof b === "number";
		if (aNumeric && bNumeric) return a < b ? -1 : 1;
		if (aNumeric) return -1;
		if (bNumeric) return 1;
		return a < b ? -1 : 1;
	}
	return left.length < right.length ? -1 : left.length > right.length ? 1 : 0;
}
/** Retorna -1, 0 ou 1. Versões inválidas são tratadas como menores. */
function compareSemverVersions(left, right) {
	const a = parseVersion(left);
	const b = parseVersion(right);
	if (!a && !b) return 0;
	if (!a) return -1;
	if (!b) return 1;
	for (let index = 0; index < 3; index += 1) {
		const av = a.core[index] ?? 0;
		const bv = b.core[index] ?? 0;
		if (av !== bv) return av < bv ? -1 : 1;
	}
	return comparePrerelease(a.prerelease, b.prerelease);
}
