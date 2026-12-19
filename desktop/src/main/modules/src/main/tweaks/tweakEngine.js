// src/main/tweaks/tweakEngine.ts
var NOOP_LOGGER = {
	info: () => void 0,
	warn: () => void 0
};
function invalidRequest(messageKey, params = {}) {
	return new AppErrorException(createAppError({
		code: "VALIDATION",
		messageKey,
		params,
		retryable: false
	}));
}
function notFound(tweakId) {
	return new AppErrorException(createAppError({
		code: "NOT_FOUND",
		messageKey: "errors.tweak.notFound",
		params: { tweakId },
		retryable: false
	}));
}
function unsupportedError(issue) {
	return createAppError({
		code: "UNSUPPORTED",
		messageKey: issue.messageKey,
		params: issue.params,
		retryable: false
	});
}
function snapshotError(messageKey) {
	return createAppError({
		code: "SNAPSHOT_FAILED",
		messageKey,
		retryable: true
	});
}
function notRestorableIssue(operation) {
	return {
		code: "not-restorable",
		messageKey: "tweaks.compatibility.notRestorable",
		params: { kind: operation.kind }
	};
}
function killSwitchIssue(tweakId) {
	return {
		code: "kill-switch",
		messageKey: "tweaks.compatibility.killSwitch",
		params: { tweakId }
	};
}
function issueForState(operation, state) {
	if (!isOperationSupported(operation) || state.kind === "unsupported") return {
		code: "unsupported-operation",
		messageKey: state.kind === "unsupported" && state.reason === "operation-unsupported" ? "tweaks.compatibility.operationUnsupported" : "tweaks.compatibility.stateUnknown",
		params: { kind: operation.kind }
	};
	if (!isUsableState(operation, state)) return {
		code: "state-unknown",
		messageKey: "tweaks.compatibility.stateUnknown",
		params: { kind: operation.kind }
	};
	return null;
}
function checkDetailForState(operation, operationIndex, state) {
	const expected = desiredDisplay(operation);
	if (!isOperationSupported(operation) || state.kind === "unsupported") return {
		operationIndex,
		operationKind: operation.kind,
		status: state.kind === "unsupported" && state.reason === "operation-unsupported" ? "not-applicable" : "unknown",
		expected,
		messageKey: state.kind === "unsupported" && state.reason === "operation-unsupported" ? "tweaks.check.operationUnsupported" : state.kind === "unsupported" && state.reason === "invalid-output" ? "tweaks.check.invalidState" : "tweaks.check.inspectionFailed"
	};
	if (!isUsableState(operation, state)) return {
		operationIndex,
		operationKind: operation.kind,
		status: "unknown",
		expected,
		messageKey: state.kind === "registry-value" || state.kind === "registry-key" ? "tweaks.check.valueTypeUnsupported" : "tweaks.check.inspectionFailed"
	};
	const current = currentDisplay(state);
	return {
		operationIndex,
		operationKind: operation.kind,
		status: operationMatchesState(operation, state) ? "matches" : "differs",
		...current ? { current } : {},
		expected
	};
}
function aggregateCheckStatus(details) {
	const matches = details.filter((detail) => detail.status === "matches").length;
	const differs = details.filter((detail) => detail.status === "differs").length;
	if (details.filter((detail) => detail.status === "unknown" || detail.status === "not-applicable").length > 0) return matches > 0 ? "partial" : "unknown";
	if (matches === details.length) return "applied";
	if (differs > 0) return matches > 0 ? "partial" : "not-applied";
	return "unknown";
}
function step(tweakId, status, options = {}) {
	return {
		tweakId,
		status,
		...options.messageKey ? { messageKey: options.messageKey } : {},
		...options.error ? { error: options.error } : {},
		...options.durationMs !== void 0 ? { durationMs: Math.max(0, options.durationMs) } : {}
	};
}
function uniqueIds(ids) {
	return [...new Set(ids)];
}
var DefaultTweakEngine = class {
	definitions;
	definitionById;
	/** Definições já vistas, inclusive retiradas do catálogo, para reverter snapshots. */
	knownDefinitionById;
	killSwitchByTweak;
	inspector;
	executor;
	snapshots;
	history;
	compatibility;
	restorePoints;
	recoveryExporter;
	appVersion;
	clock;
	ids;
	logger;
	mutationChain = Promise.resolve();
	constructor(options) {
		this.definitions = Object.freeze([...options.definitions]);
		this.definitionById = new Map(this.definitions.map((definition) => [definition.id, definition]));
		this.knownDefinitionById = new Map(this.definitionById);
		this.killSwitchByTweak = this.buildKillSwitchMap(options.killedTweaks ?? []);
		this.inspector = options.inspector;
		this.executor = options.executor;
		this.snapshots = options.snapshots;
		this.history = options.history;
		this.compatibility = options.compatibility;
		this.restorePoints = options.restorePoints;
		this.recoveryExporter = options.recoveryExporter;
		this.appVersion = options.appVersion;
		this.clock = options.clock;
		this.ids = options.ids;
		this.logger = options.logger ?? NOOP_LOGGER;
	}
	/**
	* Troca o catálogo ativo. Definições retiradas continuam no mapa interno
	* apenas para permitir reverter snapshots existentes; não entram em list(),
	* planos ou aplicação.
	*/
	setCatalog(definitions, killedTweaks) {
		const nextDefinitions = Object.freeze([...definitions]);
		const nextDefinitionById = new Map(nextDefinitions.map((definition) => [definition.id, definition]));
		const nextKnown = new Map(this.knownDefinitionById);
		for (const definition of nextDefinitions) nextKnown.set(definition.id, definition);
		this.definitions = nextDefinitions;
		this.definitionById = nextDefinitionById;
		this.knownDefinitionById = nextKnown;
		this.killSwitchByTweak = this.buildKillSwitchMap(killedTweaks);
		this.logger.info("tweak.catalog_replaced", {
			definitions: nextDefinitions.length,
			killedTweaks: killedTweaks.length
		});
	}
	buildKillSwitchMap(killedTweaks) {
		return new Map(killedTweaks.map((entry) => [entry.tweakId, {
			reason: entry.reason,
			killedAt: entry.killedAt,
			...entry.replacementTweakId ? { replacementTweakId: entry.replacementTweakId } : {}
		}]));
	}
	async list() {
		await this.primeOperations(this.definitions.flatMap((definition) => definition.operations));
		const active = await this.snapshots.listAllActive();
		const latestByTweak = this.latestSnapshotByTweak(active);
		const views = [];
		for (const definition of this.definitions) {
			const check = await this.checkDefinition(definition);
			views.push(this.buildView(definition, check, latestByTweak.get(definition.id)));
		}
		return views;
	}
	async get(tweakId) {
		const definition = this.definitionById.get(tweakId);
		if (!definition) return null;
		await this.primeOperations(definition.operations);
		const check = await this.checkDefinition(definition);
		const latest = (await this.snapshots.listActive(tweakId))[0];
		return this.buildView(definition, check, latest);
	}
	async check(tweakId) {
		const definition = this.definitionById.get(tweakId);
		if (!definition) throw notFound(tweakId);
		await this.primeOperations(definition.operations);
		return this.checkDefinition(definition);
	}
	async checkAll() {
		await this.primeOperations(this.definitions.flatMap((definition) => definition.operations));
		const results = [];
		for (const definition of this.definitions) results.push(await this.checkDefinition(definition));
		return results;
	}
	async preview(tweakIds, rawOptions) {
		const definitions = this.resolveDefinitions(tweakIds);
		const options = TweakApplyOptionsSchema.parse(rawOptions ?? {});
		await this.primeOperations(definitions.flatMap((definition) => definition.operations));
		const changes = [];
		const unsupported = [];
		let requiresRestart = false;
		let requiresElevation = false;
		const irreversibleTweakIds = [];
		for (const definition of definitions) {
			const plan = await this.planTweak(definition);
			if (plan.issues.length > 0) {
				unsupported.push({
					tweakId: definition.id,
					issues: [...plan.issues]
				});
				continue;
			}
			if (plan.changes.length > 0 && definition.requiresRestart) requiresRestart = true;
			if (plan.changes.length > 0 && definition.irreversible) irreversibleTweakIds.push(definition.id);
			for (const change of plan.changes) {
				requiresElevation ||= change.requiresElevation;
				changes.push({
					tweakId: definition.id,
					operationIndex: change.operationIndex,
					operationKind: change.operation.kind,
					targetLabel: targetLabel(change.operation),
					before: change.before,
					after: change.after,
					requiresElevation: change.requiresElevation,
					reversible: true
				});
			}
		}
		const restorePointPlan = options.createRestorePoint === false ? "disabled-by-user" : await this.restorePoints.getPlan();
		return TweakPreviewSchema.parse({
			createdAt: this.nowIso(),
			changes,
			unsupported,
			requiresRestart,
			requiresElevation,
			irreversibleTweakIds,
			restorePointPlan
		});
	}
	async apply(tweakIds, rawOptions) {
		const definitions = this.resolveDefinitions(tweakIds);
		const options = TweakApplyOptionsSchema.parse(rawOptions ?? {});
		return this.withMutation(() => this.applyInternal(definitions, options));
	}
	async revert(tweakIds, options) {
		const definitions = this.resolveDefinitions(tweakIds, true);
		const dryRun = options?.dryRun === true;
		return this.withMutation(() => this.revertInternal(definitions, dryRun));
	}
	async detectDrift() {
		const active = await this.snapshots.listAllActive();
		await this.primeOperations(active.flatMap((snapshot) => snapshot.entries.map((entry) => entry.operation)));
		const byTweak = /* @__PURE__ */ new Map();
		for (const snapshot of active) {
			const list = byTweak.get(snapshot.tweakId) ?? [];
			list.push(snapshot);
			byTweak.set(snapshot.tweakId, list);
		}
		const reports = [];
		for (const [tweakId, tweakSnapshots] of byTweak) {
			const details = [];
			for (const snapshot of tweakSnapshots) for (const entry of snapshot.entries) {
				const state = await this.inspectSafely(entry.operation);
				details.push(checkDetailForState(entry.operation, entry.operationIndex, state));
			}
			const actualStatus = aggregateCheckStatus(details);
			if (actualStatus === "applied") continue;
			const changedOperationIndexes = [...new Set(details.filter((detail) => detail.status !== "matches").map((detail) => detail.operationIndex))].sort((a, b) => a - b);
			reports.push({
				tweakId,
				expectedStatus: "applied",
				actualStatus,
				changedOperationIndexes,
				detectedAt: this.nowIso()
			});
		}
		return reports;
	}
	async exportRecovery() {
		return this.withMutation(async () => this.recoveryExporter.export(await this.snapshots.listAllActive()));
	}
	async getHistory(limit = 50) {
		if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw invalidRequest("errors.history.invalidLimit");
		return this.history.list(limit);
	}
	async undoBatch(batchId) {
		return this.withMutation(() => this.undoBatchInternal(batchId));
	}
	async undoAll() {
		return this.withMutation(() => this.undoAllInternal());
	}
	async checkDefinition(definition) {
		const hardwareCompatibility = await this.compatibility.evaluate(definition);
		const issues = [...hardwareCompatibility.issues];
		if (this.killSwitchByTweak.has(definition.id)) issues.push(killSwitchIssue(definition.id));
		const details = [];
		for (const [operationIndex, operation] of definition.operations.entries()) {
			const security = validateOperationSecurity(operation);
			if (!security.allowed) {
				issues.push({
					code: "security-blocked",
					messageKey: security.messageKey,
					params: { kind: operation.kind }
				});
				details.push({
					operationIndex,
					operationKind: operation.kind,
					status: "not-applicable",
					expected: desiredDisplay(operation),
					messageKey: security.messageKey
				});
				continue;
			}
			if (!planOperation(operation).ok) {
				issues.push({
					code: "unsupported-operation",
					messageKey: "tweaks.compatibility.operationUnsupported",
					params: { kind: operation.kind }
				});
				details.push({
					operationIndex,
					operationKind: operation.kind,
					status: "not-applicable",
					expected: desiredDisplay(operation),
					messageKey: "tweaks.check.operationUnsupported"
				});
				continue;
			}
			const state = await this.inspectSafely(operation);
			const stateIssue = issueForState(operation, state);
			details.push(checkDetailForState(operation, operationIndex, state));
			if (stateIssue) {
				issues.push(stateIssue);
				continue;
			}
			if (!operationMatchesState(operation, state)) {
				const restoreOperations = deriveRestoreOperations(operation, state);
				if (!isPreviousStateRestorable(operation, state) || restoreOperations.length === 0 || !restoreOperations.every((restoreOperation) => planOperation(restoreOperation).ok)) issues.push(notRestorableIssue(operation));
			}
		}
		const compatibility = {
			supported: hardwareCompatibility.supported && issues.length === 0,
			issues
		};
		const status = compatibility.supported ? aggregateCheckStatus(details) : "not-supported";
		return TweakCheckResultSchema.parse({
			tweakId: definition.id,
			status,
			compatibility,
			details,
			checkedAt: this.nowIso()
		});
	}
	buildView(definition, check, latestSnapshot) {
		const killSwitch = this.killSwitchByTweak.get(definition.id);
		return TweakViewSchema.parse({
			definition,
			status: check.status,
			compatibility: check.compatibility,
			...latestSnapshot ? { appliedAt: latestSnapshot.createdAt } : {},
			lastCheckedAt: check.checkedAt,
			drift: latestSnapshot !== void 0 && check.status !== "applied",
			...killSwitch ? { killSwitch } : {}
		});
	}
	latestSnapshotByTweak(snapshots) {
		const map = /* @__PURE__ */ new Map();
		for (const snapshot of snapshots) if (!map.has(snapshot.tweakId)) map.set(snapshot.tweakId, snapshot);
		return map;
	}
	async primeOperations(operations) {
		if (!this.inspector.prime || operations.length === 0) return;
		try {
			await this.inspector.prime(operations);
		} catch {}
	}
	clearInspectorCache() {
		this.inspector.clear?.();
	}
	async inspectSafely(operation) {
		try {
			return await this.inspector.inspect(operation);
		} catch {
			return {
				kind: "unsupported",
				reason: "inspection-failed"
			};
		}
	}
	resolveDefinitions(tweakIds, includeRetired = false) {
		if (tweakIds.length === 0) throw invalidRequest("errors.tweak.emptySelection");
		const seen = /* @__PURE__ */ new Set();
		const definitions = [];
		const source = includeRetired ? this.knownDefinitionById : this.definitionById;
		for (const tweakId of tweakIds) {
			if (seen.has(tweakId)) throw invalidRequest("errors.tweak.duplicateSelection", { tweakId });
			seen.add(tweakId);
			const definition = source.get(tweakId);
			if (!definition) throw notFound(tweakId);
			definitions.push(definition);
		}
		return definitions;
	}
	async planTweak(definition) {
		const compatibility = await this.compatibility.evaluate(definition);
		const issues = [...compatibility.issues];
		if (this.killSwitchByTweak.has(definition.id)) {
			issues.push(killSwitchIssue(definition.id));
			return {
				definition,
				compatibility: {
					supported: false,
					issues: [...issues]
				},
				changes: [],
				issues
			};
		}
		const changes = [];
		for (const [operationIndex, operation] of definition.operations.entries()) {
			const security = validateOperationSecurity(operation);
			if (!security.allowed) {
				issues.push({
					code: "security-blocked",
					messageKey: security.messageKey,
					params: { kind: operation.kind }
				});
				continue;
			}
			if (!planOperation(operation).ok) {
				issues.push({
					code: "unsupported-operation",
					messageKey: "tweaks.compatibility.operationUnsupported",
					params: { kind: operation.kind }
				});
				continue;
			}
			const state = await this.inspectSafely(operation);
			const stateIssue = issueForState(operation, state);
			if (stateIssue) {
				issues.push(stateIssue);
				continue;
			}
			if (operationMatchesState(operation, state)) continue;
			const restoreOperations = deriveRestoreOperations(operation, state);
			if (!isPreviousStateRestorable(operation, state) || restoreOperations.length === 0 || !restoreOperations.every((restoreOperation) => planOperation(restoreOperation).ok)) {
				issues.push(notRestorableIssue(operation));
				continue;
			}
			const before = currentDisplay(state) ?? {
				exists: false,
				display: "estado atual"
			};
			changes.push({
				operationIndex,
				operation,
				previous: state,
				before,
				after: desiredDisplay(operation),
				requiresElevation: operationRequiresElevation(operation)
			});
		}
		return {
			definition,
			compatibility,
			changes,
			issues
		};
	}
	async applyInternal(definitions, options) {
		const clock = this.batchClock();
		const batchId = this.ids.uuid();
		const selectedIds = definitions.map((definition) => definition.id);
		if (!options.allowAdvanced && definitions.some((definition) => definition.risk === "advanced")) throw new AppErrorException(createAppError({
			code: "PERMISSION_DENIED",
			messageKey: "errors.tweak.advancedNotAllowed",
			retryable: false
		}));
		await this.primeOperations(definitions.flatMap((definition) => definition.operations));
		const plans = [];
		for (const definition of definitions) plans.push(await this.planTweak(definition));
		const unsupported = plans.filter((plan) => plan.issues.length > 0);
		if (unsupported.length > 0) {
			const steps = plans.map((plan) => plan.issues.length > 0 ? step(plan.definition.id, "failed", { error: unsupportedError(plan.issues[0]) }) : step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.unsupportedSelection" }));
			const firstError = unsupportedError(unsupported[0]?.issues[0] ?? {
				code: "unsupported-operation",
				messageKey: "errors.tweak.unsupported",
				params: {}
			});
			if (!options.dryRun) await this.recordHistory({
				batchId,
				action: "apply",
				tweakIds: selectedIds,
				status: "failed",
				error: firstError
			});
			return this.finishBatch({
				batchId,
				action: "apply",
				dryRun: options.dryRun,
				steps,
				success: false,
				rolledBack: false,
				clock
			});
		}
		const effectivePlans = plans.filter((plan) => plan.changes.length > 0);
		if (effectivePlans.length === 0) return this.finishBatch({
			batchId,
			action: "apply",
			dryRun: options.dryRun,
			steps: plans.map((plan) => step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.alreadyApplied" })),
			success: true,
			rolledBack: false,
			clock
		});
		if (options.dryRun) return this.finishBatch({
			batchId,
			action: "apply",
			dryRun: true,
			steps: plans.map((plan) => plan.changes.length > 0 ? step(plan.definition.id, "planned", { messageKey: "tweaks.batch.planned" }) : step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.alreadyApplied" })),
			success: true,
			rolledBack: false,
			clock
		});
		const restorePoint = options.createRestorePoint ? await this.restorePoints.createForApply() : void 0;
		const bundles = [];
		try {
			for (const plan of effectivePlans) bundles.push(await this.createSnapshot(batchId, plan));
		} catch {
			await this.markSnapshotsReverted(bundles.map((bundle) => bundle.snapshot.id), batchId);
			throw new AppErrorException(snapshotError("errors.snapshot.captureFailed"));
		}
		this.clearInspectorCache();
		const attempted = [];
		const steps = [];
		let failure = null;
		for (const plan of plans) {
			if (failure) {
				steps.push(step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.skippedAfterFailure" }));
				continue;
			}
			if (plan.changes.length === 0) {
				steps.push(step(plan.definition.id, "skipped", { messageKey: "tweaks.batch.alreadyApplied" }));
				continue;
			}
			const startedMs = this.clock.now().getTime();
			try {
				for (const change of plan.changes) {
					attempted.push(change);
					await this.executor.execute(change.operation);
				}
				steps.push(step(plan.definition.id, "applied", {
					messageKey: "tweaks.batch.applied",
					durationMs: this.clock.now().getTime() - startedMs
				}));
			} catch (cause) {
				const error = toAppError(cause, "errors.tweak.applyFailed");
				failure = {
					tweakId: plan.definition.id,
					error
				};
				steps.push(step(plan.definition.id, "failed", {
					error,
					durationMs: this.clock.now().getTime() - startedMs
				}));
			}
		}
		if (failure) {
			const rollbackErrors = await this.rollbackChanges(attempted);
			const rolledBack = rollbackErrors.length === 0;
			if (rolledBack) await this.markSnapshotsReverted(bundles.map((bundle) => bundle.snapshot.id), batchId);
			else this.logger.warn("tweak.rollback_failed", { failedSteps: rollbackErrors.length });
			await this.recordHistory({
				batchId,
				action: "apply",
				tweakIds: selectedIds,
				status: rolledBack ? "rolled-back" : "failed",
				error: failure.error
			});
			return this.finishBatch({
				batchId,
				action: "apply",
				dryRun: false,
				steps,
				success: false,
				rolledBack,
				restorePoint,
				clock
			});
		}
		await this.recordHistory({
			batchId,
			action: "apply",
			tweakIds: selectedIds,
			status: "succeeded"
		});
		return this.finishBatch({
			batchId,
			action: "apply",
			dryRun: false,
			steps,
			success: true,
			rolledBack: false,
			restorePoint,
			clock
		});
	}
	async createSnapshot(batchId, plan) {
		const capturedAt = this.nowIso();
		const entries = plan.changes.map((change) => ({
			operationIndex: change.operationIndex,
			operation: change.operation,
			capturedAt,
			previous: change.previous,
			restorable: isPreviousStateRestorable(change.operation, change.previous)
		}));
		const snapshot = {
			schemaVersion: 1,
			id: this.ids.uuid(),
			batchId,
			tweakId: plan.definition.id,
			appVersion: this.appVersion,
			createdAt: capturedAt,
			entries
		};
		await this.snapshots.save(snapshot);
		return {
			snapshot,
			changes: plan.changes
		};
	}
	async rollbackChanges(changes) {
		const errors = [];
		for (const change of [...changes].reverse()) {
			const restoreOperations = deriveRestoreOperations(change.operation, change.previous);
			for (const operation of restoreOperations) try {
				await this.executeIfNeeded(operation);
			} catch (cause) {
				errors.push(toAppError(cause, "errors.tweak.rollbackFailed"));
				this.logger.warn("tweak.rollback_operation_failed", { kind: operation.kind });
			}
		}
		return errors;
	}
	/**
	* Evita comandos inúteis (e falhas de "já não existe") quando uma operação
	* anterior interrompeu o lote antes de mudar o estado. Se o inspetor não
	* conseguir confirmar, executa mesmo assim.
	*/
	async executeIfNeeded(operation) {
		const state = await this.inspectSafely(operation);
		if (state.kind !== "unsupported" && isUsableState(operation, state) && operationMatchesState(operation, state)) return;
		await this.executor.execute(operation);
	}
	async revertInternal(definitions, dryRun) {
		const clock = this.batchClock();
		const batchId = this.ids.uuid();
		const active = await this.snapshots.listAllActive();
		const selectedIds = new Set(definitions.map((definition) => definition.id));
		const relevant = active.filter((snapshot) => selectedIds.has(snapshot.tweakId));
		const basePlan = this.buildRestorePlan(relevant);
		const issues = [...basePlan.issues];
		for (const definition of definitions) if (!relevant.some((snapshot) => snapshot.tweakId === definition.id)) issues.push({
			tweakId: definition.id,
			error: snapshotError("errors.snapshot.notFound")
		});
		if (issues.length > 0) return this.failRestorePreflight({
			action: "revert",
			batchId,
			definitions,
			issues,
			dryRun,
			clock
		});
		const plan = {
			...basePlan,
			issues
		};
		return this.executeRestorePlan({
			action: "revert",
			batchId,
			plan,
			dryRun,
			clock
		});
	}
	async undoBatchInternal(batchId) {
		const clock = this.batchClock();
		const snapshots = await this.snapshots.listForBatch(batchId);
		if (snapshots.length === 0) throw new AppErrorException(createAppError({
			code: "NOT_FOUND",
			messageKey: "errors.tweak.batchNotFound",
			retryable: false
		}));
		const plan = this.buildRestorePlan(snapshots);
		if (plan.issues.length > 0) return this.failRestorePreflight({
			action: "undo-batch",
			batchId: this.ids.uuid(),
			definitions: this.definitionsForPlan(plan),
			issues: plan.issues,
			dryRun: false,
			clock
		});
		const undoBatchId = this.ids.uuid();
		return this.executeRestorePlan({
			action: "undo-batch",
			batchId: undoBatchId,
			plan,
			dryRun: false,
			clock
		});
	}
	async undoAllInternal() {
		const clock = this.batchClock();
		const batchId = this.ids.uuid();
		const active = await this.snapshots.listAllActive();
		if (active.length === 0) return this.finishBatch({
			batchId,
			action: "undo-all",
			dryRun: false,
			steps: [],
			success: true,
			rolledBack: false,
			clock
		});
		const plan = this.buildRestorePlan(active);
		if (plan.issues.length > 0) return this.failRestorePreflight({
			action: "undo-all",
			batchId,
			definitions: this.definitionsForPlan(plan),
			issues: plan.issues,
			dryRun: false,
			clock
		});
		return this.executeRestorePlan({
			action: "undo-all",
			batchId,
			plan,
			dryRun: false,
			clock
		});
	}
	buildRestorePlan(snapshots) {
		const byTweak = /* @__PURE__ */ new Map();
		for (const snapshot of snapshots) {
			const list = byTweak.get(snapshot.tweakId) ?? [];
			list.push(snapshot);
			byTweak.set(snapshot.tweakId, list);
		}
		const groups = [];
		const issues = [];
		const snapshotIds = [];
		for (const [tweakId, tweakSnapshots] of byTweak) {
			const sortedSnapshots = [...tweakSnapshots].sort((a, b) => {
				const byDate = b.createdAt.localeCompare(a.createdAt);
				return byDate !== 0 ? byDate : b.id.localeCompare(a.id);
			});
			const actions = [];
			const groupSnapshotIds = [];
			for (const snapshot of sortedSnapshots) {
				groupSnapshotIds.push(snapshot.id);
				snapshotIds.push(snapshot.id);
				const entries = [...snapshot.entries].sort((a, b) => b.operationIndex - a.operationIndex);
				for (const entry of entries) {
					const restoreOperations = deriveRestoreOperations(entry.operation, entry.previous);
					if (!entry.restorable || restoreOperations.length === 0 || !restoreOperations.every((operation) => planOperation(operation).ok)) {
						issues.push({
							tweakId,
							error: snapshotError("errors.snapshot.notRestorable")
						});
						continue;
					}
					actions.push({
						tweakId,
						snapshotId: snapshot.id,
						originalOperation: entry.operation,
						restoreOperations
					});
				}
			}
			if (actions.length > 0) groups.push({
				tweakId,
				actions,
				snapshotIds: groupSnapshotIds
			});
		}
		return {
			groups,
			issues,
			snapshotIds: [...new Set(snapshotIds)]
		};
	}
	definitionsForPlan(plan) {
		return [.../* @__PURE__ */ new Set([...plan.groups.map((group) => group.tweakId), ...plan.issues.map((issue) => issue.tweakId)])].flatMap((id) => {
			const definition = this.knownDefinitionById.get(id);
			return definition ? [definition] : [];
		});
	}
	async failRestorePreflight(input) {
		const issueById = new Map(input.issues.map((issue) => [issue.tweakId, issue]));
		const steps = input.definitions.map((definition) => {
			const issue = issueById.get(definition.id);
			return issue ? step(definition.id, "failed", { error: issue.error }) : step(definition.id, "skipped", { messageKey: "tweaks.batch.unsupportedSelection" });
		});
		if (!input.dryRun) await this.recordHistory({
			batchId: input.batchId,
			action: input.action,
			tweakIds: input.definitions.map((definition) => definition.id),
			status: "failed",
			error: input.issues[0]?.error
		});
		return this.finishBatch({
			batchId: input.batchId,
			action: input.action,
			dryRun: input.dryRun,
			steps,
			success: false,
			rolledBack: false,
			clock: input.clock
		});
	}
	async executeRestorePlan(input) {
		if (!input.dryRun) this.clearInspectorCache();
		const steps = [];
		const attempted = [];
		let failure = null;
		for (const group of input.plan.groups) {
			if (input.dryRun) {
				steps.push(step(group.tweakId, "planned", { messageKey: "tweaks.batch.planned" }));
				continue;
			}
			if (failure) {
				steps.push(step(group.tweakId, "skipped", { messageKey: "tweaks.batch.skippedAfterFailure" }));
				continue;
			}
			const startedMs = this.clock.now().getTime();
			try {
				for (const action of group.actions) {
					attempted.push(action);
					for (const operation of action.restoreOperations) await this.executeIfNeeded(operation);
				}
				steps.push(step(group.tweakId, "reverted", {
					messageKey: "tweaks.batch.reverted",
					durationMs: this.clock.now().getTime() - startedMs
				}));
			} catch (cause) {
				failure = toAppError(cause, "errors.tweak.revertFailed");
				steps.push(step(group.tweakId, "failed", {
					error: failure,
					durationMs: this.clock.now().getTime() - startedMs
				}));
			}
		}
		if (input.dryRun) return this.finishBatch({
			batchId: input.batchId,
			action: input.action,
			dryRun: true,
			steps,
			success: input.plan.issues.length === 0,
			rolledBack: false,
			clock: input.clock
		});
		if (failure) {
			const rollbackErrors = await this.rollbackRevert(attempted);
			const rolledBack = rollbackErrors.length === 0;
			this.logger.warn("tweak.revert_failed", {
				failedSteps: rollbackErrors.length,
				action: input.action
			});
			await this.recordHistory({
				batchId: input.batchId,
				action: input.action,
				tweakIds: input.plan.groups.map((group) => group.tweakId),
				status: rolledBack ? "rolled-back" : "failed",
				error: failure
			});
			return this.finishBatch({
				batchId: input.batchId,
				action: input.action,
				dryRun: false,
				steps,
				success: false,
				rolledBack,
				clock: input.clock
			});
		}
		await this.markSnapshotsReverted(input.plan.snapshotIds, input.batchId);
		await this.recordHistory({
			batchId: input.batchId,
			action: input.action,
			tweakIds: input.plan.groups.map((group) => group.tweakId),
			status: "succeeded"
		});
		return this.finishBatch({
			batchId: input.batchId,
			action: input.action,
			dryRun: false,
			steps,
			success: true,
			rolledBack: false,
			clock: input.clock
		});
	}
	/**
	* Se uma reversão falhar no meio, reaplica as operações originais já
	* processadas. O objetivo é nunca deixar um estado híbrido silencioso.
	*/
	async rollbackRevert(actions) {
		const errors = [];
		for (const action of [...actions].reverse()) try {
			await this.executeIfNeeded(action.originalOperation);
		} catch (cause) {
			errors.push(toAppError(cause, "errors.tweak.rollbackFailed"));
			this.logger.warn("tweak.revert_rollback_failed", { kind: action.originalOperation.kind });
		}
		return errors;
	}
	async markSnapshotsReverted(snapshotIds, byBatchId) {
		if (snapshotIds.length === 0) return;
		try {
			await this.snapshots.markReverted(uniqueIds(snapshotIds), byBatchId, this.nowIso());
		} catch {
			this.logger.warn("tweak.snapshot_mark_reverted_failed");
		}
	}
	async recordHistory(input) {
		try {
			await this.history.append({
				id: this.ids.uuid(),
				batchId: input.batchId,
				action: input.action,
				tweakIds: [...input.tweakIds],
				status: input.status,
				createdAt: this.nowIso(),
				...input.error ? { error: input.error } : {}
			});
		} catch {
			this.logger.warn("tweak.history_write_failed");
		}
	}
	finishBatch(input) {
		return TweakBatchResultSchema.parse({
			batchId: input.batchId,
			action: input.action,
			dryRun: input.dryRun,
			steps: input.steps,
			success: input.success,
			rolledBack: input.rolledBack,
			...input.restorePoint ? { restorePoint: input.restorePoint } : {},
			startedAt: input.clock.startedAt,
			finishedAt: this.nowIso()
		});
	}
	batchClock() {
		return { startedAt: this.nowIso() };
	}
	nowIso() {
		return this.clock.now().toISOString();
	}
	withMutation(task) {
		const run = this.mutationChain.then(task, task);
		this.mutationChain = run.then(() => void 0, () => void 0);
		return run;
	}
};
