// src/main/restore/checklistService.ts
var CHECKLIST_FILE = "checklist.json";
var REQUIRED_ITEMS = [
	{
		key: "licensesNoted",
		messageKey: "checklist.item.licensesNoted"
	},
	{
		key: "passwordsExported",
		messageKey: "checklist.item.passwordsExported"
	},
	{
		key: "windowsOfficeKeysNoted",
		messageKey: "checklist.item.windowsOfficeKeysNoted"
	},
	{
		key: "backupVerified",
		messageKey: "checklist.item.backupVerified"
	},
	{
		key: "usbReady",
		messageKey: "checklist.item.usbReady"
	},
	{
		key: "bitlockerRecoveryKeyNoted",
		messageKey: "checklist.item.bitlockerRecoveryKeyNoted"
	},
	{
		key: "networkChipsetDriversDownloaded",
		messageKey: "checklist.item.networkChipsetDriversDownloaded"
	},
	{
		key: "confirmationAccepted",
		messageKey: "checklist.item.confirmationAccepted"
	}
];
var DefaultChecklistService = class {
	filePath;
	directory;
	clock;
	constructor(options) {
		this.directory = node_path.default.join(options.userDataPath, "restore");
		this.filePath = node_path.default.join(this.directory, CHECKLIST_FILE);
		this.clock = options.clock ?? { now: () => /* @__PURE__ */ new Date() };
	}
	async get() {
		return this.buildReadiness(await this.read());
	}
	async update(checklist) {
		const parsed = FormattingChecklistSchema.parse({
			...checklist,
			updatedAt: this.clock.now().toISOString()
		});
		await writeJsonAtomic(this.filePath, parsed, this.directory);
		return this.buildReadiness(parsed);
	}
	buildReadiness(checklist) {
		const missingItemKeys = REQUIRED_ITEMS.filter((item) => checklist[item.key] !== true).map((item) => item.messageKey);
		return FormattingReadinessSchema.parse({
			ready: missingItemKeys.length === 0,
			missingItemKeys,
			checklist
		});
	}
	async read() {
		try {
			const raw = await readJsonFile(this.filePath, 65536);
			if (raw === null) return FormattingChecklistSchema.parse({});
			const parsed = FormattingChecklistSchema.safeParse(raw);
			return parsed.success ? parsed.data : FormattingChecklistSchema.parse({});
		} catch {
			return FormattingChecklistSchema.parse({});
		}
	}
};
