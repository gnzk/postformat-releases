// src/main/catalog/index.ts
/** Composição no main: usa sempre o catálogo embutido como fallback. */
function createCatalogService(options) {
	return new DefaultCatalogService({
		...options,
		bundledPayload: BUILT_IN_CATALOG_PAYLOAD,
		bundledVersion: BUILT_IN_CATALOG_VERSION
	});
}
