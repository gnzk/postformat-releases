// src/main/tweaks/restorePointService.ts
var COOLDOWN_MS = 864e5;
var STATE_MAX_BYTES = 16384;
var RestorePointStateSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	lastCreatedAt: zod.z.string().datetime({ offset: true }).optional()
}).strict();
/**
* Ponto de restauração do Windows: no máximo um por 24 h. A falha nunca apaga
* os snapshots nem impede o rollback do motor; ela é devolvida no resultado do
* lote para que a UI avise o usuário com honestidade.
*/
var RestorePointService = class {
	creator;
	stateFilePath;
	directory;
	clock;
	logger;
	constructor(options) {
		this.creator = options.creator;
		this.directory = options.stateDirectory;
		this.stateFilePath = node_path.default.join(options.stateDirectory, "restore-point.json");
		this.clock = options.clock;
		this.logger = options.logger;
	}
	async getPlan() {
		const now = this.clock.now();
		const lastCreatedAt = await this.readLastCreatedAt();
		return lastCreatedAt !== null && now.getTime() - lastCreatedAt.getTime() < COOLDOWN_MS ? "recently-created" : "will-attempt";
	}
	async createForApply() {
		const now = this.clock.now();
		const lastCreatedAt = await this.readLastCreatedAt();
		if (lastCreatedAt !== null && now.getTime() - lastCreatedAt.getTime() < COOLDOWN_MS) return {
			attempted: false,
			created: false,
			skippedBecauseRecent: true
		};
		try {
			await this.creator.create();
			try {
				await writeJsonAtomic(this.stateFilePath, {
					schemaVersion: 1,
					lastCreatedAt: now.toISOString()
				}, this.directory);
			} catch {
				this.logger?.warn("restore_point.state_write_failed");
			}
			return {
				attempted: true,
				created: true,
				skippedBecauseRecent: false
			};
		} catch (cause) {
			return {
				attempted: true,
				created: false,
				skippedBecauseRecent: false,
				error: toAppError(cause, "errors.restorePoint.createFailed")
			};
		}
	}
	async readLastCreatedAt() {
		try {
			const raw = await readJsonFile(this.stateFilePath, STATE_MAX_BYTES);
			if (raw === null) return null;
			const parsed = RestorePointStateSchema.safeParse(raw);
			if (!parsed.success || !parsed.data.lastCreatedAt) return null;
			const date = new Date(parsed.data.lastCreatedAt);
			return Number.isFinite(date.getTime()) ? date : null;
		} catch {
			this.logger?.warn("restore_point.state_read_failed");
			return null;
		}
	}
};
/** Adaptador do helper: transforma resposta em erro tipado ou sucesso. */
var HelperRestorePointCreator = class {
	helper;
	constructor(helper) {
		this.helper = helper;
	}
	async create() {
		const result = await this.helper.createRestorePoint();
		if (result.success) return;
		throw new AppErrorException(result.error ?? createAppError({
			code: "RESTORE_POINT_FAILED",
			messageKey: "errors.restorePoint.createFailed",
			retryable: true
		}));
	}
};
