// src/shared/catalog.ts
/**
* CATÁLOGO REMOTO ASSINADO
* -----------------------------------------------------------------------------
* O payload é publicado como JSON canônico e assinado com Ed25519. O app só
* aceita catálogo com assinatura válida, versão >= última confiável e conteúdo
* aprovado pelos schemas abaixo + blocklist/allowlists (Fase 6).
*
* A chave privada NUNCA fica no repositório.
*/
var CatalogChangeKindSchema = zod.z.enum([
	"added",
	"changed",
	"removed",
	"fixed",
	"security"
]);
var CatalogChangeSchema = zod.z.object({
	kind: CatalogChangeKindSchema,
	text: LocalizedTextSchema
}).strict();
var CatalogChangelogEntrySchema = zod.z.object({
	catalogVersion: SemverSchema,
	releasedAt: IsoDateTimeSchema,
	changes: zod.z.array(CatalogChangeSchema).min(1).max(100)
}).strict();
var KilledTweakSchema = zod.z.object({
	tweakId: StableIdSchema,
	reason: LocalizedTextSchema,
	killedAt: IsoDateTimeSchema,
	replacementTweakId: StableIdSchema.optional()
}).strict();
/** Hash que fixa a versão pública do manifesto de saves (Ludusavi). */
var SaveManifestReferenceSchema = zod.z.object({
	url: HttpsUrlSchema,
	version: zod.z.string().min(1).max(80),
	sha256: Sha256HexSchema
}).strict();
function addDuplicateIssues(items, getKey, path, context) {
	const seen = /* @__PURE__ */ new Set();
	for (const item of items) {
		const key = getKey(item);
		if (seen.has(key)) context.addIssue({
			code: zod.z.ZodIssueCode.custom,
			message: `ID duplicado no catálogo: ${key}`,
			path: [...path]
		});
		seen.add(key);
	}
}
var CatalogPayloadSchema = zod.z.object({
	schemaVersion: zod.z.literal(1).prefault(1),
	catalogVersion: SemverSchema,
	publishedAt: IsoDateTimeSchema,
	minAppVersion: SemverSchema,
	changelog: zod.z.array(CatalogChangelogEntrySchema).max(200).prefault([]),
	tweaks: zod.z.array(TweakDefinitionSchema).max(2e3).prefault([]),
	programs: zod.z.array(WingetPackageSchema).max(2e3).prefault([]),
	programCollections: zod.z.array(ProgramCollectionSchema).max(100).prefault([]),
	peripherals: zod.z.array(PeripheralCatalogEntrySchema).max(1e3).prefault([]),
	themes: zod.z.array(ThemeDefinitionSchema).max(200).prefault([]),
	optimizationProfiles: zod.z.array(OptimizationProfileDefinitionSchema).max(100).prefault([]),
	processKnowledge: zod.z.array(ProcessKnowledgeEntrySchema).max(1e4).prefault([]),
	achievements: zod.z.array(AchievementDefinitionSchema).max(1e3).prefault([]),
	mascotAccessories: zod.z.array(MascotAccessoryDefinitionSchema).max(200).prefault([]),
	killedTweaks: zod.z.array(KilledTweakSchema).max(1e3).prefault([]),
	saveManifest: SaveManifestReferenceSchema.optional()
}).strict().superRefine((catalog, context) => {
	addDuplicateIssues(catalog.tweaks, (item) => item.id, ["tweaks"], context);
	addDuplicateIssues(catalog.programs, (item) => item.id, ["programs"], context);
	addDuplicateIssues(catalog.programCollections, (item) => item.id, ["programCollections"], context);
	addDuplicateIssues(catalog.peripherals, (item) => item.id, ["peripherals"], context);
	addDuplicateIssues(catalog.themes, (item) => item.id, ["themes"], context);
	addDuplicateIssues(catalog.optimizationProfiles, (item) => item.id, ["optimizationProfiles"], context);
	addDuplicateIssues(catalog.processKnowledge, (item) => item.id, ["processKnowledge"], context);
	addDuplicateIssues(catalog.achievements, (item) => item.id, ["achievements"], context);
	addDuplicateIssues(catalog.mascotAccessories, (item) => item.id, ["mascotAccessories"], context);
	addDuplicateIssues(catalog.killedTweaks, (item) => item.tweakId, ["killedTweaks"], context);
});
var SignedCatalogEnvelopeSchema = zod.z.object({
	format: zod.z.literal("postformat-signed-catalog"),
	version: zod.z.literal(1),
	keyId: StableIdSchema,
	algorithm: zod.z.literal("ed25519"),
	canonicalization: zod.z.literal("postformat-json-v1"),
	signedAt: IsoDateTimeSchema,
	/** Assinatura Ed25519 (64 bytes em Base64). */
	signature: zod.z.string().length(88).regex(/^[A-Za-z0-9+/]{86}==$/, "Assinatura Ed25519 inválida"),
	payload: CatalogPayloadSchema
}).strict();
var CatalogSourceSchema = zod.z.enum([
	"remote",
	"cache",
	"bundled"
]);
var CatalogViewSchema = zod.z.object({
	source: CatalogSourceSchema,
	payload: CatalogPayloadSchema,
	signatureVerified: zod.z.boolean(),
	signatureKeyId: StableIdSchema.nullable().prefault(null),
	fetchedAt: IsoDateTimeSchema,
	cacheExpiresAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
var CatalogRefreshStatusSchema = zod.z.enum([
	"updated",
	"not-modified",
	"offline",
	"rejected"
]);
var CatalogRefreshResultSchema = zod.z.object({
	status: CatalogRefreshStatusSchema,
	source: CatalogSourceSchema,
	catalogVersion: SemverSchema,
	signatureKeyId: StableIdSchema.nullable().prefault(null),
	messageKey: I18nKeySchema,
	error: AppErrorSchema.optional()
}).strict();
var CatalogValidationIssueSchema = zod.z.object({
	severity: zod.z.enum(["error", "warning"]),
	path: zod.z.string().max(300),
	message: zod.z.string().max(500)
}).strict();
var CatalogValidationResultSchema = zod.z.object({
	valid: zod.z.boolean(),
	catalogVersion: SemverSchema.optional(),
	checkedAt: IsoDateTimeSchema,
	issues: zod.z.array(CatalogValidationIssueSchema)
}).strict();
/** Conteúdo kill-switched visível para o usuário. */
var CatalogKillSwitchNoticeSchema = zod.z.object({
	tweakId: StableIdSchema,
	reason: LocalizedTextSchema,
	killedAt: IsoDateTimeSchema
}).strict();
