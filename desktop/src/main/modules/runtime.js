// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let node_fs_promises = require("node:fs/promises");
let node_path = require("node:path");
node_path = __toESM(node_path);
let electron = require("electron");
let node_crypto = require("node:crypto");
let zod = require("zod");
let node_os = require("node:os");
node_os = __toESM(node_os);
let node_fs = require("node:fs");
let node_child_process = require("node:child_process");
let node_net = require("node:net");
node_net = __toESM(node_net);
let node_url = require("node:url");
let electron_store = require("electron-store");
electron_store = __toESM(electron_store);
var brand = {
	name: "PostFormat",
	shortName: "PostFormat",
	legalName: "PostFormat",
	appId: "com.postformat.desktop",
	protocol: "postformat",
	defaultLocale: "pt-BR",
	supportedLocales: ["pt-BR", "en"],
	slogan: {
		"pt-BR": "Seu PC, do seu jeito.",
		en: "Your PC, your way."
	},
	description: {
		"pt-BR": "Prepare, restaure e otimize seu Windows com segurança. Cada ajuste é explicado, reversível e feito para durar.",
		en: "Prepare, restore and optimize Windows safely. Every tweak is explained, reversible and built to last."
	},
	logo: {
		markSvgPath: "assets/branding/logo.svg",
		wordmark: "PostFormat"
	},
	/**
	* Paleta de bootstrap usada antes do ThemeProvider carregar o perfil.
	* A aparência real vem de AppearanceSettings + design tokens.
	*/
	colors: {
		primary: "#8B5CF6",
		secondary: "#22D3EE",
		accent: "#F472B6",
		background: "#0B0A12",
		surface: "#14121F",
		text: "#F5F3FF",
		muted: "#A8A3C0",
		success: "#34D399",
		warning: "#FBBF24",
		danger: "#FB7185"
	},
	links: {
		website: "https://postformat-site.vercel.app",
		github: "https://github.com/gnzk/postformat",
		releases: "https://github.com/gnzk/postformat/releases",
		issues: "https://github.com/gnzk/postformat/issues",
		discord: "",
		terms: "",
		privacy: "",
		windows11Download: "https://www.microsoft.com/software-download/windows11",
		windows10Download: "https://www.microsoft.com/software-download/windows10"
	},
	update: {
		enabled: true,
		provider: "github",
		owner: "SEU_USUARIO_GITHUB",
		repo: "postformat",
		channel: "latest",
		requireSignedUpdates: true
	},
	catalog: {
		url: "https://raw.githubusercontent.com/SEU_USUARIO_GITHUB/postformat-catalogs/main/catalog.json",
		publicKeys: [{
			keyId: "postformat-catalog-2026-10",
			publicKeyBase64: "MCowBQYDK2VwAyEA4Uczcj2n1NRhxxqo/Z6i6W2QgszZf1YEEqPuQ038r/8=",
			validFrom: "2026-10-29T16:36:26.640Z",
			validUntil: null
		}],
		maxAgeHours: 24,
		maxBytes: 8388608,
		/** Versões menores que a última confiável são rejeitadas (anti-rollback). */
		enforceAntiRollback: true
	},
	supabase: {
		enabled: true,
		url: "https://flbbhlmowrcnagsgazcs.supabase.co",
		anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsYmJobG1vd3JjbmFnc2dhemNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyMjg3MDcsImV4cCI6MjEwODgwNDcwN30.VnjIM8NDm_X3-JSvOxSnCtD2l_SkS7-5HpZaH6G13iM"
	},
	features: {
		discordLogin: true,
		cloudSync: true,
		anonymousTelemetry: false,
		mascot: true,
		gameBooster: true,
		miniOverlay: true
	},
	legal: {
		termsVersion: "2026-10-30",
		privacyVersion: "2026-10-30"
	},
	security: {
		/** Expiração do helper elevado sem uso. */
		helperInactivityMs: 12e4,
		/** Limite de cada JSON de perfil/cloud. */
		maxProfileBytes: 8388608,
		maxCloudPayloadBytes: 4194304,
		maxVaultBytes: 8388608,
		/** Links abertos pelo app são somente HTTPS e passam por allowlist. */
		externalLinkPolicy: "https-only-allowlist",
		/** PIN opcional do app. */
		pinMinLength: 4,
		pinMaxLength: 12,
		defaultAutoLockMinutes: 10
	},
	mascot: {
		defaultName: "Faísca",
		defaultColor: "#8B5CF6",
		concept: "Faísca: um pequeno espírito de energia original, feito de luz e circuitos, que acompanha o usuário sem infantilizar a experiência."
	},
	home: {
		dashboardWidgetColumns: 12,
		/** Máximo de alterações de aparência guardadas para "desfazer". */
		appearanceHistoryLimit: 20
	}
};
