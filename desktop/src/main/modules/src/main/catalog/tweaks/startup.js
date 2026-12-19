// src/main/catalog/tweaks/startup.ts
/**
* Inicialização. O estado é o mesmo usado pelo Gerenciador de Tarefas do
* Windows (StartupApproved); nenhum arquivo ou valor Run é apagado.
*/
var startupTweaks = defineTweaks([
	{
		id: "disable-spotify-startup",
		name: {
			"pt-BR": "Impedir o Spotify de iniciar com o Windows",
			en: "Stop Spotify from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Spotify do usuário atual.",
			en: "Disables the Spotify startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada Spotify em StartupApproved como desativada, sem remover o valor Run.",
				en: "Marks the Spotify StartupApproved entry as disabled without removing the Run value."
			},
			gains: {
				"pt-BR": "O aplicativo deixa de abrir sozinho no login e consome menos recursos no início.",
				en: "The app stops opening by itself at sign-in and uses fewer resources at startup."
			},
			loses: {
				"pt-BR": "Você precisa abrir o Spotify manualmente quando quiser usá-lo.",
				en: "You need to open Spotify manually when you want to use it."
			}
		},
		category: "startup",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "Spotify",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"spotify",
			"inicializacao",
			"segundo-plano"
		]
	},
	{
		id: "disable-steam-startup",
		name: {
			"pt-BR": "Impedir o Steam de iniciar com o Windows",
			en: "Stop Steam from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Steam do usuário atual.",
			en: "Disables the Steam startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada Steam em StartupApproved como desativada, sem remover o valor Run.",
				en: "Marks the Steam StartupApproved entry as disabled without removing the Run value."
			},
			gains: {
				"pt-BR": "O Steam deixa de abrir sozinho no login e reduz a atividade inicial.",
				en: "Steam stops opening by itself at sign-in and reduces startup activity."
			},
			loses: {
				"pt-BR": "Você precisa abrir o Steam manualmente; jogos que dependem dele podem não iniciar por atalho.",
				en: "You need to open Steam manually; games that depend on it may not start from a shortcut."
			}
		},
		category: "startup",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "Steam",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"steam",
			"inicializacao",
			"segundo-plano"
		]
	},
	{
		id: "disable-discord-startup",
		name: {
			"pt-BR": "Impedir o Discord de iniciar com o Windows",
			en: "Stop Discord from starting with Windows"
		},
		summary: {
			"pt-BR": "Desativa a entrada de inicialização do Discord do usuário atual.",
			en: "Disables the Discord startup entry for the current user."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Marca a entrada Discord em StartupApproved como desativada, sem remover o valor Run.",
				en: "Marks the Discord StartupApproved entry as disabled without removing the Run value."
			},
			gains: {
				"pt-BR": "O Discord deixa de abrir sozinho no login e reduz a atividade inicial.",
				en: "Discord stops opening by itself at sign-in and reduces startup activity."
			},
			loses: {
				"pt-BR": "Você deixa de receber notificações até abrir o Discord manualmente.",
				en: "You stop receiving notifications until you open Discord manually."
			}
		},
		category: "startup",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "startupItemState",
			source: "registry-run",
			scope: "user",
			identifier: "Discord",
			enabled: false
		}],
		recommendedFor: [],
		tags: [
			"discord",
			"inicializacao",
			"segundo-plano"
		]
	}
]);
