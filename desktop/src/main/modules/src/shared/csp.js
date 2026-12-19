// src/shared/csp.ts
function buildContentSecurityPolicy(options) {
	const connectOrigins = /* @__PURE__ */ new Set(["'self'"]);
	for (const candidate of options.connectOrigins ?? []) try {
		const url = new URL(candidate);
		if (url.protocol === "https:") connectOrigins.add(url.origin);
	} catch {}
	if (options.dev) {
		connectOrigins.add("http://localhost:*");
		connectOrigins.add("http://127.0.0.1:*");
		connectOrigins.add("ws://localhost:*");
		connectOrigins.add("ws://127.0.0.1:*");
	}
	return [
		"default-src 'self'",
		`script-src ${options.dev ? "'self' 'unsafe-inline'" : "'self'"}`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data: blob:",
		"font-src 'self' data:",
		`connect-src ${[...connectOrigins].join(" ")}`,
		"media-src 'none'",
		"object-src 'none'",
		"frame-src 'none'",
		"worker-src 'self' blob:",
		"manifest-src 'self'",
		"base-uri 'none'",
		"form-action 'none'",
		"frame-ancestors 'none'"
	].join("; ");
}
