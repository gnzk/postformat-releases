// src/main/maintenance/maintenanceService.ts
var SCHEDULE_FILE = "schedule.json";
var LAST_RUN_FILE = "last-run.json";
var MAX_STATE_BYTES = 262144;
function defaultSchedule(now) {
	return MaintenanceScheduleSchema.parse({
		schemaVersion: 1,
		enabled: false,
		frequency: "weekly",
		dayOfWeek: 1,
		time: "12:00",
		tasks: ["light-cleanup", "drift-check"],
		notifyOnFinish: true,
		onlyApprovedSafeActions: true,
		updatedAt: now.toISOString()
	});
}
function parseTime(value) {
	const [hours = 0, minutes = 0] = value.split(":").map(Number);
	return {
		hours,
		minutes
	};
}
function atLocalTime(date, hours, minutes) {
	const result = new Date(date);
	result.setHours(hours, minutes, 0, 0);
	return result;
}
function latestScheduledOccurrence(now, schedule) {
	if (!schedule.enabled) return null;
	const { hours, minutes } = parseTime(schedule.time);
	const todayAt = atLocalTime(now, hours, minutes);
	if (schedule.frequency === "daily") return todayAt <= now ? todayAt : atLocalTime(/* @__PURE__ */ new Date(now.getTime() - 864e5), hours, minutes);
	const targetDay = schedule.dayOfWeek;
	if (targetDay === null) return null;
	let daysBack = now.getDay() - targetDay;
	if (daysBack < 0) daysBack += 7;
	const candidate = atLocalTime(/* @__PURE__ */ new Date(now.getTime() - daysBack * 24 * 60 * 6e4), hours, minutes);
	if (candidate > now) return atLocalTime(/* @__PURE__ */ new Date(candidate.getTime() - 6048e5), hours, minutes);
	return candidate;
}
function failedTask(taskId, cause) {
	return {
		taskId,
		status: "failed",
		messageKey: "maintenance.task.failed",
		error: toAppError(cause, "errors.maintenance.taskFailed")
	};
}
var DefaultMaintenanceService = class {
	directory;
	schedulePath;
	lastRunPath;
	tweaks;
	storage;
	health;
	winget;
	clock;
	notify;
	isGameActive;
	logger;
	schedulerIntervalMs;
	timer = null;
	running = false;
	cachedSchedule = null;
	cachedLastRun;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "maintenance");
		this.schedulePath = node_path.default.join(this.directory, SCHEDULE_FILE);
		this.lastRunPath = node_path.default.join(this.directory, LAST_RUN_FILE);
		this.tweaks = options.tweaks;
		this.storage = options.storage;
		this.health = options.health;
		this.winget = options.winget;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		if (options.notify) this.notify = options.notify;
		if (options.isGameActive) this.isGameActive = options.isGameActive;
		if (options.logger) this.logger = options.logger;
		this.schedulerIntervalMs = options.schedulerIntervalMs ?? 6e4;
		if (options.autoStart) this.start();
	}
	start() {
		if (this.timer) return;
		this.timer = setInterval(() => {
			this.triggerIfDue();
		}, this.schedulerIntervalMs);
		this.timer.unref?.();
	}
	dispose() {
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
	}
	async getSchedule() {
		if (this.cachedSchedule) return this.cachedSchedule;
		const raw = await readJsonFile(this.schedulePath, MAX_STATE_BYTES).catch(() => null);
		const parsed = MaintenanceScheduleSchema.safeParse(raw);
		this.cachedSchedule = parsed.success ? parsed.data : defaultSchedule(this.clock.now());
		return this.cachedSchedule;
	}
	async updateSchedule(rawSchedule) {
		const schedule = MaintenanceScheduleSchema.parse({
			...rawSchedule,
			updatedAt: this.clock.now().toISOString()
		});
		await writeJsonAtomic(this.schedulePath, schedule, this.directory);
		this.cachedSchedule = schedule;
		this.logger?.info("maintenance.schedule_updated", {
			enabled: schedule.enabled,
			frequency: schedule.frequency
		});
		return schedule;
	}
	async runNow() {
		if (this.running) throw new AppErrorException(createAppError({
			code: "CONFLICT",
			messageKey: "errors.maintenance.alreadyRunning",
			retryable: false
		}));
		this.running = true;
		try {
			const schedule = await this.getSchedule();
			const startedAt = this.clock.now();
			const results = [];
			for (const taskId of schedule.tasks) results.push(await this.runTask(taskId));
			const finishedAt = this.clock.now();
			let notificationShown = false;
			if (schedule.notifyOnFinish && this.notify) {
				const successes = results.filter((result) => result.status === "succeeded").length;
				const failures = results.filter((result) => result.status === "failed").length;
				try {
					notificationShown = this.notify({
						title: "PostFormat — Manutenção",
						body: failures > 0 ? `Manutenção concluída: ${successes} tarefa(s) ok, ${failures} falha(s).` : `Manutenção concluída: ${successes} tarefa(s) ok.`
					}) !== false;
				} catch {
					notificationShown = false;
				}
			}
			const run = MaintenanceRunResultSchema.parse({
				runId: (0, node_crypto.randomUUID)(),
				startedAt: startedAt.toISOString(),
				finishedAt: finishedAt.toISOString(),
				tasks: results,
				notificationShown
			});
			await writeJsonAtomic(this.lastRunPath, run, this.directory).catch(() => void 0);
			this.cachedLastRun = run;
			this.logger?.info("maintenance.run_finished", {
				tasks: results.length,
				failures: results.filter((result) => result.status === "failed").length
			});
			return { jobId: run.runId };
		} finally {
			this.running = false;
		}
	}
	async getLastRun() {
		if (this.cachedLastRun !== void 0) return this.cachedLastRun;
		const raw = await readJsonFile(this.lastRunPath, MAX_STATE_BYTES).catch(() => null);
		const parsed = MaintenanceRunResultSchema.safeParse(raw);
		this.cachedLastRun = parsed.success ? parsed.data : null;
		return this.cachedLastRun ?? null;
	}
	/** Usado pelo agendador e pelos testes; não dispara durante um jogo. */
	async triggerIfDue() {
		if (this.running || this.isGameActive?.()) return false;
		const schedule = await this.getSchedule();
		if (!schedule.enabled) return false;
		const due = latestScheduledOccurrence(this.clock.now(), schedule);
		if (!due) return false;
		const lastRun = await this.getLastRun();
		if (lastRun && Date.parse(lastRun.startedAt) >= due.getTime()) return false;
		await this.runNow();
		return true;
	}
	async runTask(taskId) {
		try {
			if (taskId === "light-cleanup") {
				await this.storage.lightCleanupOlderThan(7);
				return {
					taskId,
					status: "succeeded",
					messageKey: "maintenance.task.lightCleanupDone"
				};
			}
			if (taskId === "drift-check") return {
				taskId,
				status: "succeeded",
				messageKey: (await this.tweaks.detectDrift()).length > 0 ? "maintenance.task.driftFound" : "maintenance.task.driftClean"
			};
			if (taskId === "health-report") {
				await this.health.generateReport({
					format: "html",
					includeBluescreens: true,
					includeStartup: false,
					includeProcessSummary: false
				});
				return {
					taskId,
					status: "succeeded",
					messageKey: "maintenance.task.healthReportDone"
				};
			}
			await this.winget.getUpgrades();
			return {
				taskId,
				status: "partial",
				messageKey: "maintenance.task.updatesManual"
			};
		} catch (cause) {
			this.logger?.warn("maintenance.task_failed", { taskId });
			return failedTask(taskId, cause);
		}
	}
};
