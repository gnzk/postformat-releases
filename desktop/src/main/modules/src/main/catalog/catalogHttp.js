// src/main/catalog/catalogHttp.ts
var CatalogHttpError = class extends Error {
	reason;
	status;
	constructor(reason, status = null) {
		super(`Falha HTTP do catálogo: ${reason}`);
		this.name = "CatalogHttpError";
		this.reason = reason;
		this.status = status;
	}
};
/** Implementação de produção: somente HTTPS, sem credenciais e com limite de bytes. */
var NodeCatalogHttpClient = class {
	fetchImpl;
	constructor(fetchImpl = globalThis.fetch) {
		this.fetchImpl = fetchImpl;
	}
	async get(request) {
		let url;
		try {
			url = new URL(request.url);
		} catch {
			throw new CatalogHttpError("insecure-url");
		}
		if (url.protocol !== "https:" || url.username || url.password) throw new CatalogHttpError("insecure-url");
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), request.timeoutMs);
		try {
			const headers = {
				Accept: "application/json",
				"Cache-Control": "no-cache",
				"User-Agent": request.userAgent
			};
			if (request.etag) headers["If-None-Match"] = request.etag;
			const response = await this.fetchImpl(url.toString(), {
				method: "GET",
				redirect: "follow",
				signal: controller.signal,
				headers
			});
			const finalUrl = response.url || url.toString();
			if (!finalUrl.startsWith("https://")) throw new CatalogHttpError("redirect-insecure", response.status);
			if (response.status === 304) return {
				status: 304,
				body: "",
				etag: response.headers.get("etag") ?? request.etag,
				finalUrl
			};
			if (!response.ok) return {
				status: response.status,
				body: "",
				etag: response.headers.get("etag"),
				finalUrl
			};
			const contentLength = Number.parseInt(response.headers.get("content-length") ?? "", 10);
			if (Number.isFinite(contentLength) && contentLength > request.maxBytes) throw new CatalogHttpError("too-large", response.status);
			const body = await readLimitedBody(response, request.maxBytes);
			const stripped = body.charCodeAt(0) === 65279 ? body.slice(1) : body;
			if (stripped.trim().length === 0) throw new CatalogHttpError("empty-body", response.status);
			return {
				status: response.status,
				body: stripped,
				etag: response.headers.get("etag"),
				finalUrl
			};
		} catch (cause) {
			if (cause instanceof CatalogHttpError) throw cause;
			if (cause instanceof Error && cause.name === "AbortError") throw new CatalogHttpError("timeout");
			throw new CatalogHttpError("network");
		} finally {
			clearTimeout(timer);
		}
	}
};
async function readLimitedBody(response, maxBytes) {
	if (!response.body) return "";
	const reader = response.body.getReader();
	const chunks = [];
	let total = 0;
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			if (!value) continue;
			total += value.byteLength;
			if (total > maxBytes) {
				await reader.cancel().catch(() => void 0);
				throw new CatalogHttpError("too-large", response.status);
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	const combined = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		combined.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return new TextDecoder("utf-8").decode(combined);
}
