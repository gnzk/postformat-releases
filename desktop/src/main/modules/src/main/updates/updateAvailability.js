// src/main/updates/updateAvailability.ts
var PLACEHOLDER_OWNER = "SEU_USUARIO_GITHUB";
/**
* O electron-updater só verifica a assinatura do instalador quando o
* app-update.yml gerado pelo electron-builder contém `publisherName`. Sem essa
* linha, baixar e executar um instalador seria indistinguível de executar um
* arquivo não assinado; por isso o atualizador fica desativado.
*/
function publisherNameFromAppUpdateYaml(yaml) {
	if (!yaml) return null;
	try {
		const value = require("js-yaml").load(yaml)?.publisherName;
		const names = Array.isArray(value) ? value : [value];
		return names.length && names.every(name => typeof name === "string" && name.trim()) ? names[0] : null;
	} catch {
		return null;
	}
}
function resolveUpdateAvailability(options) {
	if (!options.isPackaged) return {
		ready: false,
		phase: "unsupported",
		messageKey: "update.developmentBuild"
	};
	if (options.isPortable) return {
		ready: false,
		phase: "unsupported",
		messageKey: "update.portableBuild"
	};
	if (!options.isInstalled) return {
		ready: false,
		phase: "unsupported",
		messageKey: "update.developmentBuild"
	};
	if (!options.enabled) return {
		ready: false,
		phase: "not-configured",
		messageKey: "update.disabled"
	};
	const owner = options.owner.trim();
	const repo = options.repo.trim();
	if (!owner || !repo || owner === PLACEHOLDER_OWNER) return {
		ready: false,
		phase: "not-configured",
		messageKey: "update.notConfigured"
	};
	if (options.requireSignedUpdates && publisherNameFromAppUpdateYaml(options.appUpdateYaml) === null) return {
		ready: false,
		phase: "not-configured",
		messageKey: "update.signingRequired"
	};
	return {
		ready: true,
		owner,
		repo
	};
}
