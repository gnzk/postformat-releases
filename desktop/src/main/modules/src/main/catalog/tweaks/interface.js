// src/main/catalog/tweaks/interface.ts
/**
* Ajustes de interface são subjetivos: nenhum deles entra em perfis de
* otimização automática. O usuário escolhe manualmente.
*/
var interfaceTweaks = defineTweaks([
	{
		id: "classic-context-menu",
		name: {
			"pt-BR": "Usar o menu de contexto clássico",
			en: "Use the classic context menu"
		},
		summary: {
			"pt-BR": "Exibe o menu de botão direito clássico do Windows 10 no Windows 11.",
			en: "Shows the classic Windows 10 right-click menu on Windows 11."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Cria a chave InprocServer32 vazia que instrui o Explorer a usar o menu de contexto clássico.",
				en: "Creates the empty InprocServer32 key that tells Explorer to use the classic context menu."
			},
			gains: {
				"pt-BR": "O menu de contexto volta a mostrar todas as ações sem o segundo clique.",
				en: "The context menu shows all actions again without the extra click."
			},
			loses: {
				"pt-BR": "O visual do menu deixa de seguir o novo design do Windows 11.",
				en: "The menu no longer follows the Windows 11 redesign."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: { windowsVersions: ["11"] },
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Classes\\CLSID\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\InprocServer32",
			valueName: "",
			value: {
				type: "REG_SZ",
				data: ""
			}
		}],
		recommendedFor: [],
		tags: [
			"explorer",
			"menu",
			"interface"
		]
	},
	{
		id: "enable-dark-mode",
		name: {
			"pt-BR": "Ativar modo escuro",
			en: "Enable dark mode"
		},
		summary: {
			"pt-BR": "Define o modo escuro para aplicativos e para o Windows.",
			en: "Sets dark mode for apps and Windows."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AppsUseLightTheme e SystemUsesLightTheme como 0 no usuário atual.",
				en: "Sets AppsUseLightTheme and SystemUsesLightTheme to 0 for the current user."
			},
			gains: {
				"pt-BR": "Interface mais escura em aplicativos e elementos do sistema que respeitam o tema.",
				en: "A darker interface in apps and system elements that follow the theme."
			},
			loses: {
				"pt-BR": "Alguns aplicativos podem exigir reinício para atualizar o tema.",
				en: "Some apps may require a restart to update the theme."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
			valueName: "AppsUseLightTheme",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
			valueName: "SystemUsesLightTheme",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"tema",
			"escuro",
			"interface"
		]
	},
	{
		id: "disable-transparency",
		name: {
			"pt-BR": "Desativar efeitos de transparência",
			en: "Disable transparency effects"
		},
		summary: {
			"pt-BR": "Remove transparência de janelas, menu Iniciar e barra de tarefas.",
			en: "Removes transparency from windows, Start and the taskbar."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define EnableTransparency como 0 no usuário atual.",
				en: "Sets EnableTransparency to 0 for the current user."
			},
			gains: {
				"pt-BR": "Pode deixar a interface mais legível e reduzir composição visual.",
				en: "May make the interface easier to read and reduce visual composition."
			},
			loses: {
				"pt-BR": "A aparência translúcida do Windows é perdida.",
				en: "The translucent Windows look is lost."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
			valueName: "EnableTransparency",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"transparencia",
			"visual",
			"interface"
		]
	},
	{
		id: "show-file-extensions",
		name: {
			"pt-BR": "Mostrar extensões de arquivo",
			en: "Show file extensions"
		},
		summary: {
			"pt-BR": "Exibe a extensão completa de arquivos conhecidos no Explorer.",
			en: "Shows full extensions for known file types in Explorer."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define HideFileExt como 0 nas preferências do Explorer.",
				en: "Sets HideFileExt to 0 in Explorer preferences."
			},
			gains: {
				"pt-BR": "Fica mais fácil identificar o tipo real de um arquivo e evitar extensões duplas.",
				en: "Makes it easier to identify a file type and spot double extensions."
			},
			loses: {
				"pt-BR": "Os nomes exibidos podem ficar mais longos.",
				en: "Displayed names may become longer."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "HideFileExt",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"explorer",
			"arquivos",
			"interface"
		]
	},
	{
		id: "taskbar-left-align",
		name: {
			"pt-BR": "Alinhar barra de tarefas à esquerda",
			en: "Align the taskbar to the left"
		},
		summary: {
			"pt-BR": "Move os ícones da barra de tarefas do Windows 11 para a esquerda.",
			en: "Moves Windows 11 taskbar icons to the left."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TaskbarAl como 0 no Explorer do usuário atual.",
				en: "Sets TaskbarAl to 0 in the current user Explorer settings."
			},
			gains: {
				"pt-BR": "Layout semelhante ao Windows 10, com ícones a partir da esquerda.",
				en: "A Windows 10-like layout with icons starting from the left."
			},
			loses: {
				"pt-BR": "A barra centralizada do Windows 11 é perdida.",
				en: "The centred Windows 11 taskbar is lost."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22e3
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "TaskbarAl",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"barra-de-tarefas",
			"alinhamento",
			"interface"
		]
	},
	{
		id: "show-seconds-in-clock",
		name: {
			"pt-BR": "Mostrar segundos no relógio",
			en: "Show seconds in the clock"
		},
		summary: {
			"pt-BR": "Exibe segundos no relógio da barra de tarefas do Windows 11.",
			en: "Shows seconds in the Windows 11 taskbar clock."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define ShowSecondsInSystemClock como 1 no Explorer.",
				en: "Sets ShowSecondsInSystemClock to 1 in Explorer settings."
			},
			gains: {
				"pt-BR": "Mais precisão visual para acompanhar horários.",
				en: "Better visual precision when following schedules."
			},
			loses: {
				"pt-BR": "O relógio ocupa um pouco mais de espaço.",
				en: "The clock takes slightly more space."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22621
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "ShowSecondsInSystemClock",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}],
		recommendedFor: [],
		tags: [
			"relogio",
			"segundos",
			"interface"
		]
	},
	{
		id: "reduce-menu-delay",
		name: {
			"pt-BR": "Reduzir atraso dos menus",
			en: "Reduce menu delay"
		},
		summary: {
			"pt-BR": "Diminui o tempo que o Windows espera para abrir menus.",
			en: "Shortens how long Windows waits before opening menus."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define MenuShowDelay como 0 no usuário atual.",
				en: "Sets MenuShowDelay to 0 for the current user."
			},
			gains: {
				"pt-BR": "Menus podem parecer mais imediatos.",
				en: "Menus may feel more immediate."
			},
			loses: {
				"pt-BR": "Menus podem abrir ao passar o mouse mais rapidamente do que o desejado.",
				en: "Menus may open on hover faster than desired."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Control Panel\\Desktop",
			valueName: "MenuShowDelay",
			value: {
				type: "REG_SZ",
				data: "0"
			}
		}],
		recommendedFor: [],
		tags: [
			"menus",
			"latencia",
			"interface"
		]
	},
	{
		id: "disable-window-animations",
		name: {
			"pt-BR": "Reduzir animações do Windows",
			en: "Reduce Windows animations"
		},
		summary: {
			"pt-BR": "Aplica o perfil visual de melhor desempenho do Windows.",
			en: "Applies the Windows best performance visual profile."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define VisualFXSetting como 2 para ajustar efeitos visuais ao desempenho.",
				en: "Sets VisualFXSetting to 2 to adjust visual effects for performance."
			},
			gains: {
				"pt-BR": "Animações e alguns efeitos visuais deixam de ser reproduzidos.",
				en: "Animations and some visual effects are no longer played."
			},
			loses: {
				"pt-BR": "A interface perde animações e parte do acabamento visual.",
				en: "The interface loses animations and some visual polish."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects",
			valueName: "VisualFXSetting",
			value: {
				type: "REG_DWORD",
				data: 2
			}
		}],
		recommendedFor: [],
		tags: [
			"animacoes",
			"visual",
			"interface"
		]
	},
	{
		id: "hide-taskbar-widgets-and-chat",
		name: {
			"pt-BR": "Ocultar widgets e Chat da barra de tarefas",
			en: "Hide taskbar widgets and Chat"
		},
		summary: {
			"pt-BR": "Remove os botões de widgets e Chat da barra de tarefas do Windows 11.",
			en: "Removes the widgets and Chat buttons from the Windows 11 taskbar."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TaskbarDa e TaskbarMn como 0 no Explorer do usuário atual.",
				en: "Sets TaskbarDa and TaskbarMn to 0 in the current user Explorer settings."
			},
			gains: {
				"pt-BR": "Barra de tarefas mais limpa e menos conteúdo iniciado por engano.",
				en: "A cleaner taskbar with less content opened by accident."
			},
			loses: {
				"pt-BR": "Os atalhos de widgets e Chat deixam de aparecer.",
				en: "Widgets and Chat shortcuts stop appearing."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22e3
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "TaskbarDa",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "TaskbarMn",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"barra-de-tarefas",
			"widgets",
			"interface"
		]
	},
	{
		id: "hide-copilot-button",
		name: {
			"pt-BR": "Ocultar botão do Copilot",
			en: "Hide the Copilot button"
		},
		summary: {
			"pt-BR": "Remove o botão do Copilot da barra de tarefas do Windows 11.",
			en: "Removes the Copilot button from the Windows 11 taskbar."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define ShowCopilotButton como 0 no Explorer do usuário atual.",
				en: "Sets ShowCopilotButton to 0 in the current user Explorer settings."
			},
			gains: {
				"pt-BR": "Barra de tarefas mais limpa.",
				en: "A cleaner taskbar."
			},
			loses: {
				"pt-BR": "O atalho do Copilot deixa de aparecer.",
				en: "The Copilot shortcut stops appearing."
			}
		},
		category: "interface",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		compatibility: {
			windowsVersions: ["11"],
			minBuild: 22621
		},
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced",
			valueName: "ShowCopilotButton",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"copilot",
			"barra-de-tarefas",
			"interface"
		]
	}
]);
