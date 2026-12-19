// src/main/security/crypto.ts
function scryptAsync(password, salt, keyLength, options) {
	return new Promise((resolve, reject) => {
		(0, node_crypto.scrypt)(password, salt, keyLength, options, (error, derivedKey) => {
			if (error) reject(error);
			else resolve(derivedKey);
		});
	});
}
var IV_BYTES = 12;
var AUTH_TAG_BYTES = 16;
var DATA_KEY_BYTES = 32;
var SALT_BYTES = 16;
var DEFAULT_SCRYPT_PARAMS = Object.freeze({
	costN: 16384,
	blockSizeR: 8,
	parallelizationP: 1
});
function cryptoError(messageKey) {
	return new AppErrorException(createAppError({
		code: "PERMISSION_DENIED",
		messageKey,
		retryable: false
	}));
}
function createDataKey() {
	return (0, node_crypto.randomBytes)(DATA_KEY_BYTES);
}
function createKdf(salt = (0, node_crypto.randomBytes)(SALT_BYTES)) {
	return ScryptKdfSchema.parse({
		algorithm: "scrypt",
		salt: salt.toString("base64"),
		costN: DEFAULT_SCRYPT_PARAMS.costN,
		blockSizeR: DEFAULT_SCRYPT_PARAMS.blockSizeR,
		parallelizationP: DEFAULT_SCRYPT_PARAMS.parallelizationP,
		keyLength: 32
	});
}
async function deriveKey(secret, kdf) {
	const parsed = ScryptKdfSchema.parse(kdf);
	const salt = Buffer.from(parsed.salt, "base64");
	const maxmem = Math.max(33554432, 128 * parsed.costN * parsed.blockSizeR * 2);
	try {
		return await scryptAsync(secret, salt, parsed.keyLength, {
			N: parsed.costN,
			r: parsed.blockSizeR,
			p: parsed.parallelizationP,
			maxmem
		});
	} catch {
		throw cryptoError("errors.crypto.kdfFailed");
	}
}
function encryptAesGcm(key, plaintext, aad) {
	if (key.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	const iv = (0, node_crypto.randomBytes)(IV_BYTES);
	const cipher = (0, node_crypto.createCipheriv)("aes-256-gcm", key, iv, { authTagLength: AUTH_TAG_BYTES });
	if (aad) cipher.setAAD(Buffer.from(aad, "utf8"), { plaintextLength: Buffer.byteLength(plaintext) });
	const ciphertext = Buffer.concat([cipher.update(typeof plaintext === "string" ? Buffer.from(plaintext, "utf8") : plaintext), cipher.final()]);
	const authTag = cipher.getAuthTag();
	return AesGcmPayloadSchema.parse({
		algorithm: "aes-256-gcm",
		iv: iv.toString("base64"),
		authTag: authTag.toString("base64"),
		ciphertext: ciphertext.toString("base64"),
		...aad ? { aad } : {}
	});
}
function decryptAesGcm(key, payload) {
	if (key.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	const parsed = AesGcmPayloadSchema.parse(payload);
	try {
		const iv = Buffer.from(parsed.iv, "base64");
		const authTag = Buffer.from(parsed.authTag, "base64");
		if (iv.length !== IV_BYTES || authTag.length !== AUTH_TAG_BYTES) throw new Error("invalid envelope");
		const decipher = (0, node_crypto.createDecipheriv)("aes-256-gcm", key, iv, { authTagLength: AUTH_TAG_BYTES });
		if (parsed.aad) decipher.setAAD(Buffer.from(parsed.aad, "utf8"), { plaintextLength: Buffer.from(parsed.ciphertext, "base64").length });
		decipher.setAuthTag(authTag);
		return Buffer.concat([decipher.update(Buffer.from(parsed.ciphertext, "base64")), decipher.final()]);
	} catch {
		throw cryptoError("errors.crypto.decryptFailed");
	}
}
function wrapDataKey(kek, dataKey, aad) {
	if (dataKey.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	return encryptAesGcm(kek, dataKey, aad);
}
function unwrapDataKey(kek, wrapped) {
	const dataKey = decryptAesGcm(kek, wrapped);
	if (dataKey.length !== DATA_KEY_BYTES) throw cryptoError("errors.crypto.invalidKey");
	return dataKey;
}
function sha256Hex(data) {
	return (0, node_crypto.createHash)("sha256").update(data).digest("hex");
}
