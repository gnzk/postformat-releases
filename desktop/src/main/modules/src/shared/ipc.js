// src/shared/ipc.ts
/**
* Schemas de request do IPC (somente main). O preload importa apenas
* `ipc-channels.ts` para continuar compatível com o sandbox.
*/
var IpcSetLocaleRequestSchema = zod.z.object({ locale: LocaleSchema }).strict();
var IpcOpenExternalRequestSchema = zod.z.object({ url: HttpsUrlSchema }).strict();
var TweakIdsSchema = zod.z.array(StableIdSchema).min(1).max(200).refine((ids) => new Set(ids).size === ids.length, "Tweak repetido na seleção");
var IpcTweaksCheckRequestSchema = zod.z.object({ tweakId: StableIdSchema }).strict();
var IpcTweaksPreviewRequestSchema = zod.z.object({
	tweakIds: TweakIdsSchema,
	options: TweakApplyOptionsSchema.optional()
}).strict();
var IpcTweaksApplyRequestSchema = IpcTweaksPreviewRequestSchema;
var IpcTweaksRevertRequestSchema = zod.z.object({
	tweakIds: TweakIdsSchema,
	dryRun: zod.z.boolean().prefault(false)
}).strict();
var IpcTweaksHistoryRequestSchema = zod.z.object({ limit: zod.z.number().int().min(1).max(500).optional() }).strict();
var IpcTweaksUndoBatchRequestSchema = zod.z.object({ batchId: UuidSchema }).strict();
var IpcHardwareDetectRequestSchema = zod.z.object({ force: zod.z.boolean().prefault(false) }).strict();
var IpcRecommendationGetPlanRequestSchema = zod.z.object({ profileId: OptimizationProfileIdSchema }).strict();
var IpcRecommendationApplySmartRequestSchema = SmartOptimizationRequestSchema;
var IpcNetworkLatencyTestRequestSchema = LatencyTestRequestSchema;
var IpcNetworkLatencyHistoryRequestSchema = zod.z.object({ limit: zod.z.number().int().min(1).max(100).optional() }).strict();
var IpcJobIdRequestSchema = zod.z.object({ jobId: JobIdSchema }).strict();
var IpcBackupIdRequestSchema = zod.z.object({ backupId: UuidSchema }).strict();
var IpcBackupVerifyRequestSchema = zod.z.object({
	backupId: UuidSchema,
	mode: zod.z.enum(["sample", "full"]).optional()
}).strict();
var IpcPeripheralIdRequestSchema = zod.z.object({ peripheralId: StableIdSchema }).strict();
var IpcCustomPeripheralIdRequestSchema = zod.z.object({ id: UuidSchema }).strict();
var IpcPickDirectoryRequestSchema = zod.z.object({ title: zod.z.string().min(1).max(120).optional() }).strict();
var IpcPickFilesRequestSchema = zod.z.object({
	title: zod.z.string().min(1).max(120).optional(),
	filters: zod.z.array(zod.z.object({
		name: zod.z.string().min(1).max(80),
		extensions: zod.z.array(zod.z.string().regex(/^[A-Za-z0-9]+$/, "Extensão inválida")).min(1).max(20)
	}).strict()).max(10).optional()
}).strict();
var IpcGameIdRequestSchema = zod.z.object({ gameId: GameIdSchema }).strict();
var IpcSavesDetectRequestSchema = zod.z.object({ gameIds: zod.z.array(GameIdSchema).min(1).max(500) }).strict();
var IpcSavesManifestRequestSchema = zod.z.object({ forceRefresh: zod.z.boolean().prefault(false) }).strict();
var IpcVaultEntryIdRequestSchema = zod.z.object({ entryId: UuidSchema }).strict();
var IpcChecklistUpdateRequestSchema = zod.z.object({ checklist: FormattingChecklistSchema }).strict();
var IpcRestoreStartRequestSchema = zod.z.object({ profileId: UuidSchema }).strict();
var IpcRestoreSkipStepRequestSchema = zod.z.object({ step: RestoreStepIdSchema }).strict();
var IpcRestoreAutomaticRequestSchema = zod.z.object({ enabled: zod.z.boolean() }).strict();
var IpcDuplicateScanRequestSchema = zod.z.object({ rootPath: WindowsAbsolutePathSchema }).strict();
var IpcUninstallerScanRequestSchema = zod.z.object({ appId: zod.z.string().regex(/^[a-f0-9]{64}$/) }).strict();
var IpcGameBoosterSaveProfileRequestSchema = zod.z.object({
	draft: GameProfileDraftSchema,
	profileId: UuidSchema.optional()
}).strict();
var IpcGameBoosterProfileRequestSchema = zod.z.object({ profileId: UuidSchema }).strict();
var IpcAutomationSaveRuleRequestSchema = zod.z.object({
	draft: AutomationRuleDraftSchema,
	ruleId: UuidSchema.optional()
}).strict();
var IpcAutomationRuleRequestSchema = zod.z.object({ ruleId: UuidSchema }).strict();
var IpcAutomationSetRuleRequestSchema = zod.z.object({
	ruleId: UuidSchema,
	enabled: zod.z.boolean()
}).strict();
var IpcMascotReactRequestSchema = zod.z.object({ event: MascotEventTypeSchema }).strict();
var IpcMascotTipSeenRequestSchema = zod.z.object({ tipId: StableIdSchema }).strict();
var IpcAchievementIdRequestSchema = zod.z.object({ achievementId: StableIdSchema }).strict();
var IpcAchievementEventRequestSchema = zod.z.object({ event: AchievementEventSchema }).strict();
var IpcProfileSwitchRequestSchema = zod.z.object({ profileId: UuidSchema }).strict();
var IpcAuthCancelDiscordRequestSchema = zod.z.object({ flowId: UuidSchema }).strict();
var IpcShareIdRequestSchema = zod.z.object({ shareId: UuidSchema }).strict();
var ipcRequestSchemas = {
	"app:get-info": zod.z.void(),
	"app:set-locale": IpcSetLocaleRequestSchema,
	"app:open-external": IpcOpenExternalRequestSchema,
	"app:show-main": zod.z.void(),
	"logs:export": zod.z.void(),
	"helper:get-status": zod.z.void(),
	"tweaks:list": zod.z.void(),
	"tweaks:check": IpcTweaksCheckRequestSchema,
	"tweaks:check-all": zod.z.void(),
	"tweaks:preview": IpcTweaksPreviewRequestSchema,
	"tweaks:apply": IpcTweaksApplyRequestSchema,
	"tweaks:revert": IpcTweaksRevertRequestSchema,
	"tweaks:detect-drift": zod.z.void(),
	"tweaks:history": IpcTweaksHistoryRequestSchema,
	"tweaks:export-recovery": zod.z.void(),
	"tweaks:undo-batch": IpcTweaksUndoBatchRequestSchema,
	"tweaks:undo-all": zod.z.void(),
	"hardware:detect": IpcHardwareDetectRequestSchema,
	"hardware:get-cached": zod.z.void(),
	"recommendation:get-score": zod.z.void(),
	"recommendation:get-plan": IpcRecommendationGetPlanRequestSchema,
	"recommendation:get-profiles": zod.z.void(),
	"recommendation:apply-smart": IpcRecommendationApplySmartRequestSchema,
	"network:run-latency-test": IpcNetworkLatencyTestRequestSchema,
	"network:get-latency-history": IpcNetworkLatencyHistoryRequestSchema,
	"network:compare-latency": zod.z.void(),
	"network:flush-dns": zod.z.void(),
	"catalog:get-view": zod.z.void(),
	"catalog:refresh": zod.z.void(),
	"catalog:get-changelog": zod.z.void(),
	"catalog:get-themes": zod.z.void(),
	"catalog:get-kill-switches": zod.z.void(),
	"tray:get-settings": zod.z.void(),
	"tray:update-settings": TraySettingsSchema,
	"overlay:get-settings": zod.z.void(),
	"overlay:update-settings": OverlaySettingsSchema,
	"overlay:get-metrics": zod.z.void(),
	"dialogs:pick-directory": IpcPickDirectoryRequestSchema,
	"dialogs:pick-files": IpcPickFilesRequestSchema,
	"winget:get-status": zod.z.void(),
	"winget:ensure-app-installer": zod.z.void(),
	"winget:get-catalog": zod.z.void(),
	"winget:get-installed": zod.z.void(),
	"winget:get-upgrades": zod.z.void(),
	"winget:start-install": WingetActionRequestSchema,
	"winget:start-upgrade": WingetActionRequestSchema,
	"winget:get-job": IpcJobIdRequestSchema,
	"winget:cancel": IpcJobIdRequestSchema,
	"peripherals:list": zod.z.void(),
	"peripherals:suggest": zod.z.void(),
	"peripherals:install": IpcPeripheralIdRequestSchema,
	"peripherals:open-page": IpcPeripheralIdRequestSchema,
	"peripherals:add-custom": CustomPeripheralInputSchema,
	"peripherals:remove-custom": IpcCustomPeripheralIdRequestSchema,
	"backup:get-presets": zod.z.void(),
	"backup:preview": BackupPreviewRequestSchema,
	"backup:start": BackupStartRequestSchema,
	"backup:get-job": IpcJobIdRequestSchema,
	"backup:cancel": IpcJobIdRequestSchema,
	"backup:get-history": zod.z.void(),
	"backup:verify": IpcBackupVerifyRequestSchema,
	"backup:get-manifest": IpcBackupIdRequestSchema,
	"backup:restore": BackupRestoreRequestSchema,
	"games:scan": zod.z.void(),
	"games:get-library": zod.z.void(),
	"games:add-manual": ManualGameInputSchema,
	"games:remove": IpcGameIdRequestSchema,
	"saves:get-manifest": IpcSavesManifestRequestSchema,
	"saves:detect": IpcSavesDetectRequestSchema,
	"saves:get-last": zod.z.void(),
	"vault:get-state": zod.z.void(),
	"vault:create": CreateVaultRequestSchema,
	"vault:unlock": UnlockVaultRequestSchema,
	"vault:lock": zod.z.void(),
	"vault:list": zod.z.void(),
	"vault:get-entry": IpcVaultEntryIdRequestSchema,
	"vault:save-entry": SaveVaultEntryRequestSchema,
	"vault:delete-entry": DeleteVaultEntryRequestSchema,
	"vault:change-secret": ChangeVaultSecretRequestSchema,
	"vault:update-settings": VaultSettingsSchema,
	"checklist:get": zod.z.void(),
	"checklist:update": IpcChecklistUpdateRequestSchema,
	"restore:start": IpcRestoreStartRequestSchema,
	"restore:get-state": zod.z.void(),
	"restore:run-step": RestoreStepRequestSchema,
	"restore:skip-step": IpcRestoreSkipStepRequestSchema,
	"restore:set-automatic": IpcRestoreAutomaticRequestSchema,
	"restore:get-guide": zod.z.void(),
	"restore:generate-unattend": UnattendOptionsSchema,
	"restore:generate-report": zod.z.void(),
	"restore:reset": zod.z.void(),
	"health:get-overview": zod.z.void(),
	"health:get-disk-health": zod.z.void(),
	"health:get-temperatures": zod.z.void(),
	"health:get-battery": zod.z.void(),
	"health:get-boot-history": zod.z.void(),
	"health:get-bluescreens": zod.z.void(),
	"health:generate-report": HealthReportOptionsSchema,
	"processes:list": zod.z.void(),
	"processes:terminate": TerminateProcessRequestSchema,
	"processes:knowledge": zod.z.void(),
	"storage:analyze": zod.z.void(),
	"storage:preview-cleanup": zod.z.void(),
	"storage:run-cleanup": CleanupRunRequestSchema,
	"storage:find-duplicates": IpcDuplicateScanRequestSchema,
	"storage:recycle-duplicates": RecycleDuplicatesRequestSchema,
	"uninstaller:list-installed": zod.z.void(),
	"uninstaller:uninstall": UninstallRequestSchema,
	"uninstaller:scan-leftovers": IpcUninstallerScanRequestSchema,
	"uninstaller:remove-leftovers": RemoveLeftoversRequestSchema,
	"maintenance:get-schedule": zod.z.void(),
	"maintenance:update-schedule": MaintenanceScheduleSchema,
	"maintenance:run-now": zod.z.void(),
	"maintenance:get-last-run": zod.z.void(),
	"game-booster:get-settings": zod.z.void(),
	"game-booster:update-settings": GameBoosterSettingsSchema,
	"game-booster:get-profiles": zod.z.void(),
	"game-booster:save-profile": IpcGameBoosterSaveProfileRequestSchema,
	"game-booster:delete-profile": IpcGameBoosterProfileRequestSchema,
	"game-booster:get-active-session": zod.z.void(),
	"game-booster:get-overlay-metrics": zod.z.void(),
	"automation:list-rules": zod.z.void(),
	"automation:save-rule": IpcAutomationSaveRuleRequestSchema,
	"automation:delete-rule": IpcAutomationRuleRequestSchema,
	"automation:set-rule-enabled": IpcAutomationSetRuleRequestSchema,
	"automation:get-context": zod.z.void(),
	"automation:evaluate": zod.z.void(),
	"automation:apply-rule": IpcAutomationRuleRequestSchema,
	"mascot:get-state": zod.z.void(),
	"mascot:get-accessories": zod.z.void(),
	"mascot:update-customization": MascotCustomizationSchema,
	"mascot:react": IpcMascotReactRequestSchema,
	"mascot:get-tip": zod.z.void(),
	"mascot:mark-tip-seen": IpcMascotTipSeenRequestSchema,
	"achievements:list": zod.z.void(),
	"achievements:mark-seen": IpcAchievementIdRequestSchema,
	"achievements:record-event": IpcAchievementEventRequestSchema,
	"profile:list-profiles": zod.z.void(),
	"profile:get-active": zod.z.void(),
	"profile:create": ProfileCreateRequestSchema,
	"profile:switch": IpcProfileSwitchRequestSchema,
	"profile:update": ProfileSchema,
	"profile:complete-onboarding": zod.z.void(),
	"profile:delete": ProfileDeleteRequestSchema,
	"profile:get-security": zod.z.void(),
	"profile:set-lock": ProfileLockSetupRequestSchema,
	"profile:remove-lock": ProfileUnlockRequestSchema,
	"profile:change-secret": ProfileChangeSecretRequestSchema,
	"profile:lock": zod.z.void(),
	"profile:unlock": ProfileUnlockRequestSchema,
	"profile:export": ProfileExportRequestSchema,
	"profile:inspect-import": ProfileImportInspectRequestSchema,
	"profile:apply-import": ProfileImportApplyRequestSchema,
	"auth:get-configuration": zod.z.void(),
	"auth:get-session": zod.z.void(),
	"auth:start-discord": zod.z.void(),
	"auth:cancel-discord": IpcAuthCancelDiscordRequestSchema,
	"auth:continue-local": LocalLoginRequestSchema,
	"auth:continue-guest": zod.z.void(),
	"auth:logout": zod.z.void(),
	"auth:delete-account": DeleteAccountRequestSchema,
	"auth:export-data": DataExportRequestSchema,
	"cloud:get-status": zod.z.void(),
	"cloud:configure": CloudConfigurationSchema,
	"cloud:sync": CloudSyncRequestSchema,
	"cloud:resolve-conflict": ResolveCloudConflictRequestSchema,
	"cloud:wipe": zod.z.void(),
	"cloud:create-share": CreateShareRequestSchema,
	"cloud:revoke-share": IpcShareIdRequestSchema,
	"cloud:list-shares": zod.z.void(),
	"update:get-status": zod.z.void(),
	"update:check": zod.z.void(),
	"update:download": zod.z.void(),
	"update:install": zod.z.void(),
	"release:get-status": zod.z.void(),
	"release:check": zod.z.void(),
	"release:open-download": zod.z.void()
};
zod.z.object({
	ok: zod.z.literal(false),
	error: AppErrorSchema
}).strict();
