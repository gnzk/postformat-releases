// src/renderer/src/lib/format.ts
function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}
function formatClock(date) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
function formatDate(date) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(date);
}
function formatNumber(value, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits }).format(
    value,
  );
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  return `${formatNumber(bytes / 1024 ** exponent)} ${units[exponent] ?? "B"}`;
}
function formatDuration(seconds) {
  if (seconds === null || !Number.isFinite(seconds)) return "—";
  if (seconds < 60) return `${formatNumber(seconds)} s`;
  return `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} s`;
}
function sourceLabel(source) {
  switch (source) {
    case "remote":
      return "Remoto assinado";
    case "cache":
      return "Cache verificado";
    case "bundled":
      return "Embutido";
    default:
      return source;
  }
}
function scoreBandLabel(band) {
  switch (band) {
    case "excellent":
      return "Excelente";
    case "good":
      return "Bom";
    case "fair":
      return "Regular";
    case "poor":
      return "Baixo";
    case "critical":
      return "Crítico";
    default:
      return band;
  }
}
function helperStateLabel(state) {
  switch (state) {
    case "not-started":
      return "Em espera · UAC sob demanda";
    case "starting":
      return "Iniciando…";
    case "ready":
      return "Conectado";
    case "stopped":
      return "Encerrado por inatividade";
    case "error":
      return "Indisponível";
    default:
      return state;
  }
}
