// src/main/settings/settingsService.ts
var DEFAULT_TRAY_SETTINGS = TraySettingsSchema.parse({});
var DEFAULT_OVERLAY_SETTINGS = OverlaySettingsSchema.parse({});
/** Mapeia o locale do Windows para os idiomas suportados pelo app. */
function resolveInitialLocale(osLocale) {
	if (osLocale.trim().toLowerCase().startsWith("en")) return "en";
	return "pt-BR";
}
/**
* Preferências locais não sensíveis. Perfil, aparência e dados pessoais vivem
* no cofre cifrado do perfil (Fase 12), nunca aqui.
*/
var SettingsService = class {
	store;
	constructor(initialLocale) {
		this.store = new electron_store.default({
			name: "app-settings",
			defaults: {
				locale: initialLocale,
				tray: DEFAULT_TRAY_SETTINGS,
				overlay: DEFAULT_OVERLAY_SETTINGS
			}
		});
	}
	getLocale() {
		const parsed = LocaleSchema.safeParse(this.store.get("locale"));
		return parsed.success ? parsed.data : brand.defaultLocale;
	}
	setLocale(locale) {
		this.store.set("locale", LocaleSchema.parse(locale));
	}
	getTraySettings() {
		const parsed = TraySettingsSchema.safeParse(this.store.get("tray"));
		return parsed.success ? parsed.data : DEFAULT_TRAY_SETTINGS;
	}
	setTraySettings(settings) {
		const parsed = TraySettingsSchema.parse(settings);
		this.store.set("tray", parsed);
		return parsed;
	}
	getOverlaySettings() {
		const parsed = OverlaySettingsSchema.safeParse(this.store.get("overlay"));
		return parsed.success ? parsed.data : DEFAULT_OVERLAY_SETTINGS;
	}
	setOverlaySettings(settings) {
		const parsed = OverlaySettingsSchema.parse(settings);
		this.store.set("overlay", parsed);
		return parsed;
	}
};
