// src/main/catalog/tweaks/storage.ts
/** Tweaks de armazenamento já existentes; a Fase 5 amplia esta categoria. */
var storageTweaks = defineTweaks([{
	id: "disable-hibernation",
	name: {
		"pt-BR": "Desativar a hibernação",
		en: "Disable hibernation"
	},
	summary: {
		"pt-BR": "Desliga a hibernação e libera o espaço do arquivo hiberfil.sys.",
		en: "Turns off hibernation and frees the hiberfil.sys space."
	},
	description: {
		whatItDoes: {
			"pt-BR": "Executa powercfg /hibernate off e remove o arquivo de hibernação.",
			en: "Runs powercfg /hibernate off and removes the hibernation file."
		},
		gains: {
			"pt-BR": "Libera espaço em disco equivalente à memória RAM configurada.",
			en: "Frees disk space roughly equal to configured RAM."
		},
		loses: {
			"pt-BR": "Você perde a hibernação e a Inicialização Rápida. Notebooks podem desligar mais lentamente.",
			en: "You lose hibernation and Fast Startup. Laptops may shut down more slowly."
		}
	},
	category: "storage",
	risk: "moderate",
	effect: "small",
	requiresRestart: true,
	requiresElevation: true,
	operations: [{
		kind: "powercfgHibernate",
		enabled: false
	}],
	recommendedFor: ["gamer", "maximum"],
	tags: [
		"hibernacao",
		"disco",
		"energia"
	]
}]);
Object.freeze({
	privacy: privacyTweaks,
	performance: performanceTweaks,
	interface: interfaceTweaks,
	gaming: gamingTweaks,
	input: inputTweaks,
	network: networkTweaks,
	startup: startupTweaks,
	services: servicesTweaks,
	debloat: debloatTweaks,
	storage: storageTweaks
});
var ALL_BUILT_IN_TWEAKS = Object.freeze([
	...privacyTweaks,
	...performanceTweaks,
	...interfaceTweaks,
	...gamingTweaks,
	...inputTweaks,
	...networkTweaks,
	...startupTweaks,
	...servicesTweaks,
	...debloatTweaks,
	...storageTweaks
]);
