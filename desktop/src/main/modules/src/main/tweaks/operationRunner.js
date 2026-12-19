// src/main/tweaks/operationRunner.ts
/**
* Decide local x helper a partir do plano de comandos, nunca de um booleano
* vindo do catálogo. O helper revalida tudo antes de executar.
*/
var RoutedOperationRunner = class {
	localExecutor;
	helper;
	constructor(options) {
		this.localExecutor = options.localExecutor;
		this.helper = options.helper;
	}
	async execute(operation, options = {}) {
		const security = validateOperationSecurity(operation);
		if (!security.allowed) throw new AppErrorException(createAppError({
			code: "BLOCKED",
			messageKey: security.messageKey,
			params: { kind: operation.kind },
			retryable: false
		}));
		const plan = planOperation(operation);
		if (!plan.ok) throw new AppErrorException(plan.error);
		if (options.dryRun === true) return;
		if (plan.plan.commands.some((command) => command.requiresElevation)) {
			const result = await this.helper.executeOperation(operation, { dryRun: false });
			if (!result.success) throw new AppErrorException(result.error ?? createAppError({
				code: "HELPER_REJECTED",
				messageKey: "errors.helper.commandFailed",
				retryable: false
			}));
			return;
		}
		for (const command of plan.plan.commands) {
			let result;
			try {
				result = await this.localExecutor.run(command);
			} catch (cause) {
				throw new AppErrorException(toAppError(cause, "errors.operation.commandFailed"));
			}
			if (result.timedOut) throw new AppErrorException(createAppError({
				code: "TIMEOUT",
				messageKey: "errors.operation.commandTimedOut",
				params: { purpose: command.purpose },
				retryable: true
			}));
			if (result.exitCode !== 0) throw new AppErrorException(createAppError({
				code: "IO",
				messageKey: "errors.operation.commandFailed",
				params: { purpose: command.purpose },
				retryable: true
			}));
		}
	}
};
