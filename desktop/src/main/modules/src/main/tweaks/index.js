// src/main/tweaks/index.ts
/**
* Composição do motor no processo main (NÃO elevado). Toda mutação local é
* feita com `allowElevation: false`; quando o plano exige privilégio, o
* `RoutedOperationRunner` delega ao helper, que revalida a operação.
*/
function createTweakEngine(options) {
	const clock = { now: () => /* @__PURE__ */ new Date() };
	const ids = { uuid: () => (0, node_crypto.randomUUID)() };
	const tweaksDirectory = node_path.default.join(options.userDataPath, "tweaks");
	const localExecutor = new NodeCommandExecutor({
		mode: "real",
		allowElevation: false
	});
	const snapshots = new FileSnapshotRepository(node_path.default.join(tweaksDirectory, "snapshots"));
	const history = new FileHistoryRepository(tweaksDirectory);
	const restorePoints = new RestorePointService({
		creator: new HelperRestorePointCreator(options.helper),
		stateDirectory: tweaksDirectory,
		clock,
		logger: options.logger
	});
	const recoveryExporter = new RecoveryExporter({
		rootDirectory: node_path.default.join(options.documentsPath, "PostFormat", "Recuperacao"),
		clock,
		appVersion: options.appVersion
	});
	return new DefaultTweakEngine({
		definitions: options.definitions ?? BUILT_IN_TWEAKS,
		...options.killedTweaks ? { killedTweaks: options.killedTweaks } : {},
		inspector: new WindowsStateInspector({ executor: localExecutor }),
		executor: new RoutedOperationRunner({
			localExecutor,
			helper: options.helper
		}),
		snapshots,
		history,
		compatibility: options.compatibility,
		restorePoints,
		recoveryExporter,
		appVersion: options.appVersion,
		clock,
		ids,
		logger: options.logger
	});
}
