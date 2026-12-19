// src/main/backup/backupCrypto.ts
var MAGIC = Buffer.from("PFB1", "ascii");
var VERSION = Buffer.from([
	0,
	0,
	0,
	1
]);
var HEADER_BYTES = MAGIC.length + VERSION.length + 12;
var TAG_BYTES = 16;
function backupCryptoError(messageKey) {
	return new AppErrorException(createAppError({
		code: "IO",
		messageKey,
		retryable: false
	}));
}
function createBackupKdf() {
	return createKdf();
}
function deriveBackupKey(passphrase, kdf) {
	return deriveKey(passphrase, ScryptKdfSchema.parse(kdf));
}
function tempPathFor(targetPath) {
	return `${targetPath}.${process.pid}.${(0, node_crypto.randomBytes)(5).toString("hex")}.tmp`;
}
async function finalizeTemp(tempPath, targetPath) {
	await (0, node_fs_promises.rm)(targetPath, { force: true });
	await (0, node_fs_promises.rename)(tempPath, targetPath);
}
/** Copia um arquivo calculando SHA-256, sem shell e preservando nada além do conteúdo. */
async function copyFileWithHash(sourcePath, targetPath) {
	const tempPath = tempPathFor(targetPath);
	const hash = (0, node_crypto.createHash)("sha256");
	let bytes = 0;
	await new Promise((resolve, reject) => {
		const read = (0, node_fs.createReadStream)(sourcePath);
		const write = (0, node_fs.createWriteStream)(tempPath, {
			mode: 384,
			flags: "wx"
		});
		read.on("data", (chunk) => {
			hash.update(chunk);
			bytes += chunk.length;
		});
		read.on("error", reject);
		write.on("error", reject);
		write.on("finish", resolve);
		read.pipe(write);
	}).catch(async (cause) => {
		await (0, node_fs_promises.rm)(tempPath, { force: true });
		throw cause;
	});
	await finalizeTemp(tempPath, targetPath);
	return {
		sha256: hash.digest("hex"),
		bytes
	};
}
/** Criptografa conteúdo com AES-256-GCM em streaming e calcula hash do original. */
async function encryptFileTo(sourcePath, targetPath, key) {
	const tempPath = tempPathFor(targetPath);
	const iv = (0, node_crypto.randomBytes)(12);
	const cipher = (0, node_crypto.createCipheriv)("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
	const hash = (0, node_crypto.createHash)("sha256");
	let plainBytes = 0;
	await new Promise((resolve, reject) => {
		const read = (0, node_fs.createReadStream)(sourcePath);
		const write = (0, node_fs.createWriteStream)(tempPath, {
			mode: 384,
			flags: "wx"
		});
		let settled = false;
		const fail = (cause) => {
			if (settled) return;
			settled = true;
			reject(cause);
		};
		read.on("error", fail);
		cipher.on("error", fail);
		write.on("error", fail);
		read.on("data", (chunk) => {
			hash.update(chunk);
			plainBytes += chunk.length;
		});
		write.on("finish", () => {
			if (settled) return;
			settled = true;
			resolve();
		});
		write.write(MAGIC);
		write.write(VERSION);
		write.write(iv);
		read.pipe(cipher).pipe(write, { end: false });
		cipher.on("end", () => {
			write.end(cipher.getAuthTag());
		});
	}).catch(async (cause) => {
		await (0, node_fs_promises.rm)(tempPath, { force: true });
		throw cause;
	});
	const encryptedBytes = (await (0, node_fs_promises.stat)(tempPath)).size;
	await finalizeTemp(tempPath, targetPath);
	return {
		sha256: hash.digest("hex"),
		plainBytes,
		encryptedBytes
	};
}
async function decryptFileTo(sourcePath, targetPath, key) {
	const info = await (0, node_fs_promises.stat)(sourcePath);
	if (info.size < HEADER_BYTES + TAG_BYTES) throw backupCryptoError("errors.backup.encryptedFileInvalid");
	const handle = await (0, node_fs_promises.open)(sourcePath, "r");
	const header = Buffer.alloc(HEADER_BYTES);
	const tag = Buffer.alloc(TAG_BYTES);
	try {
		await handle.read(header, 0, HEADER_BYTES, 0);
		await handle.read(tag, 0, TAG_BYTES, info.size - TAG_BYTES);
	} finally {
		await handle.close();
	}
	if (!header.subarray(0, 4).equals(MAGIC)) throw backupCryptoError("errors.backup.encryptedFileInvalid");
	const iv = header.subarray(8, HEADER_BYTES);
	const tempPath = tempPathFor(targetPath);
	const decipher = (0, node_crypto.createDecipheriv)("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
	decipher.setAuthTag(tag);
	const hash = (0, node_crypto.createHash)("sha256");
	let bytes = 0;
	await new Promise((resolve, reject) => {
		const read = (0, node_fs.createReadStream)(sourcePath, {
			start: HEADER_BYTES,
			end: info.size - TAG_BYTES - 1
		});
		const write = (0, node_fs.createWriteStream)(tempPath, {
			mode: 384,
			flags: "wx"
		});
		let settled = false;
		const fail = (cause) => {
			if (settled) return;
			settled = true;
			reject(cause);
		};
		read.on("error", fail);
		decipher.on("error", fail);
		write.on("error", fail);
		write.on("finish", () => {
			if (settled) return;
			settled = true;
			resolve();
		});
		read.pipe(decipher).pipe(write);
		decipher.on("data", (chunk) => {
			hash.update(chunk);
			bytes += chunk.length;
		});
	}).catch(async (cause) => {
		await (0, node_fs_promises.rm)(tempPath, { force: true });
		throw cause;
	});
	await finalizeTemp(tempPath, targetPath);
	return {
		sha256: hash.digest("hex"),
		bytes
	};
}
async function hashFile$1(filePath) {
	return new Promise((resolve, reject) => {
		const hash = (0, node_crypto.createHash)("sha256");
		const read = (0, node_fs.createReadStream)(filePath);
		read.on("data", (chunk) => hash.update(chunk));
		read.on("error", reject);
		read.on("end", () => resolve(hash.digest("hex")));
	});
}
async function ensureParentDirectory(filePath) {
	await (0, node_fs_promises.mkdir)(node_path.default.dirname(filePath), { recursive: true });
}
