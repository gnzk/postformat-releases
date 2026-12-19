// src/main/security/externalLinkPolicy.ts
/**
* O renderer nunca navega diretamente para a web. Links externos só são
* abertos pelo main, via HTTPS, em hosts explicitamente derivados de
* brand.config.ts. Qualquer host, porta, credencial ou esquema diferente é
* recusado.
*/
var EXTRA_ALLOWED_HOSTS = [
	"github.com",
	"www.microsoft.com",
	"support.microsoft.com",
	"apps.microsoft.com",
	"www.logitechg.com",
	"www.razer.com",
	"www.corsair.com",
	"steelseries.com",
	"www.hyperx.com",
	"www.redragongaming.com",
	"www.nvidia.com",
	"www.amd.com",
	"www.intel.com",
	"www.realtek.com"
];
function buildAllowedExternalHosts() {
	const hosts = new Set(EXTRA_ALLOWED_HOSTS);
	for (const value of Object.values(brand.links)) {
		if (!value) continue;
		try {
			const url = new URL(value);
			if (url.protocol === "https:") hosts.add(url.hostname.toLowerCase());
		} catch {}
	}
	return hosts;
}
function isAllowedExternalUrl(rawUrl, allowedHosts = buildAllowedExternalHosts()) {
	try {
		const url = new URL(rawUrl);
		if (url.protocol !== "https:") return false;
		if (url.username || url.password) return false;
		if (url.port !== "") return false;
		if (!allowedHosts.has(url.hostname.toLowerCase())) return false;
		return true;
	} catch {
		return false;
	}
}
