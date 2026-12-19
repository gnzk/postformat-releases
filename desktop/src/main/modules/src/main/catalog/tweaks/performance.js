// src/main/catalog/tweaks/performance.ts
var performanceTweaks = defineTweaks([
	{
		id: "disable-usb-selective-suspend",
		name: {
			"pt-BR": "Desativar suspensão seletiva USB",
			en: "Disable USB selective suspend"
		},
		summary: {
			"pt-BR": "Evita que dispositivos USB entrem em economia de energia.",
			en: "Keeps USB devices from entering power saving."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define como desabilitada a suspensão seletiva USB no plano de energia ativo, tanto na tomada quanto na bateria.",
				en: "Disables USB selective suspend in the active power plan for both AC and battery."
			},
			gains: {
				"pt-BR": "Pode evitar desconexões ou travadas curtas de mouse, teclado e controles USB. O efeito percebido varia por dispositivo.",
				en: "May prevent brief disconnects or stalls of USB mice, keyboards and controllers. Results vary by device."
			},
			loses: {
				"pt-BR": "O consumo de energia pode aumentar, especialmente em notebooks.",
				en: "Power consumption may increase, especially on laptops."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "powercfgSetting",
			subgroupGuid: "2a737441-1930-4402-8d77-b2bebba308a3",
			settingGuid: "48e6b7a6-50f5-4782-a5d4-53bb8f07e226",
			valueAc: 0,
			valueDc: 0
		}],
		recommendedFor: ["gamer", "work"],
		tags: [
			"usb",
			"energia",
			"input"
		]
	},
	{
		id: "high-performance-power-plan",
		name: {
			"pt-BR": "Ativar o plano de energia de alto desempenho",
			en: "Enable the high performance power plan"
		},
		summary: {
			"pt-BR": "Muda o plano de energia ativo para Alto desempenho.",
			en: "Switches the active power plan to High performance."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Seleciona o plano Alto desempenho interno do Windows.",
				en: "Selects the built-in Windows High performance plan."
			},
			gains: {
				"pt-BR": "Evita reduções agressivas de frequência em cenários específicos. O ganho varia e pode ser pequeno.",
				en: "Avoids aggressive frequency reductions in specific scenarios. Gains vary and may be small."
			},
			loses: {
				"pt-BR": "O consumo de energia e o calor podem aumentar, sobretudo em notebooks.",
				en: "Power consumption and heat may increase, especially on laptops."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "powercfgScheme",
			scheme: "high-performance"
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: ["energia", "desempenho"]
	},
	{
		id: "multimedia-low-latency",
		name: {
			"pt-BR": "Reduzir limitação multimídia e de rede",
			en: "Reduce multimedia and network throttling"
		},
		summary: {
			"pt-BR": "Ajusta a reserva de CPU multimídia e remove o limite de rede do Windows.",
			en: "Adjusts multimedia CPU reservation and removes the Windows network throttle."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define SystemResponsiveness como 10 e NetworkThrottlingIndex como 0xFFFFFFFF para tarefas multimídia.",
				en: "Sets SystemResponsiveness to 10 and NetworkThrottlingIndex to 0xFFFFFFFF for multimedia tasks."
			},
			gains: {
				"pt-BR": "Pode reduzir latência percebida em jogos e áudio em cenários específicos. Não há garantia de FPS ou ping menor.",
				en: "May reduce perceived latency in games and audio in specific scenarios. No FPS or ping improvement is guaranteed."
			},
			loses: {
				"pt-BR": "Processos comuns podem competir mais com tarefas multimídia; o efeito varia por sistema.",
				en: "Regular processes may compete more with multimedia tasks; results vary by system."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile",
			valueName: "SystemResponsiveness",
			value: {
				type: "REG_DWORD",
				data: 10
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile",
			valueName: "NetworkThrottlingIndex",
			value: {
				type: "REG_DWORD",
				data: 4294967295
			}
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"multimidia",
			"rede",
			"latencia"
		]
	},
	{
		id: "game-scheduling-priority",
		name: {
			"pt-BR": "Priorizar tarefas de jogos no MMCSS",
			en: "Prioritize game tasks in MMCSS"
		},
		summary: {
			"pt-BR": "Ajusta prioridade, GPU e agendamento para tarefas registradas como jogos.",
			en: "Adjusts priority, GPU and scheduling for tasks registered as games."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define GPU Priority, Priority, Scheduling Category e SFIO Priority na tarefa Games do perfil multimídia.",
				en: "Sets GPU Priority, Priority, Scheduling Category and SFIO Priority in the Multimedia Games task."
			},
			gains: {
				"pt-BR": "Pode favorecer processos que usam o MMCSS. O efeito é incerto e depende do jogo e do driver.",
				en: "May favour processes using MMCSS. The effect is uncertain and depends on the game and driver."
			},
			loses: {
				"pt-BR": "Tarefas comuns podem ter menos precedência em momentos de carga.",
				en: "Regular tasks may have lower precedence under load."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "GPU Priority",
				value: {
					type: "REG_DWORD",
					data: 8
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "Priority",
				value: {
					type: "REG_DWORD",
					data: 6
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "Scheduling Category",
				value: {
					type: "REG_SZ",
					data: "High"
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games",
				valueName: "SFIO Priority",
				value: {
					type: "REG_SZ",
					data: "High"
				}
			}
		],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"mmcss",
			"jogos",
			"agendamento"
		]
	},
	{
		id: "disable-network-qos-reservation",
		name: {
			"pt-BR": "Desativar reserva de banda do QoS",
			en: "Disable QoS bandwidth reservation"
		},
		summary: {
			"pt-BR": "Remove a fatia de banda que o Windows reserva para QoS.",
			en: "Removes the bandwidth slice Windows reserves for QoS."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define NonBestEffortLimit como 0 na política do agendador de pacotes.",
				en: "Sets NonBestEffortLimit to 0 in the packet scheduler policy."
			},
			gains: {
				"pt-BR": "Em redes antigas ou limitadas, a banda reservada teórica deixa de existir. O ganho real costuma ser imperceptível ou nulo.",
				en: "On old or constrained networks the theoretical reserved bandwidth disappears. Real gains are usually imperceptible or zero."
			},
			loses: {
				"pt-BR": "QoS deixa de ter uma reserva para tráfego prioritário.",
				en: "QoS loses a reservation for prioritized traffic."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "questionable",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\Psched",
			valueName: "NonBestEffortLimit",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"qos",
			"rede",
			"banda"
		]
	},
	{
		id: "processor-performance-boost-aggressive",
		name: {
			"pt-BR": "Usar boost de CPU agressivo na tomada",
			en: "Use aggressive CPU boost on AC power"
		},
		summary: {
			"pt-BR": "Permite boost de processador mais agressivo quando o PC está na tomada.",
			en: "Allows more aggressive processor boost when the PC is on AC power."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define o modo de boost do processador como agressivo na tomada e habilitado na bateria.",
				en: "Sets the processor boost mode to aggressive on AC and enabled on battery."
			},
			gains: {
				"pt-BR": "Pode manter frequências mais altas por mais tempo em cargas curtas. O ganho depende do processador e do resfriamento.",
				en: "May sustain higher clocks longer in short bursts. Gains depend on the CPU and cooling."
			},
			loses: {
				"pt-BR": "Temperatura, consumo e ruído podem aumentar.",
				en: "Temperature, power draw and noise may increase."
			}
		},
		category: "performance",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		compatibility: { requirements: ["ac-power"] },
		operations: [{
			kind: "powercfgSetting",
			subgroupGuid: "54533251-82be-4824-96c1-47b60b740d00",
			settingGuid: "be337238-0d82-4146-a960-4f3749d470c7",
			valueAc: 2,
			valueDc: 1
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"cpu",
			"boost",
			"energia"
		]
	},
	{
		id: "system-cooling-active",
		name: {
			"pt-BR": "Priorizar resfriamento ativo na tomada",
			en: "Prioritize active cooling on AC power"
		},
		summary: {
			"pt-BR": "Faz o Windows preferir ventoinha antes de reduzir desempenho na tomada.",
			en: "Makes Windows prefer fans before reducing performance on AC power."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define a política de resfriamento como ativa na tomada e passiva na bateria.",
				en: "Sets the cooling policy to active on AC and passive on battery."
			},
			gains: {
				"pt-BR": "Pode manter o desempenho por mais tempo sob carga, ao custo de mais ruído.",
				en: "May sustain performance longer under load at the cost of more noise."
			},
			loses: {
				"pt-BR": "As ventoinhas podem girar mais cedo e mais alto.",
				en: "Fans may spin up earlier and louder."
			}
		},
		category: "performance",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "powercfgSetting",
			subgroupGuid: "54533251-82be-4824-96c1-47b60b740d00",
			settingGuid: "94d3a615-a899-4ac5-ae2b-e4d8f634367f",
			valueAc: 1,
			valueDc: 0
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"resfriamento",
			"ventoinha",
			"energia"
		]
	}
]);
