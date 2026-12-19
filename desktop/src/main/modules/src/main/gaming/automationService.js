// src/main/gaming/automationService.ts
var RULES_FILE = "rules.json";
var MAX_FILE_BYTES$1 = 524288;
var POWER_SCHEME_GUIDS$1 = {
	balanced: "381b4222-f694-41f0-9685-ff5bb260df2e",
	"high-performance": "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c",
	"power-saver": "a1841308-3541-4fab-bc81-f71556f20b4a",
	"ultimate-performance": "e9a42b02-d5df-448d-aa00-03f14749eb61"
};
function automationError(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: code === "IO"
	}));
}
function localHhMm(date) {
	return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
function timeInWindow(time, from, to) {
	if (from === to) return true;
	return from < to ? time >= from && time < to : time >= from || time < to;
}
function conditionMatches(condition, context) {
	if (condition.type === "game-running") {
		if (!context.gameRunningId) return false;
		return condition.gameId ? condition.gameId === context.gameRunningId : true;
	}
	if (condition.type === "power-source") return condition.value === context.powerSource;
	if (condition.type === "external-monitor") return condition.connected === context.externalMonitorConnected;
	if (condition.type === "network-ssid") return context.wifiSsid !== null && context.wifiSsid === condition.ssid;
	return condition.days.includes(context.dayOfWeek) && timeInWindow(context.localTime, condition.from, condition.to);
}
function actionLabelKey(action) {
	if (action.type === "set-power-scheme") return "automation.action.powerScheme";
	if (action.type === "set-appearance-theme") return "automation.action.theme";
	return "automation.action.optimizationProfile";
}
function evaluateRule(rule, context, evaluatedAt) {
	const conditions = rule.conditions.map((condition, index) => ({
		conditionIndex: index,
		type: condition.type,
		matched: conditionMatches(condition, context)
	}));
	const matched = rule.match === "all" ? conditions.every((condition) => condition.matched) : conditions.some((condition) => condition.matched);
	return {
		ruleId: rule.id,
		ruleName: rule.name.slice(0, 60),
		matched,
		conditions,
		actions: rule.actions.map((action, index) => ({
			actionIndex: index,
			type: action.type,
			labelKey: actionLabelKey(action)
		})),
		evaluatedAt
	};
}
var DefaultAutomationService = class {
	directory;
	filePath;
	hardware;
	gameBooster;
	executor;
	clock;
	logger;
	power;
	getPowerSource;
	getSsid;
	lastAppliedAt = /* @__PURE__ */ new Map();
	rulesCache = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "automation");
		this.filePath = node_path.default.join(this.directory, RULES_FILE);
		this.hardware = options.hardware;
		this.gameBooster = options.gameBooster;
		this.executor = options.executor;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.logger) this.logger = options.logger;
		if (options.power) this.power = options.power;
		if (options.getPowerSource) this.getPowerSource = options.getPowerSource;
		if (options.getSsid) this.getSsid = options.getSsid;
	}
	async listRules() {
		if (this.rulesCache) return this.rulesCache.map((rule) => ({ ...rule }));
		const raw = await readJsonFile(this.filePath, MAX_FILE_BYTES$1).catch(() => null);
		const rules = [];
		if (raw && typeof raw === "object") {
			const record = raw;
			if (Array.isArray(record.rules)) for (const entry of record.rules.slice(0, 300)) {
				const parsed = AutomationRuleSchema.safeParse(entry);
				if (parsed.success) rules.push(parsed.data);
			}
		}
		this.rulesCache = rules;
		return rules.map((rule) => ({ ...rule }));
	}
	async saveRule(rawDraft, ruleId) {
		const draft = AutomationRuleDraftSchema.parse(rawDraft);
		const rules = await this.listRules();
		const now = this.clock.now().toISOString();
		if (ruleId) {
			const validId = UuidSchema.parse(ruleId);
			const index = rules.findIndex((rule) => rule.id === validId);
			if (index < 0) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
			const current = rules[index];
			if (!current) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
			const updated = AutomationRuleSchema.parse({
				...current,
				...draft,
				id: current.id,
				schemaVersion: 1,
				createdAt: current.createdAt,
				updatedAt: now
			});
			rules[index] = updated;
			await this.persist(rules);
			return { ...updated };
		}
		const rule = AutomationRuleSchema.parse({
			...draft,
			id: (0, node_crypto.randomUUID)(),
			schemaVersion: 1,
			createdAt: now,
			updatedAt: now
		});
		rules.push(rule);
		await this.persist(rules);
		return { ...rule };
	}
	async deleteRule(ruleId) {
		const validId = UuidSchema.parse(ruleId);
		const rules = await this.listRules();
		const next = rules.filter((rule) => rule.id !== validId);
		if (next.length === rules.length) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
		this.lastAppliedAt.delete(validId);
		await this.persist(next);
	}
	async setRuleEnabled(ruleId, enabled) {
		const validId = UuidSchema.parse(ruleId);
		const rules = await this.listRules();
		const index = rules.findIndex((rule) => rule.id === validId);
		const current = rules[index];
		if (!current) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
		const updated = AutomationRuleSchema.parse({
			...current,
			enabled,
			updatedAt: this.clock.now().toISOString()
		});
		rules[index] = updated;
		await this.persist(rules);
		return { ...updated };
	}
	async getContext() {
		const now = this.clock.now();
		const [hardware, session] = await Promise.all([this.hardware.getCached().catch(() => null), this.gameBooster.getActiveSession().catch(() => null)]);
		const [powerSource, wifiSsid] = await Promise.all([this.resolvePowerSource(hardware?.capabilities.onAcPower ?? null), this.resolveSsid()]);
		return {
			capturedAt: now.toISOString(),
			powerSource,
			gameRunningId: session?.gameId ?? null,
			localTime: localHhMm(now),
			dayOfWeek: now.getDay(),
			externalMonitorConnected: hardware?.capabilities.multipleMonitors === true || (hardware?.monitors.length ?? 0) > 1,
			wifiSsid
		};
	}
	async evaluateAll() {
		const [rules, context] = await Promise.all([this.listRules(), this.getContext()]);
		const evaluatedAt = this.clock.now().toISOString();
		return rules.map((rule) => evaluateRule(rule, context, evaluatedAt));
	}
	async applyRule(ruleId) {
		const validId = UuidSchema.parse(ruleId);
		const rule = (await this.listRules()).find((entry) => entry.id === validId);
		if (!rule) throw automationError("NOT_FOUND", "errors.automation.ruleNotFound");
		if (!rule.enabled) throw automationError("PERMISSION_DENIED", "errors.automation.ruleDisabled");
		const evaluation = evaluateRule(rule, await this.getContext(), this.clock.now().toISOString());
		if (!evaluation.matched) return evaluation;
		const nowMs = this.clock.now().getTime();
		if (nowMs - (this.lastAppliedAt.get(rule.id) ?? 0) < rule.cooldownSeconds * 1e3) return evaluation;
		const powerActions = rule.actions.filter((action) => action.type === "set-power-scheme");
		for (const action of powerActions) {
			const guid = POWER_SCHEME_GUIDS$1[action.scheme];
			if (!guid) continue;
			if (!await this.setPowerScheme(guid)) throw automationError("IO", "errors.automation.powerSchemeFailed");
		}
		this.lastAppliedAt.set(rule.id, nowMs);
		this.logger?.info("automation.rule_applied", { powerActions: powerActions.length });
		return evaluation;
	}
	async persist(rules) {
		const file = {
			schemaVersion: 1,
			rules: [...rules]
		};
		await writeJsonAtomic(this.filePath, file, this.directory);
		this.rulesCache = [...rules];
	}
	async resolvePowerSource(fallback) {
		if (this.getPowerSource) {
			const value = await this.getPowerSource().catch(() => null);
			if (value === "ac" || value === "battery") return value;
		}
		if (fallback !== null) return fallback ? "ac" : "battery";
		try {
			const result = await this.executor.run({
				executable: "powershell.exe",
				args: [
					"-NoProfile",
					"-NonInteractive",
					"-Command",
					"$battery=Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue | Select-Object -First 1; if(-not $battery){'ac'} elseif($battery.BatteryStatus -eq 2){'ac'} else {'battery'}"
				],
				purpose: "automation.power-source",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: false,
				env: {}
			});
			const value = result.stdout.trim().toLowerCase();
			return result.exitCode === 0 && value === "battery" ? "battery" : "ac";
		} catch {
			return "ac";
		}
	}
	async resolveSsid() {
		if (this.getSsid) {
			const value = await this.getSsid().catch(() => null);
			return value ? stripControlCharacters(value).slice(0, 32) : null;
		}
		try {
			const result = await this.executor.run({
				executable: "netsh.exe",
				args: [
					"wlan",
					"show",
					"interfaces"
				],
				purpose: "automation.ssid",
				requiresElevation: false,
				timeoutMs: 15e3,
				sensitiveOutput: true,
				env: {}
			});
			if (result.exitCode !== 0) return null;
			for (const line of result.stdout.split(/\r?\n/)) {
				const match = line.match(/^\s*SSID\s*:\s*(.+)$/i);
				if (!match?.[1]) continue;
				return stripControlCharacters(match[1]).trim().slice(0, 32) || null;
			}
			return null;
		} catch {
			return null;
		}
	}
	async setPowerScheme(guid) {
		if (this.power) return this.power.setActiveScheme(guid);
		try {
			return (await this.executor.run({
				executable: "powercfg.exe",
				args: ["/setactive", guid],
				purpose: "automation.power-scheme",
				requiresElevation: false,
				timeoutMs: 2e4,
				sensitiveOutput: false,
				env: {}
			})).exitCode === 0;
		} catch {
			return false;
		}
	}
};
