// src/shared/updates.ts
/**
* Contrato do atualizador.
* A verificação é sempre iniciada pelo usuário; nada é baixado ou instalado
* automaticamente. O download só acontece em build empacotado com canal
* publicado e assinatura configurada (ver `publisherName` no app-update.yml).
*/
var UpdatePhaseSchema = zod.z.enum([
	"unsupported",
	"not-configured",
	"idle",
	"checking",
	"up-to-date",
	"available",
	"downloading",
	"downloaded",
	"installing",
	"error"
]);
var UpdateStatusSchema = zod.z.object({
	phase: UpdatePhaseSchema,
	currentVersion: SemverSchema,
	configured: zod.z.boolean(),
	canCheck: zod.z.boolean(),
	canDownload: zod.z.boolean(),
	canInstall: zod.z.boolean(),
	availableVersion: SemverSchema.nullable().prefault(null),
	releaseDate: IsoDateTimeSchema.nullable().prefault(null),
	progressPercent: zod.z.number().min(0).max(100).nullable().prefault(null),
	messageKey: zod.z.string().min(1).max(120),
	checkedAt: IsoDateTimeSchema.nullable().prefault(null)
}).strict();
