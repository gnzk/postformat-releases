// src/main/overlay/overlayService.ts
var OVERLAY_WIDTH = 336;
var OVERLAY_MIN_HEIGHT = 152;
var METRIC_TILE_HEIGHT = 48;
var METRIC_ROW_GAP = 6;
var OVERLAY_CHROME_HEIGHT = 112;
var EDGE_MARGIN = 24;
/** Altura acompanha a quantidade de métricas visíveis; nada fica cortado. */
function overlayWindowHeight(settings) {
	const visibleMetrics = [
		settings.showCpu,
		settings.showRam,
		settings.showPing,
		settings.showGpu,
		settings.showFps
	].filter(Boolean).length;
	const rows = Math.max(1, Math.ceil(visibleMetrics / 2));
	return OVERLAY_CHROME_HEIGHT + rows * METRIC_TILE_HEIGHT + (rows - 1) * METRIC_ROW_GAP;
}
/**
* Mini-overlay: janela frameless, transparente e always-on-top que carrega o
* mesmo renderer sandboxed com `?overlay=1`. Não injeta código em jogos, não é
* hook e não recebe privilégios extras.
*/
var OverlayService = class {
	options;
	window = null;
	destroying = false;
	lastPosition = null;
	constructor(options) {
		this.options = options;
	}
	getWindow() {
		return this.window;
	}
	getSettings() {
		return this.options.settings.getOverlaySettings();
	}
	initialize() {
		this.apply(this.getSettings());
	}
	updateSettings(settings) {
		const saved = this.options.settings.setOverlaySettings(settings);
		this.apply(saved);
		return saved;
	}
	apply(settings = this.getSettings()) {
		if (!settings.enabled) {
			this.destroy();
			return;
		}
		try {
			if (!this.window || this.window.isDestroyed()) {
				this.create(settings);
				return;
			}
			const desiredHeight = overlayWindowHeight(settings);
			const resized = (this.window.getSize()[1] ?? OVERLAY_MIN_HEIGHT) !== desiredHeight;
			if (resized) this.window.setSize(OVERLAY_WIDTH, desiredHeight);
			if (resized || this.lastPosition !== settings.position) this.position(settings);
			this.window.setOpacity(settings.opacity);
			this.window.setAlwaysOnTop(true, "screen-saver");
			if (!this.window.isVisible()) this.window.showInactive();
		} catch {
			this.options.logger?.warn("overlay.apply_failed");
		}
	}
	dispose() {
		this.destroy();
	}
	create(settings) {
		this.destroying = false;
		const window = new electron.BrowserWindow({
			width: OVERLAY_WIDTH,
			height: overlayWindowHeight(settings),
			minWidth: 280,
			minHeight: OVERLAY_MIN_HEIGHT,
			show: false,
			frame: false,
			transparent: true,
			backgroundColor: "#00000000",
			hasShadow: false,
			resizable: false,
			minimizable: false,
			maximizable: false,
			fullscreenable: false,
			skipTaskbar: true,
			alwaysOnTop: true,
			title: "PostFormat mini-overlay",
			autoHideMenuBar: true,
			webPreferences: {
				preload: this.options.preloadPath,
				contextIsolation: true,
				nodeIntegration: false,
				nodeIntegrationInWorker: false,
				nodeIntegrationInSubFrames: false,
				sandbox: true,
				webSecurity: true,
				allowRunningInsecureContent: false,
				webviewTag: false,
				navigateOnDragDrop: false,
				spellcheck: false,
				devTools: this.options.isDev
			}
		});
		this.window = window;
		window.setAlwaysOnTop(true, "screen-saver");
		window.setSkipTaskbar(true);
		window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
		window.webContents.on("will-navigate", (event) => {
			event.preventDefault();
		});
		window.webContents.on("will-redirect", (event) => {
			event.preventDefault();
		});
		this.position(settings);
		window.setOpacity(settings.opacity);
		window.on("close", (event) => {
			if (this.destroying) return;
			event.preventDefault();
			const current = this.options.settings.getOverlaySettings();
			this.options.settings.setOverlaySettings({
				...current,
				enabled: false
			});
			this.destroy();
		});
		window.on("closed", () => {
			if (this.window === window) this.window = null;
		});
		window.once("ready-to-show", () => {
			if (!window.isDestroyed() && this.options.settings.getOverlaySettings().enabled) window.showInactive();
		});
		if (this.options.isDev && this.options.devUrl) {
			const url = new URL(this.options.devUrl);
			url.searchParams.set("overlay", "1");
			window.loadURL(url.toString()).catch(() => this.options.logger?.warn("overlay.load_failed"));
		} else window.loadFile(this.options.rendererIndexPath, { query: { overlay: "1" } }).catch(() => this.options.logger?.warn("overlay.load_failed"));
		this.options.logger?.info("overlay.created");
	}
	position(settings) {
		if (!this.window) return;
		const area = electron.screen.getPrimaryDisplay().workArea;
		const size = this.window.getSize();
		const width = size[0] ?? OVERLAY_WIDTH;
		const height = size[1] ?? OVERLAY_MIN_HEIGHT;
		const left = area.x + EDGE_MARGIN;
		const right = area.x + area.width - width - EDGE_MARGIN;
		const top = area.y + EDGE_MARGIN;
		const bottom = area.y + area.height - height - EDGE_MARGIN;
		const [x, y] = settings.position === "top-right" ? [right, top] : settings.position === "bottom-left" ? [left, bottom] : settings.position === "bottom-right" ? [right, bottom] : [left, top];
		this.window.setPosition(Math.round(x), Math.round(y));
		this.lastPosition = settings.position;
	}
	destroy() {
		if (!this.window) return;
		this.destroying = true;
		const window = this.window;
		this.window = null;
		this.lastPosition = null;
		if (!window.isDestroyed()) window.destroy();
		this.options.logger?.info("overlay.destroyed");
	}
};
var WINGET_PACKAGES = Object.freeze([
	{
		id: "Google.Chrome",
		name: "Google Chrome",
		publisher: "Google",
		description: "Navegador Chromium do Google, com sincronização oficial.",
		category: "browsers",
		recommended: true,
		tags: ["navegador", "browser"]
	},
	{
		id: "Mozilla.Firefox",
		name: "Mozilla Firefox",
		publisher: "Mozilla",
		description: "Navegador Firefox, com bloqueio de rastreadores.",
		category: "browsers",
		tags: [
			"navegador",
			"browser",
			"privacidade"
		]
	},
	{
		id: "Microsoft.VisualStudioCode",
		name: "Visual Studio Code",
		publisher: "Microsoft",
		description: "Editor de código leve e extensível.",
		category: "development",
		collections: ["developer"],
		recommended: true,
		tags: ["editor", "codigo"]
	},
	{
		id: "Git.Git",
		name: "Git",
		publisher: "Git Project",
		description: "Controle de versão distribuído.",
		category: "development",
		collections: ["developer"],
		recommended: true,
		tags: ["git", "codigo"]
	},
	{
		id: "OpenJS.NodeJS.LTS",
		name: "Node.js LTS",
		publisher: "OpenJS Foundation",
		description: "Runtime JavaScript LTS.",
		category: "development",
		collections: ["developer"],
		tags: ["node", "javascript"]
	},
	{
		id: "Python.Python.3.12",
		name: "Python 3.12",
		publisher: "Python Software Foundation",
		description: "Interpretador Python 3.12 estável.",
		category: "development",
		collections: ["developer"],
		tags: ["python"]
	},
	{
		id: "Microsoft.PowerShell",
		name: "PowerShell 7",
		publisher: "Microsoft",
		description: "Shell e linguagem de scripts multiplataforma da Microsoft.",
		category: "development",
		collections: ["developer"],
		tags: ["shell", "terminal"]
	},
	{
		id: "Microsoft.WindowsTerminal",
		name: "Windows Terminal",
		publisher: "Microsoft",
		description: "Terminal moderno com abas e perfis.",
		category: "utilities",
		collections: ["developer"],
		tags: ["terminal", "shell"]
	},
	{
		id: "Microsoft.PowerToys",
		name: "Microsoft PowerToys",
		publisher: "Microsoft",
		description: "Utilitários oficiais para produtividade no Windows.",
		category: "utilities",
		recommended: true,
		tags: ["produtividade", "janelas"]
	},
	{
		id: "Notepad++.Notepad++",
		name: "Notepad++",
		publisher: "Notepad++ Team",
		description: "Editor de texto com syntax highlighting.",
		category: "utilities",
		tags: ["editor", "texto"]
	},
	{
		id: "7zip.7zip",
		name: "7-Zip",
		publisher: "Igor Pavlov",
		description: "Compactador e descompactador de arquivos.",
		category: "utilities",
		recommended: true,
		tags: ["zip", "arquivos"]
	},
	{
		id: "VideoLAN.VLC",
		name: "VLC media player",
		publisher: "VideoLAN",
		description: "Reprodutor de mídia com codecs amplos.",
		category: "media",
		recommended: true,
		tags: ["video", "audio"]
	},
	{
		id: "OBSProject.OBSStudio",
		name: "OBS Studio",
		publisher: "OBS Project",
		description: "Gravação e transmissão de vídeo.",
		category: "creator",
		collections: ["creator", "gamer"],
		tags: ["gravacao", "stream"]
	},
	{
		id: "GIMP.GIMP",
		name: "GIMP",
		publisher: "GIMP Team",
		description: "Edição de imagens e fotos.",
		category: "creator",
		collections: ["creator"],
		tags: ["imagem", "foto"]
	},
	{
		id: "BlenderFoundation.Blender",
		name: "Blender",
		publisher: "Blender Foundation",
		description: "Modelagem 3D, animação e renderização.",
		category: "creator",
		collections: ["creator"],
		tags: ["3d", "modelagem"]
	},
	{
		id: "Audacity.Audacity",
		name: "Audacity",
		publisher: "Audacity Team",
		description: "Edição e gravação de áudio.",
		category: "media",
		collections: ["creator"],
		tags: ["audio", "gravacao"]
	},
	{
		id: "TheDocumentFoundation.LibreOffice",
		name: "LibreOffice",
		publisher: "The Document Foundation",
		description: "Suíte de escritório gratuita e aberta.",
		category: "office",
		collections: ["office", "student"],
		recommended: true,
		tags: [
			"texto",
			"planilha",
			"apresentacao"
		]
	},
	{
		id: "Zoom.Zoom",
		name: "Zoom Workplace",
		publisher: "Zoom",
		description: "Reuniões e chamadas de vídeo.",
		category: "communication",
		collections: ["office", "student"],
		tags: ["reuniao", "video"]
	},
	{
		id: "SlackTechnologies.Slack",
		name: "Slack",
		publisher: "Slack Technologies",
		description: "Comunicação de equipes por canais.",
		category: "communication",
		collections: ["office", "student"],
		tags: ["chat", "equipe"]
	},
	{
		id: "Telegram.TelegramDesktop",
		name: "Telegram Desktop",
		publisher: "Telegram",
		description: "Mensageiro Telegram para desktop.",
		category: "communication",
		tags: ["chat", "mensagem"]
	},
	{
		id: "Discord.Discord",
		name: "Discord",
		publisher: "Discord Inc.",
		description: "Voz, vídeo e texto para comunidades e jogos.",
		category: "communication",
		collections: ["gamer"],
		recommended: true,
		tags: [
			"chat",
			"voz",
			"jogos"
		]
	},
	{
		id: "Spotify.Spotify",
		name: "Spotify",
		publisher: "Spotify AB",
		description: "Streaming de música e podcasts.",
		category: "media",
		collections: ["gamer"],
		tags: ["musica", "podcast"]
	},
	{
		id: "Valve.Steam",
		name: "Steam",
		publisher: "Valve",
		description: "Loja e biblioteca de jogos da Valve.",
		category: "gaming",
		collections: ["gamer"],
		recommended: true,
		tags: ["jogos", "launcher"]
	},
	{
		id: "EpicGames.EpicGamesLauncher",
		name: "Epic Games Launcher",
		publisher: "Epic Games",
		description: "Launcher da Epic Games Store.",
		category: "gaming",
		collections: ["gamer"],
		tags: ["jogos", "launcher"]
	},
	{
		id: "GOG.Galaxy",
		name: "GOG Galaxy",
		publisher: "GOG",
		description: "Launcher e biblioteca da GOG.",
		category: "gaming",
		collections: ["gamer"],
		tags: ["jogos", "launcher"]
	},
	{
		id: "Bitwarden.Bitwarden",
		name: "Bitwarden",
		publisher: "Bitwarden",
		description: "Gerenciador de senhas open source.",
		category: "security",
		tags: ["senhas", "seguranca"]
	},
	{
		id: "KeePassXCTeam.KeePassXC",
		name: "KeePassXC",
		publisher: "KeePassXC Team",
		description: "Cofre de senhas local e open source.",
		category: "security",
		tags: [
			"senhas",
			"seguranca",
			"local"
		]
	},
	{
		id: "GitHub.GitHubDesktop",
		name: "GitHub Desktop",
		publisher: "GitHub",
		description: "Cliente desktop do GitHub.",
		category: "development",
		collections: ["developer"],
		tags: ["git", "github"]
	},
	{
		id: "Docker.DockerDesktop",
		name: "Docker Desktop",
		publisher: "Docker",
		description: "Contêineres no Windows. Requer licença conforme o uso.",
		category: "development",
		collections: ["developer"],
		tags: ["docker", "containers"]
	},
	{
		id: "Postman.Postman",
		name: "Postman",
		publisher: "Postman",
		description: "Teste e documentação de APIs.",
		category: "development",
		collections: ["developer"],
		tags: ["api", "http"]
	},
	{
		id: "Figma.Figma",
		name: "Figma",
		publisher: "Figma",
		description: "Design de interfaces e protótipos.",
		category: "creator",
		collections: ["creator"],
		tags: ["design", "ui"]
	}
].map((input) => WingetPackageSchema.parse({
	id: input.id,
	name: input.name,
	publisher: input.publisher,
	description: { "pt-BR": input.description },
	category: input.category,
	collections: [...input.collections ?? []],
	iconKey: input.category,
	tags: [...input.tags ?? []],
	recommended: input.recommended ?? false,
	requiresRestartHint: false
})));
var packageIdSet = new Set(WINGET_PACKAGES.map((pkg) => pkg.id));
var PROGRAM_COLLECTIONS = Object.freeze([
	{
		id: "gamer",
		name: "Gamer",
		description: "Launchers, comunicação e ferramentas para jogar.",
		packageIds: [
			"Valve.Steam",
			"EpicGames.EpicGamesLauncher",
			"GOG.Galaxy",
			"Discord.Discord",
			"Spotify.Spotify",
			"OBSProject.OBSStudio"
		]
	},
	{
		id: "developer",
		name: "Programador",
		description: "Editores, runtimes, terminal e Git.",
		packageIds: [
			"Microsoft.VisualStudioCode",
			"Git.Git",
			"OpenJS.NodeJS.LTS",
			"Python.Python.3.12",
			"Microsoft.PowerShell",
			"Microsoft.WindowsTerminal",
			"GitHub.GitHubDesktop",
			"Docker.DockerDesktop",
			"Postman.Postman"
		]
	},
	{
		id: "office",
		name: "Escritório",
		description: "Documentos, reuniões e comunicação de trabalho.",
		packageIds: [
			"TheDocumentFoundation.LibreOffice",
			"Zoom.Zoom",
			"SlackTechnologies.Slack",
			"Telegram.TelegramDesktop"
		]
	},
	{
		id: "creator",
		name: "Criador de conteúdo",
		description: "Vídeo, imagem, áudio e design.",
		packageIds: [
			"OBSProject.OBSStudio",
			"GIMP.GIMP",
			"BlenderFoundation.Blender",
			"Audacity.Audacity",
			"Figma.Figma"
		]
	},
	{
		id: "student",
		name: "Estudante",
		description: "Escritório, reuniões e navegador.",
		packageIds: [
			"TheDocumentFoundation.LibreOffice",
			"Zoom.Zoom",
			"SlackTechnologies.Slack",
			"Mozilla.Firefox"
		]
	}
].map((collection) => ProgramCollectionSchema.parse({
	id: collection.id,
	name: { "pt-BR": collection.name },
	description: { "pt-BR": collection.description },
	packageIds: collection.packageIds.filter((id) => packageIdSet.has(id))
})));
function isCatalogPackageId(packageId) {
	return packageIdSet.has(packageId);
}
var PERIPHERAL_CATALOG = Object.freeze([
	{
		id: "logitech-g-hub",
		name: "Logitech G HUB",
		vendor: "Logitech",
		description: "Central oficial para mouse, teclado, headset e volante Logitech G.",
		category: "mouse",
		officialUrl: "https://www.logitechg.com/en-us/innovation/g-hub.html",
		usbVendorIds: ["046d"]
	},
	{
		id: "razer-synapse",
		name: "Razer Synapse",
		vendor: "Razer",
		description: "Driver e configuração oficial de periféricos Razer.",
		category: "mouse",
		officialUrl: "https://www.razer.com/synapse-3",
		usbVendorIds: ["1532"]
	},
	{
		id: "corsair-icue",
		name: "Corsair iCUE",
		vendor: "Corsair",
		description: "Controle oficial de iluminação, ventoinhas e periféricos Corsair.",
		category: "other",
		officialUrl: "https://www.corsair.com/us/en/s/icue",
		usbVendorIds: ["1b1c"]
	},
	{
		id: "steelseries-gg",
		name: "SteelSeries GG",
		vendor: "SteelSeries",
		description: "Software oficial da SteelSeries para áudio e periféricos.",
		category: "headset",
		officialUrl: "https://steelseries.com/gg",
		usbVendorIds: ["1038"]
	},
	{
		id: "hyperx-ngenuity",
		name: "HyperX NGENUITY",
		vendor: "HyperX",
		description: "Configuração oficial de periféricos HyperX.",
		category: "headset",
		officialUrl: "https://www.hyperx.com/pages/ngenuity",
		usbVendorIds: ["0951"]
	},
	{
		id: "redragon-downloads",
		name: "Redragon Drivers",
		vendor: "Redragon",
		description: "Drivers e softwares oficiais dos periféricos Redragon.",
		category: "keyboard",
		officialUrl: "https://www.redragongaming.com/pages/downloads",
		usbVendorIds: ["0c45"]
	},
	{
		id: "nvidia-app",
		name: "NVIDIA App",
		vendor: "NVIDIA",
		description: "Driver e painel oficial das GPUs NVIDIA.",
		category: "gpu",
		officialUrl: "https://www.nvidia.com/en-us/software/nvidia-app/",
		gpuVendors: ["nvidia"]
	},
	{
		id: "amd-adrenalin",
		name: "AMD Software: Adrenalin",
		vendor: "AMD",
		description: "Driver e painel oficial das GPUs AMD Radeon.",
		category: "gpu",
		officialUrl: "https://www.amd.com/en/support",
		gpuVendors: ["amd"]
	},
	{
		id: "intel-driver-support",
		name: "Intel Driver & Support Assistant",
		vendor: "Intel",
		description: "Atualizações oficiais de drivers Intel.",
		category: "gpu",
		officialUrl: "https://www.intel.com/content/www/us/en/support/detect.html",
		gpuVendors: ["intel"]
	},
	{
		id: "realtek-audio",
		name: "Realtek Audio",
		vendor: "Realtek",
		description: "Downloads oficiais de áudio Realtek. Prefira o driver da fabricante do notebook.",
		category: "audio",
		officialUrl: "https://www.realtek.com/Download/List?cate_id=593"
	}
].map((input) => PeripheralCatalogEntrySchema.parse({
	id: input.id,
	name: input.name,
	vendor: input.vendor,
	description: { "pt-BR": input.description },
	category: input.category,
	...input.wingetId ? { wingetId: input.wingetId } : {},
	officialUrl: input.officialUrl,
	matcher: {
		gpuVendors: [...input.gpuVendors ?? []],
		usbVendorIds: [...input.usbVendorIds ?? []]
	}
})));
function findPeripheral(peripheralId) {
	return PERIPHERAL_CATALOG.find((entry) => entry.id === peripheralId) ?? null;
}
