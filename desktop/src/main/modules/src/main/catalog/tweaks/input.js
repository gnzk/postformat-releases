// src/main/catalog/tweaks/input.ts
/**
* Periféricos e Input. São preferências subjetivas: nenhuma entra em perfis
* automáticos. O usuário escolhe manualmente e pode reverter.
*/
var inputTweaks = defineTweaks([
	{
		id: "disable-mouse-acceleration",
		name: {
			"pt-BR": "Desativar aceleração do mouse",
			en: "Disable mouse acceleration"
		},
		summary: {
			"pt-BR": "Remove a aceleração de ponteiro do Windows e usa movimento linear.",
			en: "Removes Windows pointer acceleration and uses linear movement."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define MouseSpeed, MouseThreshold1 e MouseThreshold2 como 0 nas preferências do mouse do usuário.",
				en: "Sets MouseSpeed, MouseThreshold1 and MouseThreshold2 to 0 in the user mouse preferences."
			},
			gains: {
				"pt-BR": "O movimento do mouse fica mais previsível e consistente, o que muitos jogadores preferem.",
				en: "Mouse movement becomes more predictable and consistent, which many players prefer."
			},
			loses: {
				"pt-BR": "Movimentos rápidos podem exigir mais deslocamento físico; a sensação muda em aplicativos e jogos.",
				en: "Fast movements may require more physical travel; the feel changes in apps and games."
			}
		},
		category: "input",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Control Panel\\Mouse",
				valueName: "MouseSpeed",
				value: {
					type: "REG_SZ",
					data: "0"
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Control Panel\\Mouse",
				valueName: "MouseThreshold1",
				value: {
					type: "REG_SZ",
					data: "0"
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Control Panel\\Mouse",
				valueName: "MouseThreshold2",
				value: {
					type: "REG_SZ",
					data: "0"
				}
			}
		],
		recommendedFor: [],
		tags: [
			"mouse",
			"aceleracao",
			"input"
		]
	},
	{
		id: "fast-keyboard-repeat",
		name: {
			"pt-BR": "Acelerar repetição do teclado",
			en: "Speed up keyboard repeat"
		},
		summary: {
			"pt-BR": "Reduz o atraso inicial e aumenta a taxa de repetição do teclado.",
			en: "Reduces the initial delay and increases the keyboard repeat rate."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define KeyboardDelay como 0 e KeyboardSpeed como 31 nas preferências do teclado do usuário.",
				en: "Sets KeyboardDelay to 0 and KeyboardSpeed to 31 in the user keyboard preferences."
			},
			gains: {
				"pt-BR": "A repetição de teclas começa mais rápido e fica mais ágil.",
				en: "Key repeat starts sooner and feels faster."
			},
			loses: {
				"pt-BR": "Pode ser fácil repetir caracteres sem querer em jogos, editores e formulários.",
				en: "It may be easy to repeat characters accidentally in games, editors and forms."
			}
		},
		category: "input",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Control Panel\\Keyboard",
			valueName: "KeyboardDelay",
			value: {
				type: "REG_SZ",
				data: "0"
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Control Panel\\Keyboard",
			valueName: "KeyboardSpeed",
			value: {
				type: "REG_SZ",
				data: "31"
			}
		}],
		recommendedFor: [],
		tags: [
			"teclado",
			"repeticao",
			"input"
		]
	},
	{
		id: "increase-mouse-data-queue",
		name: {
			"pt-BR": "Aumentar a fila de dados do mouse",
			en: "Increase the mouse data queue"
		},
		summary: {
			"pt-BR": "Aumenta a fila do driver de mouse para absorver picos de eventos.",
			en: "Increases the mouse driver queue to absorb event bursts."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define MouseDataQueueSize como 20 na chave dos drivers de mouse.",
				en: "Sets MouseDataQueueSize to 20 in the mouse driver key."
			},
			gains: {
				"pt-BR": "Pode evitar perda de eventos em picos de polling. O efeito é incerto e depende do driver.",
				en: "May prevent lost events during polling bursts. The effect is uncertain and driver-dependent."
			},
			loses: {
				"pt-BR": "Precisa reiniciar; em alguns sistemas pode adicionar atraso ou não ter efeito.",
				en: "Requires a restart; on some systems it may add latency or have no effect."
			}
		},
		category: "input",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "SYSTEM\\CurrentControlSet\\Services\\mouclass\\Parameters",
			valueName: "MouseDataQueueSize",
			value: {
				type: "REG_DWORD",
				data: 20
			}
		}],
		recommendedFor: [],
		tags: [
			"mouse",
			"driver",
			"fila",
			"input"
		]
	}
]);
