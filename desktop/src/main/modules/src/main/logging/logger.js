// src/main/logging/logger.ts
var SENSITIVE_FIELD_PATTERN = /pass|secret|token|pin\b|credential|session|pipe|path|user|email|ssid|address|host|command|args|output|stdout|stderr/i;
var REDACTED = "<redacted>";
function sanitizeLogString(input) {
	let value = input;
	value = value.replace(/[A-Za-z]:\\Users\\[^\\\s"']+/gi, "<user-path>");
	value = value.replace(/\/home\/[^/\s"']+/g, "<user-path>");
	value = value.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "<email>");
	value = value.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "<ip>");
	value = value.replace(/\b[A-Za-z0-9+/_-]{32,}={0,2}\b/g, "<redacted-token>");
	return value.slice(0, 1e3);
}
function sanitizeValue(value, depth) {
	if (depth > 4) return "<max-depth>";
	if (value === null) return null;
	if (typeof value === "string") return sanitizeLogString(value);
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "boolean") return value;
	if (value instanceof Error) return { name: value.name };
	if (Array.isArray(value)) return value.slice(0, 50).map((item) => sanitizeValue(item, depth + 1));
	if (typeof value === "object") {
		const result = Object.create(null);
		for (const [key, child] of Object.entries(value).slice(0, 50)) result[sanitizeLogString(key).slice(0, 80)] = SENSITIVE_FIELD_PATTERN.test(key) ? REDACTED : sanitizeValue(child, depth + 1);
		return result;
	}
}
function sanitizeLogFields(fields) {
	const sanitized = sanitizeValue(fields, 0);
	return typeof sanitized === "object" && sanitized !== null && !Array.isArray(sanitized) ? sanitized : {};
}
var RotatingLogger = class {
	directory;
	maxBytes;
	maxArchives;
	now;
	currentFile;
	ready;
	queue = Promise.resolve();
	constructor(options) {
		this.directory = options.directory;
		this.maxBytes = options.maxBytes ?? 15e5;
		this.maxArchives = options.maxArchives ?? 4;
		this.now = options.now ?? (() => /* @__PURE__ */ new Date());
		this.currentFile = node_path.default.join(this.directory, "postformat.log");
		this.ready = (0, node_fs_promises.mkdir)(this.directory, { recursive: true }).then(() => void 0);
	}
	debug(event, fields = {}) {
		this.enqueue("debug", event, fields);
	}
	info(event, fields = {}) {
		this.enqueue("info", event, fields);
	}
	warn(event, fields = {}) {
		this.enqueue("warn", event, fields);
	}
	error(event, fields = {}) {
		this.enqueue("error", event, fields);
	}
	async flush() {
		await this.queue;
	}
	async exportTo(targetFile) {
		await this.flush();
		const files = [this.currentFile];
		for (let index = 1; index <= this.maxArchives; index += 1) files.push(node_path.default.join(this.directory, `postformat.${index}.log`));
		const chunks = [`PostFormat logs\nGerado em ${this.now().toISOString()}\n`];
		for (const file of files) try {
			const content = await (0, node_fs_promises.readFile)(file, "utf8");
			chunks.push(`\n=== ${node_path.default.basename(file)} ===\n${content}`);
		} catch {}
		await (0, node_fs_promises.mkdir)(node_path.default.dirname(targetFile), { recursive: true });
		await (0, node_fs_promises.writeFile)(targetFile, chunks.join(""), {
			encoding: "utf8",
			mode: 384
		});
	}
	enqueue(level, rawEvent, fields) {
		const event = /^[a-z0-9][a-z0-9._-]{0,80}$/.test(rawEvent) ? rawEvent : "invalid-event";
		const entry = {
			ts: this.now().toISOString(),
			level,
			event,
			ctx: sanitizeLogFields(fields)
		};
		const line = `${JSON.stringify(entry)}\n`;
		this.queue = this.queue.then(async () => {
			await this.ready;
			await this.rotateIfNeeded(Buffer.byteLength(line, "utf8"));
			await (0, node_fs_promises.appendFile)(this.currentFile, line, {
				encoding: "utf8",
				mode: 384
			});
		}).catch(() => void 0);
	}
	async rotateIfNeeded(nextLineBytes) {
		let currentSize = 0;
		try {
			currentSize = (await (0, node_fs_promises.stat)(this.currentFile)).size;
		} catch {
			currentSize = 0;
		}
		if (currentSize + nextLineBytes <= this.maxBytes) return;
		const oldest = node_path.default.join(this.directory, `postformat.${this.maxArchives}.log`);
		await (0, node_fs_promises.rm)(oldest, { force: true });
		for (let index = this.maxArchives - 1; index >= 1; index -= 1) {
			const from = node_path.default.join(this.directory, `postformat.${index}.log`);
			const to = node_path.default.join(this.directory, `postformat.${index + 1}.log`);
			try {
				await (0, node_fs_promises.rename)(from, to);
			} catch {}
		}
		try {
			await (0, node_fs_promises.rename)(this.currentFile, node_path.default.join(this.directory, "postformat.1.log"));
		} catch {}
	}
};
