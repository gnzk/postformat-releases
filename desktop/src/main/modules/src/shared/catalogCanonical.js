// src/shared/catalogCanonical.ts
/**
* JSON canônico do PostFormat.
*
* Regras (`postformat-json-v1`):
* - objetos têm chaves ordenadas por code unit;
* - arrays preservam a ordem;
* - `undefined` em objeto é omitido e em array vira `null`;
* - números precisam ser finitos; strings são escapadas por JSON.stringify;
* - a saída não tem espaços.
*
* A assinatura cobre o envelope sem o campo `signature`. Assim, `keyId`,
* `signedAt`, algoritmo e payload não podem ser trocados sem invalidar a
* assinatura.
*/
function canonicalizeValue(value, seen) {
	if (value === null) return "null";
	switch (typeof value) {
		case "boolean": return value ? "true" : "false";
		case "number":
			if (!Number.isFinite(value)) throw new Error("Número não finito no JSON canônico.");
			return JSON.stringify(value);
		case "string": return JSON.stringify(value);
		case "object": {
			if (seen.has(value)) throw new Error("Referência circular no JSON canônico.");
			seen.add(value);
			let output;
			if (Array.isArray(value)) output = `[${value.map((entry) => entry === void 0 ? "null" : canonicalizeValue(entry, seen)).join(",")}]`;
			else {
				const record = value;
				output = `{${Object.keys(record).filter((key) => record[key] !== void 0).sort().map((key) => `${JSON.stringify(key)}:${canonicalizeValue(record[key], seen)}`).join(",")}}`;
			}
			seen.delete(value);
			return output;
		}
		default: throw new Error(`Tipo não suportado no JSON canônico: ${typeof value}.`);
	}
}
function canonicalizeJson(value) {
	return canonicalizeValue(value, /* @__PURE__ */ new Set());
}
function catalogEnvelopeBody(envelope) {
	return {
		format: envelope.format,
		version: envelope.version,
		keyId: envelope.keyId,
		algorithm: envelope.algorithm,
		canonicalization: envelope.canonicalization,
		signedAt: envelope.signedAt,
		payload: envelope.payload
	};
}
function canonicalCatalogEnvelope(envelope) {
	return canonicalizeJson(catalogEnvelopeBody(envelope));
}
