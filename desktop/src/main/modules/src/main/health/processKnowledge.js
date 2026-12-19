// src/main/health/processKnowledge.ts
var entries = [
	{
		id: "windows-explorer",
		executableName: "explorer.exe",
		displayName: "Windows Explorer",
		description: { "pt-BR": "É a shell do Windows: área de trabalho, barra de tarefas e janelas do Explorador. Fechá-la reinicia a interface e pode interromper cópias abertas." },
		category: "system",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-svchost",
		executableName: "svchost.exe",
		displayName: "Host de Serviço",
		description: { "pt-BR": "Processo genérico que hospeda serviços do Windows. Encerrar um deles pode derrubar rede, áudio, atualizações ou outros recursos do sistema." },
		category: "system",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-dwm",
		executableName: "dwm.exe",
		displayName: "Gerenciador de Janelas",
		description: { "pt-BR": "Compõe a área de trabalho e os efeitos visuais. O Windows o reinicia automaticamente se necessário." },
		category: "system",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-lsass",
		executableName: "lsass.exe",
		displayName: "Autoridade de Segurança Local",
		description: { "pt-BR": "Cuida de autenticação e políticas de segurança. Encerrá-lo pode causar reinício imediato do Windows." },
		category: "security",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "windows-winlogon",
		executableName: "winlogon.exe",
		displayName: "Logon do Windows",
		description: { "pt-BR": "Gerencia sessões e bloqueio de tela. É protegido pelo sistema." },
		category: "security",
		recommendation: "system",
		developer: "Microsoft"
	},
	{
		id: "defender-msmpeng",
		executableName: "msmpeng.exe",
		displayName: "Microsoft Defender Antivírus",
		description: { "pt-BR": "Motor de proteção em tempo real do Microsoft Defender. O PostFormat nunca orienta desativá-lo; pausas de proteção não fazem parte do catálogo." },
		category: "security",
		recommendation: "keep",
		developer: "Microsoft"
	},
	{
		id: "discord",
		executableName: "discord.exe",
		displayName: "Discord",
		description: { "pt-BR": "Cliente de voz e chat. Pode permanecer aberto em jogos; fechá-lo antes de jogar libera memória, mas interrompe chamadas." },
		category: "launcher",
		recommendation: "close-when-gaming",
		developer: "Discord Inc."
	},
	{
		id: "steam",
		executableName: "steam.exe",
		displayName: "Steam",
		description: { "pt-BR": "Cliente da Steam. Fechar durante uma sessão pode encerrar downloads e o rastreio de tempo de jogo." },
		category: "launcher",
		recommendation: "optional",
		developer: "Valve"
	},
	{
		id: "epic-games-launcher",
		executableName: "epicgameslauncher.exe",
		displayName: "Epic Games Launcher",
		description: { "pt-BR": "Launcher da Epic Games. Não é necessário durante a maior parte do jogo." },
		category: "launcher",
		recommendation: "close-when-gaming",
		developer: "Epic Games"
	},
	{
		id: "chrome",
		executableName: "chrome.exe",
		displayName: "Google Chrome",
		description: { "pt-BR": "Navegador com vários processos. Fechar pode perder abas abertas e downloads em andamento." },
		category: "utility",
		recommendation: "close-when-gaming",
		developer: "Google"
	},
	{
		id: "edge",
		executableName: "msedge.exe",
		displayName: "Microsoft Edge",
		description: { "pt-BR": "Navegador da Microsoft. Pode usar memória e rede em segundo plano." },
		category: "utility",
		recommendation: "close-when-gaming",
		developer: "Microsoft"
	},
	{
		id: "firefox",
		executableName: "firefox.exe",
		displayName: "Mozilla Firefox",
		description: { "pt-BR": "Navegador da Mozilla. Fechar interrompe abas e downloads abertos." },
		category: "utility",
		recommendation: "close-when-gaming",
		developer: "Mozilla"
	},
	{
		id: "spotify",
		executableName: "spotify.exe",
		displayName: "Spotify",
		description: { "pt-BR": "Cliente de música. Fechar interrompe a reprodução e downloads offline." },
		category: "utility",
		recommendation: "optional",
		developer: "Spotify"
	},
	{
		id: "obs-studio",
		executableName: "obs64.exe",
		displayName: "OBS Studio",
		description: { "pt-BR": "Gravação e transmissão. Consome GPU/CPU enquanto está capturando; fechar durante a transmissão encerra a saída." },
		category: "gaming",
		recommendation: "keep",
		developer: "OBS Project"
	},
	{
		id: "nvidia-overlay",
		executableName: "nvcontainer.exe",
		displayName: "NVIDIA Container",
		description: { "pt-BR": "Serviço de recursos do driver NVIDIA. Não recomendamos encerrar; pode afetar overlay e configurações gráficas." },
		category: "system",
		recommendation: "system",
		developer: "NVIDIA"
	},
	{
		id: "amd-adrenalin",
		executableName: "radeonsoftware.exe",
		displayName: "AMD Radeon Software",
		description: { "pt-BR": "Painel e recursos do driver AMD. Encerrar pode perder ajustes não salvos." },
		category: "utility",
		recommendation: "optional",
		developer: "AMD"
	}
];
var PROCESS_KNOWLEDGE = Object.freeze(entries.map((entry) => Object.freeze(entry)));
var BY_EXECUTABLE = new Map(entries.map((entry) => [entry.executableName.toLowerCase(), entry]));
function findProcessKnowledge(executableName) {
	const normalized = executableName.toLowerCase();
	return BY_EXECUTABLE.get(normalized) ?? BY_EXECUTABLE.get(`${normalized}.exe`) ?? null;
}
var PROTECTED_PROCESS_NAMES = /* @__PURE__ */ new Set([
	"system",
	"registry",
	"smss",
	"csrss",
	"wininit",
	"services",
	"lsass",
	"winlogon",
	"dwm",
	"svchost",
	"fontdrvhost",
	"sihost",
	"ctfmon",
	"explorer",
	"electron",
	"postformat"
]);
