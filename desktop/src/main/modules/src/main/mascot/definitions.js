// src/main/mascot/definitions.ts
/**
* Conteúdo cosmético local do PostFormat. Nada aqui executa comandos, instala
* arquivos, acessa a rede ou modifica o Windows.
*/
var MASCOT_ACCESSORIES = Object.freeze([
	{
		id: "glasses",
		name: {
			"pt-BR": "Óculos de circuito",
			en: "Circuit glasses"
		},
		description: {
			"pt-BR": "Uma lente para enxergar detalhes no estado do PC.",
			en: "A lens for spotting details in your PC state."
		},
		unlockAchievementId: "first-steps"
	},
	{
		id: "hat",
		name: {
			"pt-BR": "Chapéu de ajuste",
			en: "Tuning hat"
		},
		description: {
			"pt-BR": "Usado por quem já aplicou o primeiro ajuste reversível.",
			en: "Worn by those who applied their first reversible tweak."
		},
		unlockAchievementId: "optimizer"
	},
	{
		id: "scarf",
		name: {
			"pt-BR": "Cachecol do guardião",
			en: "Keeper scarf"
		},
		description: {
			"pt-BR": "Um lembrete de que dados importantes merecem backup.",
			en: "A reminder that important data deserves a backup."
		},
		unlockAchievementId: "backup-keeper"
	},
	{
		id: "headphones",
		name: {
			"pt-BR": "Fones de imersão",
			en: "Immersion headset"
		},
		description: {
			"pt-BR": "Para quem já entrou em uma sessão do Game Booster.",
			en: "For those who started a Game Booster session."
		},
		unlockAchievementId: "game-on"
	},
	{
		id: "visor",
		name: {
			"pt-BR": "Visor de rede",
			en: "Network visor"
		},
		description: {
			"pt-BR": "Mostra que você já mediu latência de verdade.",
			en: "Shows that you measured real latency."
		},
		unlockAchievementId: "network-check"
	},
	{
		id: "halo",
		name: {
			"pt-BR": "Auréola da saúde",
			en: "Health halo"
		},
		description: {
			"pt-BR": "Concedida a quem acompanha a Central de Saúde.",
			en: "Granted to those who check the Health Center."
		},
		unlockAchievementId: "health-guardian"
	},
	{
		id: "cape",
		name: {
			"pt-BR": "Capa colecionadora",
			en: "Collector cape"
		},
		description: {
			"pt-BR": "Conquistada ao reunir cinco conquistas.",
			en: "Earned by collecting five achievements."
		},
		unlockAchievementId: "collector"
	},
	{
		id: "crown",
		name: {
			"pt-BR": "Coroa da Faísca",
			en: "Spark crown"
		},
		description: {
			"pt-BR": "Uma coroa para quem completou todas as conquistas públicas.",
			en: "A crown for completing every public achievement."
		},
		unlockAchievementId: "completionist"
	}
]);
var ACHIEVEMENT_DEFINITIONS = Object.freeze([
	{
		id: "first-steps",
		name: {
			"pt-BR": "Primeiros passos",
			en: "First steps"
		},
		description: {
			"pt-BR": "Abriu o PostFormat e conheceu a Faísca.",
			en: "Opened PostFormat and met Spark."
		},
		xp: 20,
		icon: "sparkles",
		secret: false,
		cosmeticAccessoryId: "glasses"
	},
	{
		id: "optimizer",
		name: {
			"pt-BR": "Mão na massa",
			en: "Hands on"
		},
		description: {
			"pt-BR": "Aplicou um ajuste reversível pelo PostFormat.",
			en: "Applied a reversible tweak through PostFormat."
		},
		xp: 40,
		icon: "rocket",
		secret: false,
		cosmeticAccessoryId: "hat"
	},
	{
		id: "undo-master",
		name: {
			"pt-BR": "Caminho de volta",
			en: "Way back"
		},
		description: {
			"pt-BR": "Reverteu um ajuste ou lote usando os snapshots.",
			en: "Reverted a tweak or batch using snapshots."
		},
		xp: 40,
		icon: "shield",
		secret: false
	},
	{
		id: "backup-keeper",
		name: {
			"pt-BR": "Guardião dos dados",
			en: "Data keeper"
		},
		description: {
			"pt-BR": "Concluiu um backup local com verificação.",
			en: "Completed a local backup with verification."
		},
		xp: 60,
		icon: "backup",
		secret: false,
		cosmeticAccessoryId: "scarf"
	},
	{
		id: "health-guardian",
		name: {
			"pt-BR": "Olho na saúde",
			en: "Health watcher"
		},
		description: {
			"pt-BR": "Abriu a Central de Saúde para acompanhar o PC.",
			en: "Opened the Health Center to check the PC."
		},
		xp: 30,
		icon: "heart",
		secret: false,
		cosmeticAccessoryId: "halo"
	},
	{
		id: "cleaner",
		name: {
			"pt-BR": "Espaço limpo",
			en: "Clean space"
		},
		description: {
			"pt-BR": "Concluiu uma limpeza segura com prévia.",
			en: "Completed a safe cleanup with preview."
		},
		xp: 40,
		icon: "sparkles",
		secret: false
	},
	{
		id: "game-on",
		name: {
			"pt-BR": "Sessão iniciada",
			en: "Session started"
		},
		description: {
			"pt-BR": "Iniciou uma sessão do Game Booster.",
			en: "Started a Game Booster session."
		},
		xp: 50,
		icon: "gamepad",
		secret: false,
		cosmeticAccessoryId: "headphones"
	},
	{
		id: "network-check",
		name: {
			"pt-BR": "Radar de rede",
			en: "Network radar"
		},
		description: {
			"pt-BR": "Executou um teste real de latência.",
			en: "Ran a real latency test."
		},
		xp: 30,
		icon: "wifi",
		secret: false,
		cosmeticAccessoryId: "visor"
	},
	{
		id: "vault-keeper",
		name: {
			"pt-BR": "Cofre aberto",
			en: "Vault opened"
		},
		description: {
			"pt-BR": "Criou o cofre local protegido.",
			en: "Created the protected local vault."
		},
		xp: 50,
		icon: "shield",
		secret: false
	},
	{
		id: "customizer",
		name: {
			"pt-BR": "Do seu jeito",
			en: "Your way"
		},
		description: {
			"pt-BR": "Trocou o tema do aplicativo.",
			en: "Changed the app theme."
		},
		xp: 30,
		icon: "palette",
		secret: false
	},
	{
		id: "automator",
		name: {
			"pt-BR": "Piloto automático",
			en: "Autopilot"
		},
		description: {
			"pt-BR": "Criou uma regra condicional de automação.",
			en: "Created a conditional automation rule."
		},
		xp: 50,
		icon: "sparkles",
		secret: false
	},
	{
		id: "maintenance",
		name: {
			"pt-BR": "Em dia",
			en: "Up to date"
		},
		description: {
			"pt-BR": "Executou a manutenção agendada.",
			en: "Ran scheduled maintenance."
		},
		xp: 40,
		icon: "clock",
		secret: false
	},
	{
		id: "deduplicator",
		name: {
			"pt-BR": "Sem cópias",
			en: "No copies"
		},
		description: {
			"pt-BR": "Moveu arquivos duplicados para a Lixeira.",
			en: "Moved duplicate files to the Recycle Bin."
		},
		xp: 40,
		icon: "backup",
		secret: false
	},
	{
		id: "uninstaller",
		name: {
			"pt-BR": "Limpeza de verdade",
			en: "Real cleanup"
		},
		description: {
			"pt-BR": "Desinstalou um programa usando o winget.",
			en: "Uninstalled a program using winget."
		},
		xp: 40,
		icon: "star",
		secret: false
	},
	{
		id: "explorer",
		name: {
			"pt-BR": "Olho nas novidades",
			en: "News watcher"
		},
		description: {
			"pt-BR": "Abriu a tela de Novidades do PostFormat.",
			en: "Opened the PostFormat News screen."
		},
		xp: 20,
		icon: "star",
		secret: false
	},
	{
		id: "collector",
		name: {
			"pt-BR": "Colecionador",
			en: "Collector"
		},
		description: {
			"pt-BR": "Desbloqueou cinco conquistas.",
			en: "Unlocked five achievements."
		},
		xp: 80,
		icon: "trophy",
		secret: false,
		cosmeticAccessoryId: "cape"
	},
	{
		id: "night-owl",
		name: {
			"pt-BR": "Coruja da madrugada",
			en: "Night owl"
		},
		description: {
			"pt-BR": "Abriu o PostFormat entre 00:00 e 05:59.",
			en: "Opened PostFormat between 00:00 and 05:59."
		},
		xp: 30,
		icon: "clock",
		secret: true
	},
	{
		id: "completionist",
		name: {
			"pt-BR": "Faísca completa",
			en: "Complete Spark"
		},
		description: {
			"pt-BR": "Completou todas as conquistas públicas.",
			en: "Completed every public achievement."
		},
		xp: 300,
		icon: "trophy",
		secret: true,
		cosmeticAccessoryId: "crown"
	}
]);
var ACHIEVEMENT_TRIGGERS = {
	"app-open": ["first-steps"],
	"onboarding-completed": [],
	"health-viewed": ["health-guardian"],
	"tweak-applied": ["optimizer"],
	"tweak-reverted": ["undo-master"],
	"backup-completed": ["backup-keeper"],
	"cleanup-completed": ["cleaner"],
	"duplicates-recycled": ["deduplicator"],
	"game-session-started": ["game-on"],
	"latency-tested": ["network-check"],
	"vault-created": ["vault-keeper"],
	"theme-changed": ["customizer"],
	"automation-rule-created": ["automator"],
	"maintenance-run": ["maintenance"],
	"uninstall-completed": ["uninstaller"],
	"catalog-viewed": ["explorer"]
};
var MASCOT_TIPS = Object.freeze([
	{
		id: "tip-health-alert",
		state: "worried",
		messageKey: "mascot.tip.healthAlert",
		params: {},
		priority: 90,
		action: "open-health",
		condition: "health-alert"
	},
	{
		id: "tip-backup-missing",
		state: "thinking",
		messageKey: "mascot.tip.backupMissing",
		params: {},
		priority: 70,
		action: "open-backup",
		condition: "no-backup"
	},
	{
		id: "tip-optimize-first",
		state: "thinking",
		messageKey: "mascot.tip.optimizeFirst",
		params: {},
		priority: 50,
		action: "open-optimize",
		condition: "always"
	},
	{
		id: "tip-customize",
		state: "happy",
		messageKey: "mascot.tip.customize",
		params: {},
		priority: 30,
		action: "open-customize",
		condition: "always"
	}
]);
var REACTIONS = {
	"app-open": {
		state: "happy",
		messageKey: "mascot.reaction.appOpen"
	},
	onboarding: {
		state: "celebrating",
		messageKey: "mascot.reaction.onboarding"
	},
	thinking: {
		state: "thinking",
		messageKey: "mascot.reaction.thinking"
	},
	"tweak-applying": {
		state: "working",
		messageKey: "mascot.reaction.tweakApplying"
	},
	"tweak-success": {
		state: "celebrating",
		messageKey: "mascot.reaction.tweakSuccess"
	},
	"tweak-error": {
		state: "worried",
		messageKey: "mascot.reaction.tweakError"
	},
	"backup-started": {
		state: "working",
		messageKey: "mascot.reaction.backupStarted"
	},
	"backup-success": {
		state: "celebrating",
		messageKey: "mascot.reaction.backupSuccess"
	},
	"backup-error": {
		state: "worried",
		messageKey: "mascot.reaction.backupError"
	},
	"drift-detected": {
		state: "worried",
		messageKey: "mascot.reaction.driftDetected"
	},
	"health-alert": {
		state: "worried",
		messageKey: "mascot.reaction.healthAlert"
	},
	"achievement-unlocked": {
		state: "celebrating",
		messageKey: "mascot.reaction.achievementUnlocked"
	},
	idle: {
		state: "sleeping",
		messageKey: "mascot.reaction.idle"
	},
	"game-boost-started": {
		state: "happy",
		messageKey: "mascot.reaction.gameBoostStarted"
	},
	"game-boost-ended": {
		state: "neutral",
		messageKey: "mascot.reaction.gameBoostEnded"
	}
};
function reactionForEvent(event) {
	const reaction = REACTIONS[event];
	return MascotReactionSchema.parse({
		state: reaction.state,
		messageKey: reaction.messageKey,
		params: {},
		durationMs: event === "achievement-unlocked" ? 7e3 : event === "tweak-error" || event === "backup-error" ? 6e3 : 4500
	});
}
