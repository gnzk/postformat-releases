// src/main/catalog/builtinCatalog.ts
var CATALOG_VERSION = "1.1.0";
var PUBLISHED_AT = "2026-10-29T00:00:00.000Z";
/**
* O catálogo embutido é validado no carregamento do módulo. Se uma definição
* violar schema, blocklist, plano ou coerência, o aplicativo não inicia com um
* catálogo parcial: falha cedo.
*/
var BUILT_IN_CATALOG_PAYLOAD = Object.freeze(assertValidCatalogPayload({
	schemaVersion: 1,
	catalogVersion: CATALOG_VERSION,
	publishedAt: PUBLISHED_AT,
	minAppVersion: "0.1.0",
	changelog: [{
		catalogVersion: "1.0.0",
		releasedAt: "2026-10-28T00:00:00.000Z",
		changes: [{
			kind: "added",
			text: {
				"pt-BR": "Catálogo inicial com ajustes de privacidade, desempenho e interface, além dos tweaks já existentes de jogos e armazenamento.",
				en: "Initial catalog with privacy, performance and interface changes, plus the existing gaming and storage tweaks."
			}
		}]
	}, {
		catalogVersion: CATALOG_VERSION,
		releasedAt: PUBLISHED_AT,
		changes: [{
			kind: "added",
			text: {
				"pt-BR": "Fase 5: ajustes de rede e DNS, Nagle, energia do adaptador, inicialização, entrada, serviços, jogos e debloat reversível.",
				en: "Phase 5: network and DNS, Nagle, adapter power, startup, input, services, gaming and reversible debloat tweaks."
			}
		}]
	}],
	tweaks: ALL_BUILT_IN_TWEAKS
}, {
	clock: { now: () => /* @__PURE__ */ new Date() },
	requireSupportedOperations: true
}));
var BUILT_IN_TWEAKS = Object.freeze([...BUILT_IN_CATALOG_PAYLOAD.tweaks]);
var BUILT_IN_CATALOG_VERSION = BUILT_IN_CATALOG_PAYLOAD.catalogVersion;
