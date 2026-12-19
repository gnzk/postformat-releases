// src/main/catalog/tweaks/gaming.ts
/** Tweaks de jogos. Nenhum promete FPS mágico; os efeitos são honestos. */
var gamingTweaks = defineTweaks([
	{
		id: "disable-game-dvr",
		name: {
			"pt-BR": "Desativar gravação em segundo plano do Game DVR",
			en: "Disable Game DVR background recording"
		},
		summary: {
			"pt-BR": "Desliga a captura contínua do Xbox Game Bar para o usuário atual.",
			en: "Turns off Xbox Game Bar background capture for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AppCaptureEnabled, HistoricalCaptureEnabled e GameDVR_Enabled como 0 no perfil do usuário.",
				en: "Sets AppCaptureEnabled, HistoricalCaptureEnabled and GameDVR_Enabled to 0 for the current user."
			},
			gains: {
				"pt-BR": "Reduz trabalho de captura em segundo plano e evita gravações inesperadas. O ganho de FPS, quando existe, costuma ser pequeno.",
				en: "Reduces background capture work and prevents unexpected recordings. Any FPS gain is usually small."
			},
			loses: {
				"pt-BR": "Atalhos de gravação do Game Bar deixam de capturar até você reativar.",
				en: "Game Bar recording shortcuts stop capturing until you turn them back on."
			}
		},
		category: "gaming",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "System\\GameConfigStore",
				valueName: "GameDVR_Enabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR",
				valueName: "AppCaptureEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR",
				valueName: "HistoricalCaptureEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			}
		],
		recommendedFor: ["gamer"],
		tags: [
			"game-dvr",
			"captura",
			"xbox"
		]
	},
	{
		id: "enable-game-mode",
		name: {
			"pt-BR": "Ativar o Modo de Jogo do Windows",
			en: "Enable Windows Game Mode"
		},
		summary: {
			"pt-BR": "Pede ao Windows que priorize o jogo em primeiro plano.",
			en: "Asks Windows to prioritize the game in the foreground."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AutoGameModeEnabled e AllowAutoGameMode como 1 no Game Bar do usuário atual.",
				en: "Sets AutoGameModeEnabled and AllowAutoGameMode to 1 in the current user Game Bar settings."
			},
			gains: {
				"pt-BR": "Pode reduzir interrupções de tarefas em segundo plano enquanto um jogo está em primeiro plano. O ganho varia.",
				en: "May reduce background task interruptions while a game is in the foreground. Results vary."
			},
			loses: {
				"pt-BR": "Aplicativos em segundo plano podem receber menos recursos; alguns jogos e capturas podem se comportar de forma diferente.",
				en: "Background apps may receive fewer resources; some games and captures may behave differently."
			}
		},
		category: "gaming",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "AutoGameModeEnabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "AllowAutoGameMode",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}],
		recommendedFor: ["gamer"],
		tags: [
			"game-mode",
			"jogos",
			"prioridade"
		]
	},
	{
		id: "enable-hardware-gpu-scheduling",
		name: {
			"pt-BR": "Ativar agendamento de GPU por hardware",
			en: "Enable hardware-accelerated GPU scheduling"
		},
		summary: {
			"pt-BR": "Ativa o HAGS quando a GPU e o driver oferecem suporte.",
			en: "Enables HAGS when the GPU and driver support it."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define HwSchMode como 2 em GraphicsDrivers. Exige reinício e suporte de GPU/driver.",
				en: "Sets HwSchMode to 2 in GraphicsDrivers. Requires a restart and GPU/driver support."
			},
			gains: {
				"pt-BR": "Pode reduzir a latência de agendamento em alguns jogos e GPUs. O efeito é incerto.",
				en: "May reduce scheduling latency in some games and GPUs. The effect is uncertain."
			},
			loses: {
				"pt-BR": "Pode causar instabilidade ou pior desempenho em drivers específicos; alguns recursos de captura podem mudar.",
				en: "May cause instability or worse performance on specific drivers; some capture features may change."
			}
		},
		category: "gaming",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		compatibility: {
			minBuild: 19041,
			requirements: ["hags"]
		},
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers",
			valueName: "HwSchMode",
			value: {
				type: "REG_DWORD",
				data: 2
			}
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"hags",
			"gpu",
			"agendamento"
		]
	}
]);
