// src/main/restore/restoreService.ts
var STATE_FILE = "restore-state.json";
var STATE_MAX_BYTES$1 = 1048576;
var STEP_ORDER = [
	"welcome",
	"windows-update",
	"programs",
	"drivers",
	"files",
	"appearance",
	"summary"
];
function stepState(step, status) {
	return {
		step,
		status
	};
}
function nextStep(step) {
	const index = STEP_ORDER.indexOf(step);
	return index >= 0 && index < STEP_ORDER.length - 1 ? STEP_ORDER[index + 1] ?? null : null;
}
var DefaultRestoreService = class {
	directory;
	statePath;
	documentsPath;
	winget;
	peripherals;
	backup;
	tweaks;
	clock;
	logger;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "restore");
		this.statePath = node_path.default.join(this.directory, STATE_FILE);
		this.documentsPath = options.documentsPath;
		this.winget = options.winget;
		this.peripherals = options.peripherals;
		this.backup = options.backup;
		this.tweaks = options.tweaks;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async start(profileId) {
		const now = this.nowIso();
		const state = RestoreWizardStateSchema.parse({
			schemaVersion: 1,
			profileId,
			currentStep: "welcome",
			automaticMode: false,
			steps: STEP_ORDER.map((step) => stepState(step, "pending")),
			startedAt: now,
			updatedAt: now
		});
		await this.writeState(state);
		return state;
	}
	async getState() {
		return this.readState();
	}
	async runStep(rawRequest) {
		const request = RestoreStepRequestSchema.parse(rawRequest);
		const state = await this.requireState();
		if (request.step !== state.currentStep) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.restore.stepOutOfOrder",
			retryable: false
		}));
		this.updateStateStep(state, request.step, "running");
		await this.writeState(state);
		let outcome;
		try {
			outcome = await this.executeStep(request);
		} catch (cause) {
			this.logger?.warn("restore.step_failed", {
				step: request.step,
				errorCode: cause instanceof AppErrorException ? cause.appError.messageKey : "errors.restore.failed"
			});
			outcome = {
				status: "failed",
				messageKey: cause instanceof AppErrorException ? cause.appError.messageKey : "errors.restore.failed",
				summaryItems: []
			};
		}
		this.applyOutcome(state, request.step, outcome);
		await this.writeState(state);
		return RestoreStepResultSchema.parse({
			step: request.step,
			status: outcome.status,
			messageKey: outcome.messageKey,
			...outcome.jobId ? { jobId: outcome.jobId } : {},
			summaryItems: outcome.summaryItems
		});
	}
	async skipStep(step) {
		const state = await this.requireState();
		if (step !== state.currentStep) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.restore.stepOutOfOrder",
			retryable: false
		}));
		this.applyOutcome(state, step, {
			status: "skipped",
			messageKey: "restore.message.skipped",
			summaryItems: []
		});
		await this.writeState(state);
		return state;
	}
	async setAutomaticMode(enabled) {
		const state = await this.requireState();
		state.automaticMode = enabled;
		state.updatedAt = this.nowIso();
		await this.writeState(state);
		return state;
	}
	async getInstallMediaGuide() {
		return InstallMediaGuideSchema.parse({
			officialUrl: brand.links.windows11Download,
			stepKeys: [
				"restore.guide.download",
				"restore.guide.usb",
				"restore.guide.warning",
				"restore.guide.boot"
			],
			warningKey: "restore.guide.eraseWarning"
		});
	}
	async generateUnattend(rawOptions) {
		const xml = generateUnattendXml(UnattendOptionsSchema.parse(rawOptions));
		const directory = node_path.default.join(this.documentsPath, "PostFormat", "Unattend");
		const stamp = this.nowIso().replace(/[:.]/g, "-");
		const filePath = node_path.default.join(directory, `autounattend-${stamp}.xml`);
		await (0, node_fs_promises.mkdir)(directory, { recursive: true });
		await (0, node_fs_promises.writeFile)(filePath, xml, {
			encoding: "utf8",
			mode: 384
		});
		return GeneratedFileSchema.parse({
			filePath,
			fileName: node_path.default.basename(filePath),
			format: "xml",
			createdAt: this.nowIso()
		});
	}
	async generateReport() {
		const state = await this.readState();
		const completedSteps = state?.steps.filter((step) => step.status === "done").length ?? 0;
		const skippedSteps = state?.steps.filter((step) => step.status === "skipped").length ?? 0;
		const failedSteps = state?.steps.filter((step) => step.status === "failed").length ?? 0;
		const directory = node_path.default.join(this.documentsPath, "PostFormat", "Relatorios");
		const stamp = this.nowIso().replace(/[:.]/g, "-");
		const filePath = node_path.default.join(directory, `restauracao-${stamp}.txt`);
		const lines = [
			"PostFormat — Relatório de restauração",
			`Gerado em: ${this.nowIso()}`,
			`Passos concluídos: ${completedSteps}`,
			`Passos pulados: ${skippedSteps}`,
			`Passos com falha: ${failedSteps}`,
			"",
			...state?.steps.map((step) => `${step.step}: ${step.status}`) ?? ["Nenhum assistente ativo."]
		];
		let savedPath = filePath;
		try {
			await (0, node_fs_promises.mkdir)(directory, { recursive: true });
			await (0, node_fs_promises.writeFile)(filePath, `${lines.join("\n")}\n`, {
				encoding: "utf8",
				mode: 384
			});
		} catch {
			savedPath = null;
			this.logger?.warn("restore.report_write_failed");
		}
		return RestoreReportSchema.parse({
			generatedAt: this.nowIso(),
			filePath: savedPath,
			completedSteps,
			skippedSteps,
			failedSteps,
			notes: ["restore.note.noPersonalData"]
		});
	}
	async reset() {
		await (0, node_fs_promises.rm)(this.statePath, { force: true });
	}
	async executeStep(request) {
		switch (request.step) {
			case "welcome": return {
				status: request.skipped ? "skipped" : "done",
				messageKey: request.skipped ? "restore.message.skipped" : "restore.message.welcome",
				summaryItems: []
			};
			case "windows-update": return {
				status: "done",
				messageKey: "restore.message.windowsUpdateManual",
				summaryItems: [{ labelKey: (await this.winget.getStatus()).wingetAvailable ? "restore.summary.wingetReady" : "restore.summary.wingetMissing" }]
			};
			case "programs": {
				if (request.packageIds.length === 0) return {
					status: "skipped",
					messageKey: "restore.message.noProgramsSelected",
					summaryItems: []
				};
				const start = await this.winget.startInstall(request.packageIds);
				const job = await this.waitWingetJob(start.jobId);
				const success = job?.status === "succeeded" || job?.status === "partial";
				return {
					status: success ? "done" : "failed",
					messageKey: success ? "restore.message.programsFinished" : "restore.message.programsFailed",
					summaryItems: [{
						labelKey: "restore.summary.programs",
						count: request.packageIds.length
					}],
					jobId: start.jobId
				};
			}
			case "drivers": {
				if (request.peripheralIds.length === 0) return {
					status: "skipped",
					messageKey: "restore.message.noDriversSelected",
					summaryItems: []
				};
				let opened = 0;
				let installed = 0;
				for (const peripheralId of request.peripheralIds) try {
					const result = await this.peripherals.install(peripheralId);
					if (result.mode === "winget-install" && result.jobId) {
						await this.waitWingetJob(result.jobId);
						installed += 1;
					} else if (result.mode === "external-page" && request.openOfficialPages) {
						await this.peripherals.openOfficialPage(peripheralId);
						opened += 1;
					}
				} catch {}
				return {
					status: "done",
					messageKey: "restore.message.driversFinished",
					summaryItems: [{
						labelKey: "restore.summary.driversOpened",
						count: opened
					}, {
						labelKey: "restore.summary.driversInstalled",
						count: installed
					}]
				};
			}
			case "files": {
				let restored = 0;
				let skipped = 0;
				for (const backupId of request.backupIds) try {
					const result = await this.backup.restore({
						backupId,
						destinationPath: node_path.default.join(this.documentsPath, "PostFormat", "Restaurado", backupId),
						...request.backupPassphrase ? { passphrase: request.backupPassphrase } : {},
						overwrite: false
					});
					restored += result.filesRestored;
					skipped += result.filesSkipped;
				} catch {
					skipped += 1;
				}
				return {
					status: "done",
					messageKey: request.backupIds.length > 0 ? "restore.message.filesFinished" : "restore.message.filesManual",
					summaryItems: [
						{
							labelKey: "restore.summary.filesRestored",
							count: restored
						},
						{
							labelKey: "restore.summary.filesSkipped",
							count: skipped
						},
						{
							labelKey: "restore.summary.saveGamesSelected",
							count: request.saveGameIds.length
						}
					]
				};
			}
			case "appearance":
				if (request.applyTweakIds.length > 0) {
					const batch = await this.tweaks.apply(request.applyTweakIds, {
						createRestorePoint: true,
						allowAdvanced: false,
						source: "manual"
					});
					return {
						status: batch.success ? "done" : "failed",
						messageKey: batch.success ? "restore.message.appearanceFinished" : "restore.message.appearanceFailed",
						summaryItems: [{
							labelKey: "restore.summary.tweaksApplied",
							count: request.applyTweakIds.length
						}]
					};
				}
				return {
					status: "done",
					messageKey: "restore.message.appearanceManual",
					summaryItems: []
				};
			case "summary":
				if (request.generateReport) await this.generateReport();
				return {
					status: "done",
					messageKey: "restore.message.completed",
					summaryItems: []
				};
		}
	}
	applyOutcome(state, step, outcome) {
		const index = state.steps.findIndex((item) => item.step === step);
		if (index < 0) return;
		state.steps[index] = {
			step,
			status: outcome.status,
			messageKey: outcome.messageKey,
			updatedAt: this.nowIso()
		};
		if (outcome.status !== "failed") {
			const next = nextStep(step);
			if (next) state.currentStep = next;
			else state.completedAt = this.nowIso();
		}
		state.updatedAt = this.nowIso();
	}
	updateStateStep(state, step, status) {
		state.steps = state.steps.map((item) => item.step === step ? {
			...item,
			status,
			updatedAt: this.nowIso()
		} : item);
		state.updatedAt = this.nowIso();
	}
	async waitWingetJob(jobId, timeoutMs = 18e5) {
		const startedAt = Date.now();
		for (;;) {
			const job = await this.winget.getJob(jobId);
			if (!job) return null;
			if ([
				"succeeded",
				"failed",
				"partial",
				"cancelled"
			].includes(job.status)) return job;
			if (Date.now() - startedAt > timeoutMs) return job;
			await new Promise((resolve) => setTimeout(resolve, 700));
		}
	}
	async requireState() {
		const state = await this.readState();
		if (!state) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.restore.notStarted",
			retryable: false
		}));
		return state;
	}
	async readState() {
		try {
			const raw = await readJsonFile(this.statePath, STATE_MAX_BYTES$1);
			if (raw === null) return null;
			const parsed = RestoreWizardStateSchema.safeParse(raw);
			return parsed.success ? parsed.data : null;
		} catch {
			return null;
		}
	}
	async writeState(state) {
		await writeJsonAtomic(this.statePath, RestoreWizardStateSchema.parse(state), this.directory);
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
};
