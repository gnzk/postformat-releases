// src/main/storage/jsonFile.ts
/** Escrita atômica de JSON pequeno; nunca deixa um arquivo meio escrito. */
async function writeJsonAtomic(filePath, value, directory) {
	await (0, node_fs_promises.mkdir)(directory, {
		recursive: true,
		mode: 448
	});
	const tempPath = node_path.default.join(directory, `.${node_path.default.basename(filePath)}.${process.pid}.${(0, node_crypto.randomBytes)(6).toString("hex")}.tmp`);
	try {
		await (0, node_fs_promises.writeFile)(tempPath, JSON.stringify(value, null, 2), {
			encoding: "utf8",
			mode: 384,
			flag: "wx"
		});
		await (0, node_fs_promises.rename)(tempPath, filePath);
	} catch (cause) {
		await (0, node_fs_promises.rm)(tempPath, { force: true }).catch(() => void 0);
		throw cause;
	}
}
async function readJsonFile(filePath, maxBytes) {
	if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) throw new RangeError("Limite de leitura inválido.");
	let handle;
	try {
		handle = await (0, node_fs_promises.open)(filePath, "r");
		const info = await handle.stat();
		if (!info.isFile() || info.size > maxBytes) throw new Error("Arquivo JSON inválido ou acima do limite.");
		const chunks = [];
		let total = 0;
		while (true) {
			const buffer = Buffer.allocUnsafe(Math.min(65536, maxBytes - total + 1));
			const { bytesRead } = await handle.read(buffer, 0, buffer.length, null);
			if (bytesRead === 0) break;
			total += bytesRead;
			if (total > maxBytes) throw new Error("Arquivo JSON inválido ou acima do limite.");
			chunks.push(buffer.subarray(0, bytesRead));
		}
		return JSON.parse(Buffer.concat(chunks, total).toString("utf8"));
	} catch (cause) {
		if (cause instanceof SyntaxError || cause.code === "ENOENT") return null;
		throw cause;
	} finally {
		if (handle) await handle.close();
	}
}

function storageError$1(code, messageKey) {
	return new AppErrorException(createAppError({
		code,
		messageKey,
		retryable: true
	}));
}
