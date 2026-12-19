// src/main/catalog/tweaks/debloat.ts
/**
* Debloat reversível. Nesta fase não removemos pacotes Appx: a reinstalação
* offline não é garantida. Em vez disso, desativamos inicialização automática
* e painéis opcionais, sempre por operações que podem ser revertidas.
*/
var debloatTweaks = defineTweaks([
	{
		id: "disable-onedrive-startup",
		name: {
			"pt-BR": "Impedir o OneDrive de iniciar com o Windows",
			en: "Stop OneDrive from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do OneDrive do usuário atual.",
			en: "Disables the OneDrive startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada OneDrive em StartupApproved como desativada. O OneDrive e os arquivos continuam instalados.",
				en: "Marks the OneDrive StartupApproved entry as disabled. OneDrive and your files remain installed."
			},
			gains: {
				"pt-BR": "Reduz a atividade de sincronização e o consumo de recursos logo após o login.",
				en: "Reduces sync activity and resource use right after sign-in."
			},
			loses: {
				"pt-BR": "Arquivos não serão sincronizados automaticamente até você abrir o OneDrive.",
				en: "Files will not sync automatically until you open OneDrive."
			}
		},
		category: "debloat",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "OneDrive",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"onedrive",
			"inicializacao",
			"debloat"
		]
	},
	{
		id: "disable-teams-startup",
		name: {
			"pt-BR": "Impedir o Teams de iniciar com o Windows",
			en: "Stop Teams from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Microsoft Teams do usuário atual.",
			en: "Disables the Microsoft Teams startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada clássica do Teams em StartupApproved como desativada, quando ela existe.",
				en: "Marks the classic Teams StartupApproved entry as disabled when it exists."
			},
			gains: {
				"pt-BR": "O Teams deixa de abrir sozinho no login e reduz a atividade inicial.",
				en: "Teams stops opening by itself at sign-in and reduces startup activity."
			},
			loses: {
				"pt-BR": "Você pode perder notificações e reuniões até abrir o Teams manualmente.",
				en: "You may miss notifications and meetings until you open Teams manually."
			}
		},
		category: "debloat",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "com.squirrel.Teams.Teams",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"teams",
			"inicializacao",
			"debloat"
		]
	},
	{
		id: "reduce-xbox-game-bar-overlay",
		name: {
			"pt-BR": "Reduzir a sobreposição do Xbox Game Bar",
			en: "Reduce the Xbox Game Bar overlay"
		},
		summary: {
			"pt-BR": "Impede o painel inicial do Game Bar e seu atalho de sobreposição.",
			en: "Stops the Game Bar startup panel and its overlay shortcut."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define UseNexusForGameBarEnabled e ShowStartupPanel como 0 no Game Bar do usuário atual. O aplicativo não é desinstalado.",
				en: "Sets UseNexusForGameBarEnabled and ShowStartupPanel to 0 for the current user. The app is not uninstalled."
			},
			gains: {
				"pt-BR": "Menos painéis automáticos e menos interferência visual em jogos.",
				en: "Fewer automatic panels and less visual interference in games."
			},
			loses: {
				"pt-BR": "Atalhos do Game Bar podem deixar de abrir; recursos do Xbox podem continuar disponíveis por outros caminhos.",
				en: "Game Bar shortcuts may stop opening; Xbox features may remain available through other paths."
			}
		},
		category: "debloat",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "UseNexusForGameBarEnabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\GameBar",
			valueName: "ShowStartupPanel",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [],
		tags: [
			"xbox",
			"game-bar",
			"debloat"
		]
	}
]);
