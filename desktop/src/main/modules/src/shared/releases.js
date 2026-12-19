// src/shared/releases.ts
/**
* Manifesto público de releases servido pelo site. O app nunca recebe uma URL
* do renderer: o main busca um endereço fixo derivado de brand.config.ts e
* valida tamanho, HTTPS, schema e origem antes de expor o status.
*/
var ReleaseDownloadSchema = zod.z.object({
	url: zod.z.string().trim().min(1).max(2048).refine((value) => value.startsWith("https://"), "URL de download precisa ser HTTPS"),
	sizeBytes: zod.z.number().int().nonnegative().max(2 ** 31),
	sha256: zod.z.string().regex(/^[a-f0-9]{64}$/i).nullable().prefault(null)
}).strict();
var ReleaseDownloadsSchema = zod.z.object({
	installer: ReleaseDownloadSchema.nullable().prefault(null),
	portable: ReleaseDownloadSchema.nullable().prefault(null)
}).strict();
var ReleaseManifestSchema = zod.z.object({
	schemaVersion: zod.z.literal(1),
	version: SemverSchema,
	channel: zod.z.enum(["stable", "beta"]).prefault("stable"),
	publishedAt: IsoDateTimeSchema,
	title: zod.z.string().trim().min(1).max(120),
	notes: zod.z.array(zod.z.string().trim().min(1).max(500)).max(20).prefault([]),
	downloads: ReleaseDownloadsSchema.nullable().prefault(null)
}).strict();
var ReleasePhaseSchema = zod.z.enum([
	"disabled",
	"idle",
	"checking",
	"up-to-date",
	"available",
	"error"
]);
var ReleaseFeedStatusSchema = zod.z.object({
	phase: ReleasePhaseSchema,
	currentVersion: SemverSchema,
	latestVersion: SemverSchema.nullable().prefault(null),
	publishedAt: IsoDateTimeSchema.nullable().prefault(null),
	title: zod.z.string().max(120).nullable().prefault(null),
	notes: zod.z.array(zod.z.string().max(500)).max(20).prefault([]),
	downloads: ReleaseDownloadsSchema.nullable().prefault(null),
	messageKey: zod.z.string().trim().min(1).max(120),
	checkedAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
