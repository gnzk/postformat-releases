// src/main/system/commandHelpers.ts
function powerShellJsonRequest(lines, purpose, options = {}) {
	return {
		executable: "powershell.exe",
		args: [
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			lines.join("; ")
		],
		purpose,
		requiresElevation: false,
		timeoutMs: options.timeoutMs ?? 6e4,
		sensitiveOutput: true,
		env: { ...options.environment ?? {} }
	};
}
function parseJsonOutput(result) {
	const text = result.stdout.trim();
	if (!text) return null;
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}
async function runPowerShellJson(executor, lines, purpose, options = {}) {
	const result = await executor.run(powerShellJsonRequest(lines, purpose, options));
	if (result.exitCode !== 0) return null;
	return parseJsonOutput(result);
}
function asRecord(value) {
	return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function asRecordArray(value) {
	if (Array.isArray(value)) return value.map(asRecord).filter((item) => item !== null);
	const single = asRecord(value);
	return single ? [single] : [];
}
function finiteNumber(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim()) {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : null;
	}
	return null;
}
function stripControlCharacters(value, replacement = "") {
	let result = "";
	for (const character of value) {
		const code = character.codePointAt(0) ?? 0;
		result += code < 32 || code === 127 ? replacement : character;
	}
	return result;
}
function textValue(value, max = 200) {
	if (typeof value !== "string") return null;
	const clean = stripControlCharacters(value, " ").trim();
	return clean ? clean.slice(0, max) : null;
}
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
}
