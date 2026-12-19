// src/main/programs/peripheralService.ts
var CUSTOM_FILE = "custom.json";
var CUSTOM_MAX_BYTES = 262144;
var CustomStoreSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	entries: zod.z.array(CustomPeripheralSchema).max(100)
}).strict();
function customEntryToCatalog(entry) {
	return PeripheralCatalogEntrySchema.parse({
		id: entry.id,
		name: entry.name,
		vendor: "Personalizado",
		description: { "pt-BR": "Link oficial adicionado por você." },
		category: "other",
		officialUrl: entry.officialUrl,
		matcher: {}
	});
}
var DefaultPeripheralService = class {
	directory;
	filePath;
	hardware;
	winget;
	openExternal;
	clock;
	logger;
	customCache = null;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "peripherals");
		this.filePath = node_path.default.join(this.directory, CUSTOM_FILE);
		this.hardware = options.hardware;
		this.winget = options.winget;
		this.openExternal = options.openExternal;
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
		this.logger = options.logger;
	}
	async listCatalog() {
		const custom = await this.getCustom();
		return [...PERIPHERAL_CATALOG, ...custom.map(customEntryToCatalog)];
	}
	async suggestForHardware() {
		let gpuVendors = [];
		try {
			const hardware = await this.hardware.detect(false);
			gpuVendors = [...new Set(hardware.gpus.map((gpu) => gpu.vendor))];
		} catch {
			this.logger?.warn("peripherals.hardware_unavailable");
		}
		const suggestions = [];
		for (const entry of await this.listCatalog()) {
			const matcherVendors = entry.matcher.gpuVendors;
			const matchesGpu = matcherVendors.length > 0 && matcherVendors.some((vendor) => gpuVendors.includes(vendor));
			const generic = matcherVendors.length === 0 && entry.matcher.usbVendorIds.length === 0;
			if (!matchesGpu && !generic) continue;
			suggestions.push(PeripheralSuggestionSchema.parse({
				entry,
				reasonKey: matchesGpu ? "peripherals.reason.gpuMatch" : "peripherals.reason.officialSource",
				matchesHardware: matchesGpu
			}));
		}
		return suggestions.sort((a, b) => Number(b.matchesHardware) - Number(a.matchesHardware));
	}
	async install(peripheralId) {
		const entry = await this.resolveEntry(peripheralId);
		if (!entry) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.peripherals.notFound",
			retryable: false
		}));
		if (entry.wingetId) {
			const job = await this.winget.startInstall([entry.wingetId]);
			return PeripheralActionResultSchema.parse({
				mode: "winget-install",
				jobId: job.jobId,
				messageKey: "peripherals.result.wingetStarted"
			});
		}
		return PeripheralActionResultSchema.parse({
			mode: "external-page",
			officialUrl: entry.officialUrl,
			messageKey: "peripherals.result.openOfficialPage"
		});
	}
	async openOfficialPage(peripheralId) {
		const entry = await this.resolveEntry(peripheralId);
		if (!entry) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.peripherals.notFound",
			retryable: false
		}));
		if (!isAllowedExternalUrl(entry.officialUrl)) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.peripherals.hostNotAllowed",
			retryable: false
		}));
		await this.openExternal(entry.officialUrl);
	}
	async addCustom(input) {
		const parsed = CustomPeripheralInputSchema.parse(input);
		const entries = await this.getCustom();
		const entry = CustomPeripheralSchema.parse({
			id: (0, node_crypto.randomUUID)(),
			name: parsed.name,
			officialUrl: parsed.officialUrl,
			createdAt: this.clock.now().toISOString()
		});
		if (entries.length >= 100) throw new AppErrorException(createAppError({
			code: "VALIDATION",
			messageKey: "errors.peripherals.tooManyCustom",
			retryable: false
		}));
		this.customCache = [...entries, entry];
		await this.persistCustom();
		return entry;
	}
	async removeCustom(id) {
		const entries = await this.getCustom();
		const next = entries.filter((entry) => entry.id !== id);
		if (next.length === entries.length) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.peripherals.customNotFound",
			retryable: false
		}));
		this.customCache = next;
		await this.persistCustom();
	}
	async resolveEntry(peripheralId) {
		const builtIn = findPeripheral(peripheralId);
		if (builtIn) return builtIn;
		const custom = (await this.getCustom()).find((entry) => entry.id === peripheralId);
		return custom ? customEntryToCatalog(custom) : null;
	}
	async getCustom() {
		if (this.customCache) return [...this.customCache];
		try {
			const raw = await readJsonFile(this.filePath, CUSTOM_MAX_BYTES);
			if (raw === null) {
				this.customCache = [];
				return [];
			}
			const parsed = CustomStoreSchema.safeParse(raw);
			this.customCache = parsed.success ? parsed.data.entries : [];
		} catch {
			this.customCache = [];
		}
		return [...this.customCache];
	}
	async persistCustom() {
		const store = {
			schemaVersion: 1,
			entries: [...this.customCache ?? []]
		};
		await writeJsonAtomic(this.filePath, store, this.directory);
	}
};
