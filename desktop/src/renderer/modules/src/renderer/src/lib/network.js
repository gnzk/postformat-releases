// src/renderer/src/lib/network.ts
var LATENCY_TARGET_ORDER = Object.freeze([
  "gateway",
  "cloudflare",
  "google",
  "quad9",
]);
var LATENCY_TARGET_META = Object.freeze({
  gateway: {
    label: "Gateway",
    shortLabel: "GW",
    color: "rgb(var(--pf-info-rgb))",
    description: "Seu roteador. O IP é usado localmente e nunca é salvo.",
  },
  cloudflare: {
    label: "Cloudflare",
    shortLabel: "CF",
    color: "rgb(var(--pf-primary-rgb))",
    description: "1.1.1.1 — alvo público fixo.",
  },
  google: {
    label: "Google",
    shortLabel: "GG",
    color: "rgb(var(--pf-secondary-rgb))",
    description: "8.8.8.8 — alvo público fixo.",
  },
  quad9: {
    label: "Quad9",
    shortLabel: "Q9",
    color: "rgb(var(--pf-accent-rgb))",
    description: "9.9.9.9 — alvo público fixo.",
  },
});
function latencyQuality(averageMs) {
  if (averageMs === null || averageMs === void 0 || !Number.isFinite(averageMs))
    return {
      label: "Sem dados",
      tone: "neutral",
    };
  if (averageMs < 30)
    return {
      label: "Ótima",
      tone: "success",
    };
  if (averageMs < 60)
    return {
      label: "Boa",
      tone: "info",
    };
  if (averageMs < 100)
    return {
      label: "Aceitável",
      tone: "warning",
    };
  return {
    label: "Alta",
    tone: "danger",
  };
}
function comparisonLabel(verdict) {
  switch (verdict) {
    case "improved":
      return "Melhorou em relação ao teste anterior";
    case "worse":
      return "Piorou em relação ao teste anterior";
    case "unchanged":
      return "Praticamente igual ao teste anterior";
    case "unknown":
      return "Sem comparação confiável";
    default:
      return "Ainda sem comparação";
  }
}
function formatMs(value) {
  if (value === null || value === void 0 || !Number.isFinite(value)) return "—";
  return `${formatNumber(value)} ms`;
}
function formatPercent(value) {
  if (value === null || value === void 0 || !Number.isFinite(value)) return "—";
  return `${formatNumber(value)}%`;
}
/**
 * Converte amostras em coordenadas para o gráfico SVG. Amostras nulas viram
 * lacunas (null) — o componente não inventa valores para perdas.
 */
function samplePoints(samples, width, height, padding, maxValue) {
  if (samples.length === 0) return [];
  const usableWidth = Math.max(1, width - padding * 2);
  const usableHeight = Math.max(1, height - padding * 2);
  const safeMax = maxValue > 0 ? maxValue : 1;
  const step = samples.length > 1 ? usableWidth / (samples.length - 1) : 0;
  return samples.map((sample, index) => {
    if (sample === null || !Number.isFinite(sample)) return null;
    return [
      padding + index * step,
      padding +
        usableHeight -
        (Math.min(sample, safeMax) / safeMax) * usableHeight,
    ];
  });
}
function maxSample(samples) {
  let max = 0;
  for (const sample of samples)
    if (sample !== null && Number.isFinite(sample) && sample > max)
      max = sample;
  return max;
}
