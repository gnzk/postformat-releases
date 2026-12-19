// src/main/recommendation/planner.ts
var RISK_RANK = {
	safe: 0,
	moderate: 1,
	advanced: 2
};
function reason(code, messageKey, params = {}) {
	return {
		code,
		messageKey,
		params
	};
}
function exclusion(tweakId, messageKey, params = {}) {
	return {
		tweakId,
		messageKey,
		params
	};
}
function warning(messageKey, params = {}) {
	return {
		messageKey,
		params
	};
}
function isCandidate(view, profile) {
	if (profile.tweakIds.length > 0) return profile.tweakIds.includes(view.definition.id);
	if (view.definition.recommendedFor.length === 0) return false;
	if (profile.id === "maximum") return true;
	return view.definition.recommendedFor.includes(profile.id);
}
/**
* Constrói um plano auditável. Não aplica nada e não esconde exclusões:
* incompatibilidade, risco, irreversibilidade e estado desconhecido viram
* itens explícitos para a UI.
*/
function buildOptimizationPlan(input) {
	const recommended = [];
	const exclusions = [];
	const includedIds = [];
	const preselectedIds = [];
	let advancedExcluded = 0;
	for (const view of input.views) {
		if (!isCandidate(view, input.profile)) continue;
		const definition = view.definition;
		if (!view.compatibility.supported) {
			const firstIssue = view.compatibility.issues[0];
			exclusions.push(exclusion(definition.id, firstIssue?.messageKey ?? "tweaks.recommendation.incompatible", firstIssue?.params ?? {}));
			continue;
		}
		if (view.status === "unknown") {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.stateUnknown", { status: view.status }));
			continue;
		}
		if (definition.irreversible) {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.irreversibleExcluded"));
			continue;
		}
		if (RISK_RANK[definition.risk] > RISK_RANK[input.profile.riskCeiling]) {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.riskAboveProfile", {
				risk: definition.risk,
				profile: input.profile.id
			}));
			continue;
		}
		if (definition.risk === "advanced" && !input.allowAdvanced) {
			exclusions.push(exclusion(definition.id, "tweaks.recommendation.advancedNeedsOptIn"));
			advancedExcluded += 1;
			continue;
		}
		const alreadyApplied = view.status === "applied";
		const preselected = !alreadyApplied;
		includedIds.push(definition.id);
		if (preselected) preselectedIds.push(definition.id);
		const reasons = [reason("profile-match", "tweaks.recommendation.profileMatch", { profile: input.profile.id })];
		if (definition.risk !== "safe") reasons.push(reason("risk-notice", "tweaks.recommendation.riskNotice", { risk: definition.risk }));
		if (alreadyApplied) reasons.push(reason("already-applied", "tweaks.recommendation.alreadyApplied"));
		else if (view.status === "partial") reasons.push(reason("partial", "tweaks.recommendation.partialState"));
		recommended.push({
			tweakId: definition.id,
			recommended: true,
			preselected,
			risk: definition.risk,
			effect: definition.effect,
			reasons: reasons.slice(0, 6)
		});
	}
	const selectedViews = input.views.filter((view) => preselectedIds.includes(view.definition.id));
	const requiresRestart = selectedViews.some((view) => view.definition.requiresRestart);
	const extraApplied = new Set(preselectedIds);
	const estimatedScoreAfter = extraApplied.size > 0 ? calculateOptimizationScore({
		hardware: input.hardware,
		views: input.views,
		metrics: input.metrics,
		clock: input.clock,
		extraAppliedTweakIds: extraApplied
	}).score : input.score.score;
	const operationCount = selectedViews.reduce((total, view) => total + view.definition.operations.length, 0);
	const estimatedDurationSec = selectedViews.length === 0 ? 0 : Math.min(3600, Math.round(operationCount * 2 + selectedViews.filter((view) => view.definition.requiresElevation).length * 3 + selectedViews.length * 2));
	const warnings = [];
	if (advancedExcluded > 0) warnings.push(warning("tweaks.recommendation.advancedExcludedWarning", { count: advancedExcluded }));
	if (preselectedIds.length === 0) warnings.push(warning("tweaks.recommendation.nothingSelected"));
	if (requiresRestart) warnings.push(warning("tweaks.recommendation.restartRequired"));
	if (input.hardware.deviceType === "laptop" && selectedViews.some((view) => view.definition.category === "performance" || view.definition.tags.includes("energia"))) warnings.push(warning("tweaks.recommendation.laptopPowerWarning"));
	return OptimizationPlanSchema.parse({
		schemaVersion: 1,
		generatedAt: input.clock.now().toISOString(),
		profileId: input.profile.id,
		score: input.score,
		estimatedScoreAfter: Math.min(100, Math.max(input.score.score, estimatedScoreAfter)),
		tweakIds: includedIds,
		preselectedTweakIds: preselectedIds,
		recommended,
		exclusions: exclusions.slice(0, 200),
		warnings: warnings.slice(0, 20),
		requiresRestart,
		estimatedDurationSec
	});
}
var BUILT_IN_PROFILES = Object.freeze([
	{
		schemaVersion: 1,
		id: "gamer",
		name: {
			"pt-BR": "Gamer",
			en: "Gamer"
		},
		description: {
			"pt-BR": "Prioriza resposta em jogos e reduz tarefas de coleta em segundo plano. Inclui ajustes moderados.",
			en: "Prioritizes gaming responsiveness and reduces background collection tasks. Includes moderate changes."
		},
		riskCeiling: "moderate",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "work",
		name: {
			"pt-BR": "Trabalho",
			en: "Work"
		},
		description: {
			"pt-BR": "Privacidade e estabilidade para o dia a dia, sem desativar recursos de produtividade.",
			en: "Privacy and stability for daily use without disabling productivity features."
		},
		riskCeiling: "safe",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "laptop",
		name: {
			"pt-BR": "Notebook",
			en: "Laptop"
		},
		description: {
			"pt-BR": "Ajustes seguros com atenção à autonomia e à temperatura. Não aplica mudanças agressivas de energia.",
			en: "Safe changes with attention to battery life and temperature. No aggressive power changes."
		},
		riskCeiling: "safe",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "balanced",
		name: {
			"pt-BR": "Equilibrado",
			en: "Balanced"
		},
		description: {
			"pt-BR": "Ajustes seguros que reduzem ruído e coleta sem mudar o comportamento principal do PC.",
			en: "Safe changes that reduce noise and collection without changing core PC behaviour."
		},
		riskCeiling: "safe",
		tweakIds: [],
		builtIn: true
	},
	{
		schemaVersion: 1,
		id: "maximum",
		name: {
			"pt-BR": "Máximo",
			en: "Maximum"
		},
		description: {
			"pt-BR": "Inclui todos os ajustes compatíveis. Mudanças moderadas e avançadas exigem revisão; o Modo Inteligente só aplica o que foi permitido.",
			en: "Includes all compatible changes. Moderate and advanced changes require review; Smart Mode only applies what was allowed."
		},
		riskCeiling: "advanced",
		tweakIds: [],
		builtIn: true
	}
].map((definition) => OptimizationProfileDefinitionSchema.parse(definition)));
