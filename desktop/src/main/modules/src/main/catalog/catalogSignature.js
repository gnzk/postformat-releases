// src/main/catalog/catalogSignature.ts
function failure(code, messageKey, details) {
	return {
		ok: false,
		code,
		messageKey,
		...details ? { details } : {}
	};
}
function parsePublicKey(publicKeyBase64) {
	return (0, node_crypto.createPublicKey)({
		key: Buffer.from(publicKeyBase64, "base64"),
		format: "der",
		type: "spki"
	});
}
/** Revalida a assinatura e a janela de validade da chave. */
function verifyCatalogEnvelope(envelope, keys, now) {
	const key = keys.find((candidate) => candidate.keyId === envelope.keyId);
	if (!key) return failure("unknown-key", "catalog.signature.unknownKey");
	const validFrom = Date.parse(key.validFrom);
	const validUntil = key.validUntil === null ? null : Date.parse(key.validUntil);
	if (!Number.isFinite(validFrom)) return failure("invalid-key", "catalog.signature.invalidKey");
	if (now.getTime() < validFrom) return failure("not-yet-valid", "catalog.signature.keyNotYetValid");
	if (validUntil !== null && (!Number.isFinite(validUntil) || now.getTime() > validUntil)) return failure("expired-key", "catalog.signature.keyExpired");
	try {
		const publicKey = parsePublicKey(key.publicKeyBase64);
		if (!(0, node_crypto.verify)(null, Buffer.from(canonicalCatalogEnvelope(envelope), "utf8"), publicKey, Buffer.from(envelope.signature, "base64"))) return failure("invalid-signature", "catalog.signature.invalid");
	} catch {
		return failure("invalid-key", "catalog.signature.invalidKey");
	}
	return {
		ok: true,
		keyId: key.keyId,
		publicKeyBase64: key.publicKeyBase64
	};
}
