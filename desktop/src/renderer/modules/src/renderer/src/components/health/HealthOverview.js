// src/renderer/src/components/health/HealthOverview.tsx
function usageTone(percent) {
  if (percent >= 90) return "bg-danger";
  if (percent >= 70) return "bg-warning";
  return "bg-primary";
}
function diskTone(status) {
  if (status === "healthy") return "success";
  if (status === "warning") return "warning";
  if (status === "critical") return "danger";
  return "neutral";
}
function HealthOverview({
  overview,
  loading,
  generatingReport,
  report,
  onRefresh,
  onGenerateReport,
  onNavigate,
}) {
  if (loading && !overview)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
      className: "space-y-3",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
          className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-28",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-28",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-28",
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
              className: "h-28",
            }),
          ],
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
          className: "h-56",
        }),
      ],
    });
  if (!overview)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
      icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, {
        className: "h-5 w-5",
      }),
      title: "Não foi possível ler a saúde agora",
      description:
        "A leitura é local e somente leitura. Tente atualizar; nenhuma alteração foi feita no Windows.",
      action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
        size: "sm",
        variant: "secondary",
        onClick: onRefresh,
        children: "Tentar novamente",
      }),
    });
  const ramPercent =
    overview.usage.ramTotalMb > 0
      ? (overview.usage.ramUsedMb / overview.usage.ramTotalMb) * 100
      : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
    className: "space-y-4",
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "flex flex-wrap items-center gap-2",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
            tone: "success",
            className: "normal-case tracking-normal",
            children: [
              "capturado ",
              new Date(overview.capturedAt).toLocaleTimeString("pt-BR"),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "ghost",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
              className: "h-3.5 w-3.5",
            }),
            onClick: onRefresh,
            "data-testid": "health-refresh",
            children: "Atualizar leitura",
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
            size: "sm",
            variant: "secondary",
            icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
              className: "h-3.5 w-3.5",
            }),
            loading: generatingReport,
            onClick: onGenerateReport,
            "data-testid": "health-generate-report",
            children: "Gerar relatório HTML",
          }),
        ],
      }),
      report
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className:
              "rounded-token border border-success/30 bg-success/10 px-4 py-2 text-[11px] text-success",
            children: [
              "Relatório criado em ",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                className: "font-mono",
                children: report.filePath,
              }),
              " (",
              formatBytes(report.sizeBytes),
              "). O arquivo é local e não contém nome de usuário, IP ou caminhos pessoais.",
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, {
                    className: "h-3.5 w-3.5 text-primary",
                  }),
                  " CPU",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-2 font-display text-3xl font-semibold text-text",
                children: [formatNumber(overview.usage.cpuPercent), "%"],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className:
                  "mt-2 h-1.5 overflow-hidden rounded-full bg-elevated",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: cn(
                    "h-full rounded-full",
                    usageTone(overview.usage.cpuPercent),
                  ),
                  style: { width: `${overview.usage.cpuPercent}%` },
                }),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1.5 text-[9px] text-muted",
                children: "Carga média informada pelo Windows.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemoryStick, {
                    className: "h-3.5 w-3.5 text-secondary",
                  }),
                  " RAM",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-2 font-display text-3xl font-semibold text-text",
                children: [formatNumber(ramPercent), "%"],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className:
                  "mt-2 h-1.5 overflow-hidden rounded-full bg-elevated",
                children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                  className: cn("h-full rounded-full", usageTone(ramPercent)),
                  style: { width: `${Math.min(100, ramPercent)}%` },
                }),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-1.5 text-[9px] text-muted",
                children: [
                  formatNumber(overview.usage.ramUsedMb / 1024),
                  " GB de",
                  " ",
                  formatNumber(overview.usage.ramTotalMb / 1024),
                  " GB.",
                ],
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
                    className: "h-3.5 w-3.5 text-info",
                  }),
                  " Disco do sistema",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 font-display text-3xl font-semibold text-text",
                children:
                  overview.usage.systemDiskFreeGb === null
                    ? "—"
                    : `${formatNumber(overview.usage.systemDiskFreeGb)} GB`,
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-1.5 text-[9px] text-muted",
                children: "Espaço livre. Menos de 10 GB pede atenção.",
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, {
                    className: "h-3.5 w-3.5 text-warning",
                  }),
                  " Inicialização",
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                className: "mt-2 font-display text-3xl font-semibold text-text",
                children:
                  overview.bootTimeSeconds === null
                    ? "—"
                    : formatDuration(overview.bootTimeSeconds),
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                className: "mt-1.5 text-[9px] text-muted",
                children: [
                  "Tempo ligado: ",
                  formatDuration(overview.uptimeSeconds),
                  ".",
                ],
              }),
            ],
          }),
        ],
      }),
      overview.alerts.length > 0
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "p-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className: "flex items-center gap-2",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
                    className: "h-4 w-4 text-warning",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Alertas",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
                    tone: "warning",
                    className: "ml-auto normal-case tracking-normal",
                    children: overview.alerts.length,
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "mt-3 space-y-2",
                children: overview.alerts.map((alert) =>
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "div",
                    {
                      className: cn(
                        "flex flex-wrap items-center gap-2 rounded-token-sm border px-3 py-2 text-[10px]",
                        alert.severity === "critical"
                          ? "border-danger/30 bg-danger/10 text-danger"
                          : alert.severity === "warning"
                            ? "border-warning/30 bg-warning/10 text-warning"
                            : "border-info/30 bg-info/10 text-info",
                      ),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                          className: "min-w-0 flex-1",
                          children: healthAlertText(alert),
                        }),
                        alert.action === "open-cleanup"
                          ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                              Button,
                              {
                                size: "sm",
                                variant: "ghost",
                                className: "h-6 px-2 text-[9px]",
                                onClick: () => onNavigate("tools"),
                                children: "Abrir ferramentas",
                              },
                            )
                          : null,
                      ],
                    },
                    alert.id,
                  ),
                ),
              }),
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
        className: "grid gap-4 lg:grid-cols-12",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
            className: "lg:col-span-8",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                className:
                  "flex items-center gap-2 border-b border-border/60 px-4 py-3",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
                    className: "h-4 w-4 text-primary",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                    className: "text-xs font-semibold text-text",
                    children: "Discos e SMART",
                  }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
                    className: "ml-auto font-mono text-[9px] text-muted",
                    children: [overview.disks.length, " disco(s)"],
                  }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                className: "space-y-3 p-4",
                children:
                  overview.disks.length === 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "rounded-token-sm border border-dashed border-border/60 px-3 py-4 text-[10px] text-muted",
                        children:
                          "O Windows não expôs discos SMART. Isso não significa que o disco esteja ruim; alguns drivers/RAID não publicam esses contadores.",
                      })
                    : overview.disks.map((disk) =>
                        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                          "div",
                          {
                            className:
                              "rounded-token-sm border border-border/60 bg-elevated/20 p-3",
                            children: [
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "div",
                                {
                                  className:
                                    "flex flex-wrap items-center gap-2",
                                  children: [
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      "p",
                                      {
                                        className:
                                          "min-w-0 flex-1 truncate text-[11px] font-medium text-text",
                                        children: disk.diskName,
                                      },
                                    ),
                                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                      Badge,
                                      {
                                        tone: diskTone(disk.status),
                                        className:
                                          "normal-case tracking-normal",
                                        children:
                                          SMART_STATUS_LABELS[disk.status],
                                      },
                                    ),
                                  ],
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                "div",
                                {
                                  className:
                                    "mt-2 h-1.5 overflow-hidden rounded-full bg-elevated",
                                  children: /* @__PURE__ */ (0,
                                  import_jsx_runtime.jsx)("div", {
                                    className: cn(
                                      "h-full rounded-full",
                                      disk.status === "critical"
                                        ? "bg-danger"
                                        : disk.status === "warning"
                                          ? "bg-warning"
                                          : "bg-primary",
                                    ),
                                    style: {
                                      width: `${disk.healthPercent ?? 0}%`,
                                    },
                                  }),
                                },
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                "p",
                                {
                                  className:
                                    "mt-1.5 font-mono text-[8px] text-muted",
                                  children: [
                                    disk.healthPercent === null
                                      ? "saúde não exposta"
                                      : `${disk.healthPercent}% de vida`,
                                    " · ",
                                    disk.kind.toUpperCase(),
                                    " · ",
                                    disk.poweredOnHours === null
                                      ? "horas não expostas"
                                      : `${formatNumber(disk.poweredOnHours, 0)} h ligado`,
                                    " · ",
                                    disk.temperatureC === null
                                      ? "temperatura não exposta"
                                      : `${disk.temperatureC} °C`,
                                  ],
                                },
                              ),
                            ],
                          },
                          `${disk.diskName}-${disk.kind}`,
                        ),
                      ),
              }),
            ],
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: "space-y-4 lg:col-span-4",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        BatteryCharging,
                        { className: "h-4 w-4 text-success" },
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Bateria",
                      }),
                    ],
                  }),
                  overview.battery === null
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-3 text-[10px] leading-relaxed text-muted",
                        children:
                          "Nenhuma bateria detectada, ou o fabricante não expôs a capacidade original.",
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                        className: "mt-3 space-y-2",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                            className:
                              "font-display text-3xl font-semibold text-text",
                            children:
                              overview.battery.healthPercent === null
                                ? "—"
                                : `${overview.battery.healthPercent}%`,
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "text-[9px] text-muted",
                            children: [
                              "Ciclos: ",
                              overview.battery.cycleCount ?? "não expostos",
                              " · estado:",
                              " ",
                              overview.battery.status,
                            ],
                          }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
                            className: "text-[9px] text-muted",
                            children: [
                              overview.battery.fullChargeCapacityMwh === null
                                ? "Capacidade atual não exposta"
                                : `${formatNumber(overview.battery.fullChargeCapacityMwh, 0)} mWh atuais`,
                              overview.battery.designCapacityMwh === null
                                ? ""
                                : ` de ${formatNumber(overview.battery.designCapacityMwh, 0)} mWh originais`,
                              ".",
                            ],
                          }),
                        ],
                      }),
                ],
              }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
                className: "p-4",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thermometer, {
                        className: "h-4 w-4 text-warning",
                      }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className: "text-xs font-semibold text-text",
                        children: "Temperaturas",
                      }),
                    ],
                  }),
                  overview.temperatures.length === 0
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
                        className:
                          "mt-3 text-[10px] leading-relaxed text-muted",
                        children:
                          "Nenhum sensor acessível sem drivers adicionais. O PostFormat não instala drivers de sensor nem usa leituras inventadas.",
                      })
                    : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                        className: "mt-3 space-y-1.5",
                        children: overview.temperatures.map((reading) =>
                          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                            "div",
                            {
                              className: "flex items-center gap-2 text-[10px]",
                              children: [
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "min-w-0 flex-1 truncate text-muted",
                                    children: reading.label,
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                                  "span",
                                  {
                                    className: "font-mono text-text",
                                    children: [reading.celsius, " °C"],
                                  },
                                ),
                                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                                  "span",
                                  {
                                    className:
                                      "font-mono text-[8px] text-muted",
                                    children: reading.source,
                                  },
                                ),
                              ],
                            },
                            `${reading.label}-${reading.source}`,
                          ),
                        ),
                      }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
// src/shared/crypto.ts
/**
 * CONTRATO CRIPTOGRÁFICO
 * -----------------------------------------------------------------------------
 * Estes schemas descrevem envelopes persistidos. A implementação usa apenas
 * `node:crypto` no main:
 * - AES-256-GCM para conteúdo;
 * - scrypt para derivação de chave por frase/pin;
 * - safeStorage para proteger a chave aleatória do perfil no Windows.
 *
 * A chave em claro, a frase e o PIN NUNCA entram em schemas de perfil, logs,
 * telemetria ou nuvem.
 */
var BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;
function isBase64(value) {
  return value.length % 4 === 0 && BASE64_PATTERN.test(value);
}
var Base64Schema = string()
  .min(4)
  .max(96e6)
  .refine(isBase64, "Base64 inválido");
/** IV de 12 bytes. */
var IvBase64Schema = string()
  .length(16)
  .regex(/^[A-Za-z0-9+/]{16}$/, "IV deve ter 12 bytes em Base64");
/** Tag GCM de 16 bytes. */
var AuthTagBase64Schema = string()
  .length(24)
  .regex(/^[A-Za-z0-9+/]{22}==$/, "Auth tag deve ter 16 bytes em Base64");
var SaltBase64Schema = string()
  .min(16)
  .max(128)
  .refine(isBase64, "Salt Base64 inválido");
var AesGcmPayloadSchema = object({
  algorithm: literal("aes-256-gcm"),
  iv: IvBase64Schema,
  authTag: AuthTagBase64Schema,
  ciphertext: Base64Schema,
  /** Dados autenticados adicionais (não secretos), ex.: postformat:profile:v1:id. */
  aad: string().max(512).optional(),
}).strict();
/**
 * scrypt com limites de memória. 128 * N * r bytes precisa caber em 256 MiB,
 * evitando que um envelope adulterado force consumo excessivo de memória.
 */
var ScryptKdfSchema = object({
  algorithm: literal("scrypt"),
  salt: SaltBase64Schema,
  costN: number$1()
    .int()
    .min(16384)
    .max(262144)
    .refine((value) => (value & (value - 1)) === 0, "N deve ser potência de 2"),
  blockSizeR: number$1().int().min(8).max(16),
  parallelizationP: number$1().int().min(1).max(4),
  keyLength: literal(32),
})
  .strict()
  .superRefine((value, context) => {
    if (128 * value.costN * value.blockSizeR > 268435456)
      context.addIssue({
        code: ZodIssueCode.custom,
        message: "Parâmetros scrypt excedem o limite de memória",
      });
  });
var KeyProtectionSchema = discriminatedUnion("mode", [
  object({
    mode: literal("os-key"),
    /** Referência à entrada de chave protegida por safeStorage. */
    keyId: StableIdSchema,
  }).strict(),
  object({
    mode: literal("passphrase"),
    kdf: ScryptKdfSchema,
    /** Chave de dados aleatória envolvida pela chave derivada. */
    wrappedKey: AesGcmPayloadSchema,
  }).strict(),
]);
object({
  format: literal("postformat-passphrase-envelope"),
  version: literal(1),
  kdf: ScryptKdfSchema,
  payload: AesGcmPayloadSchema,
  createdAt: IsoDateTimeSchema,
}).strict();
var Sha256HexSchema = string().regex(/^[a-f0-9]{64}$/);
object({
  format: literal("postformat-protected-blob"),
  version: literal(1),
  appVersion: SemverSchema,
  createdAt: IsoDateTimeSchema,
  keyProtection: KeyProtectionSchema,
  payload: AesGcmPayloadSchema,
}).strict();
// src/shared/health.ts
/**
 * SAÚDE E FERRAMENTAS DO SISTEMA
 * -----------------------------------------------------------------------------
 * Nenhum dado pessoal vai para logs/relatórios. Caminhos completos não são
 * expostos em relatórios; previews locais usam tokens de scan, e remoções só
 * aceitam IDs de uma varredura do próprio main.
 */
var HHmmSchema = string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
var SmartDiskStatusSchema = _enum([
  "healthy",
  "warning",
  "critical",
  "unknown",
]);
var SmartDiskHealthSchema = object({
  diskName: string().min(1).max(200),
  kind: _enum(["ssd", "nvme", "hdd", "unknown"]),
  healthPercent: number$1().min(0).max(100).nullable().prefault(null),
  poweredOnHours: number$1().int().nonnegative().nullable().prefault(null),
  reallocatedSectors: number$1().int().nonnegative().nullable().prefault(null),
  temperatureC: number$1().min(-20).max(150).nullable().prefault(null),
  status: SmartDiskStatusSchema,
  messageKey: I18nKeySchema.optional(),
}).strict();
var TemperatureSourceSchema = _enum(["lhm", "wmi", "acpi", "unknown"]);
var TemperatureReadingSchema = object({
  label: string().min(1).max(120),
  kind: _enum(["cpu", "gpu", "disk", "motherboard", "other"]),
  celsius: number$1().min(-20).max(150),
  source: TemperatureSourceSchema,
}).strict();
var BatteryHealthSchema = object({
  present: boolean(),
  designCapacityMwh: number$1().int().nonnegative().nullable().prefault(null),
  fullChargeCapacityMwh: number$1()
    .int()
    .nonnegative()
    .nullable()
    .prefault(null),
  cycleCount: number$1().int().nonnegative().nullable().prefault(null),
  healthPercent: number$1().min(0).max(100).nullable().prefault(null),
  status: _enum(["good", "fair", "poor", "unknown"]).prefault("unknown"),
}).strict();
var SystemUsageSchema = object({
  cpuPercent: number$1().min(0).max(100),
  ramUsedMb: number$1().nonnegative(),
  ramTotalMb: number$1().positive(),
  systemDiskFreeGb: number$1().nonnegative().nullable().prefault(null),
}).strict();
var HealthAlertSchema = object({
  id: StableIdSchema,
  severity: _enum(["info", "warning", "critical"]),
  code: string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9][a-z0-9._-]*$/),
  messageKey: I18nKeySchema,
  params: record(
    string(),
    union([string().max(200), number$1(), boolean()]),
  ).prefault({}),
  action: _enum([
    "none",
    "open-health",
    "open-smart",
    "open-cleanup",
    "open-battery",
  ]).prefault("none"),
}).strict();
object({
  recordedAt: IsoDateTimeSchema,
  bootTimeSeconds: number$1().nonnegative(),
  source: _enum(["event-log", "performance-counter", "estimated"]),
}).strict();
object({
  schemaVersion: literal(1).prefault(1),
  capturedAt: IsoDateTimeSchema,
  usage: SystemUsageSchema,
  disks: array(SmartDiskHealthSchema).max(16),
  temperatures: array(TemperatureReadingSchema).max(32).prefault([]),
  battery: BatteryHealthSchema.nullable().prefault(null),
  bootTimeSeconds: number$1().nonnegative().nullable().prefault(null),
  uptimeSeconds: number$1().nonnegative(),
  alerts: array(HealthAlertSchema).max(30).prefault([]),
}).strict();
object({
  timestamp: IsoDateTimeSchema,
  bugCheckCode: string()
    .regex(/^0x[0-9A-Fa-f]{1,16}$/)
    .nullable()
    .prefault(null),
  bugCheckName: string().max(80).nullable().prefault(null),
  likelyCauseKeys: array(I18nKeySchema).max(8).prefault([]),
  dumpFileName: string().max(260).nullable().prefault(null),
  source: _enum(["event-log", "minidump"]).prefault("event-log"),
}).strict();
var ProcessImpactSchema = _enum(["low", "medium", "high", "unknown"]);
object({
  pid: number$1().int().positive(),
  name: ProcessNameSchema,
  displayName: string().max(160).nullable().prefault(null),
  publisher: string().max(160).nullable().prefault(null),
  descriptionKey: I18nKeySchema.nullable().prefault(null),
  ramMb: number$1().nonnegative(),
  cpuPercent: number$1().min(0).max(100).nullable().prefault(null),
  impact: ProcessImpactSchema.prefault("unknown"),
  protected: boolean(),
  knowledgeId: StableIdSchema.nullable().prefault(null),
}).strict();
object({
  id: StableIdSchema,
  executableName: ProcessNameSchema,
  displayName: string().min(1).max(160),
  description: LocalizedTextSchema,
  category: _enum([
    "system",
    "security",
    "gaming",
    "launcher",
    "utility",
    "unknown",
  ]),
  recommendation: _enum(["keep", "optional", "close-when-gaming", "system"]),
  developer: string().max(160).optional(),
}).strict();
object({ pid: number$1().int().positive() }).strict();
object({
  id: string().regex(/^[a-f0-9]{64}$/),
  displayName: string().min(1).max(240),
  publisher: string().max(200).nullable().prefault(null),
  version: string().max(80).nullable().prefault(null),
  installDate: string().max(40).nullable().prefault(null),
  estimatedSizeMb: number$1().nonnegative().nullable().prefault(null),
  protected: boolean().prefault(false),
}).strict();
var LeftoverItemSchema = object({
  id: UuidSchema,
  kind: _enum(["folder", "registry-key"]),
  displayPath: string().min(1).max(500),
  estimatedBytes: number$1().nonnegative().nullable().prefault(null),
  requiresElevation: boolean(),
  selectedByDefault: literal(false).prefault(false),
}).strict();
object({
  schemaVersion: literal(1).prefault(1),
  scanId: UuidSchema,
  appId: string().regex(/^[a-f0-9]{64}$/),
  appName: string().max(240),
  folders: array(LeftoverItemSchema).max(200),
  registryKeys: array(LeftoverItemSchema).max(200),
  createdAt: IsoDateTimeSchema,
  warnings: array(I18nKeySchema).max(20).prefault([]),
}).strict();
object({
  scanId: UuidSchema,
  itemIds: array(UuidSchema).min(1).max(200),
  /** Backup é obrigatório antes de remover restos. */
  createBackup: literal(true).prefault(true),
  confirmed: literal(true),
}).strict();
object({
  appId: string().regex(/^[a-f0-9]{64}$/),
  confirmed: literal(true),
}).strict();
var CleanupCategoryIdSchema = _enum([
  "user-temp",
  "windows-temp",
  "windows-update-cache",
  "thumbnail-cache",
  "delivery-optimization",
  "error-dumps",
  "recycle-bin",
  "windows-old",
  "browser-chrome-cache",
  "browser-edge-cache",
  "browser-firefox-cache",
  "browser-brave-cache",
  "browser-opera-cache",
]);
var CleanupCategorySchema = object({
  id: CleanupCategoryIdSchema,
  labelKey: I18nKeySchema,
  descriptionKey: I18nKeySchema,
  estimatedBytes: number$1().nonnegative(),
  fileCount: number$1().int().nonnegative(),
  recommended: boolean(),
  selectable: boolean().prefault(true),
}).strict();
object({
  schemaVersion: literal(1).prefault(1),
  previewId: UuidSchema,
  categories: array(CleanupCategorySchema).max(32),
  totalBytes: number$1().nonnegative(),
  totalFiles: number$1().int().nonnegative(),
  createdAt: IsoDateTimeSchema,
  warnings: array(I18nKeySchema).max(20).prefault([]),
}).strict();
object({
  previewId: UuidSchema,
  categoryIds: array(CleanupCategoryIdSchema)
    .min(1)
    .max(CleanupCategoryIdSchema.options.length)
    .refine((ids) => new Set(ids).size === ids.length, "Categoria duplicada"),
  confirmed: literal(true),
}).strict();
var StorageNodeIdSchema = string()
  .min(2)
  .max(100)
  .regex(/^[a-zA-Z0-9:_-]+$/);
var StorageTreeNodeSchema = lazy(() =>
  object({
    id: StorageNodeIdSchema,
    displayName: string().min(1).max(260),
    kind: _enum(["folder", "file"]),
    sizeBytes: number$1().nonnegative(),
    children: array(StorageTreeNodeSchema).max(5e3).optional(),
  }).strict(),
);
object({
  scanId: UuidSchema,
  rootLabel: string().max(20),
  totalBytes: number$1().nonnegative(),
  freeBytes: number$1().nonnegative(),
  tree: StorageTreeNodeSchema,
  generatedAt: IsoDateTimeSchema,
  inaccessibleCount: number$1().int().nonnegative().prefault(0),
}).strict();
var DuplicateFileSchema = object({
  id: UuidSchema,
  displayPath: string().max(4096),
  modifiedAt: IsoDateTimeSchema,
  keepByDefault: boolean(),
}).strict();
var DuplicateGroupSchema = object({
  hash: Sha256HexSchema,
  sizeBytes: number$1().nonnegative(),
  files: array(DuplicateFileSchema).min(2).max(100),
}).strict();
object({
  schemaVersion: literal(1).prefault(1),
  scanId: UuidSchema,
  groups: array(DuplicateGroupSchema).max(2e3),
  totalWastedBytes: number$1().nonnegative(),
  filesScanned: number$1().int().nonnegative(),
  startedAt: IsoDateTimeSchema,
  finishedAt: IsoDateTimeSchema,
  algorithm: literal("sha-256").prefault("sha-256"),
}).strict();
object({
  scanId: UuidSchema,
  fileIds: array(UuidSchema).min(1).max(2e3),
  confirmed: literal(true),
}).strict();
var StartupEntrySourceSchema = _enum([
  "registry-run",
  "startup-folder",
  "scheduled-task",
  "delayed-service",
]);
var StartupImpactSchema = _enum(["low", "medium", "high", "unknown"]);
object({
  /** Token opaco; nunca um caminho/valor de registro bruto. */
  id: UuidSchema,
  name: string().min(1).max(200),
  publisher: string().max(160).nullable().prefault(null),
  source: StartupEntrySourceSchema,
  scope: _enum(["user", "machine"]),
  enabled: boolean(),
  impact: StartupImpactSchema,
  requiresElevation: boolean(),
}).strict();
object({
  id: UuidSchema,
  enabled: boolean(),
}).strict();
var WindowsServiceStartTypeSchema = _enum([
  "auto",
  "delayed-auto",
  "demand",
  "disabled",
]);
object({
  serviceName: string().min(1).max(256),
  displayName: string().min(1).max(200),
  status: _enum(["running", "stopped", "unknown"]),
  startType: WindowsServiceStartTypeSchema,
  recommendation: _enum(["safe-disable", "keep", "do-not-touch"]),
  whitelisted: boolean(),
}).strict();
object({
  serviceName: string().min(1).max(256),
  startType: WindowsServiceStartTypeSchema,
}).strict();
var MaintenanceTaskIdSchema = _enum([
  "light-cleanup",
  "drift-check",
  "program-updates",
  "health-report",
]);
object({
  schemaVersion: literal(1).prefault(1),
  enabled: boolean().prefault(false),
  frequency: _enum(["daily", "weekly"]).prefault("weekly"),
  /** 0 = domingo ... 6 = sábado; obrigatório quando weekly. */
  dayOfWeek: number$1().int().min(0).max(6).nullable().prefault(null),
  time: HHmmSchema.prefault("12:00"),
  tasks: array(MaintenanceTaskIdSchema)
    .min(1)
    .max(4)
    .refine((ids) => new Set(ids).size === ids.length, "Tarefa duplicada")
    .prefault(["light-cleanup", "drift-check"]),
  notifyOnFinish: boolean().prefault(true),
  /** O agendador só executa ações seguras previamente aprovadas. */
  onlyApprovedSafeActions: literal(true).prefault(true),
  updatedAt: IsoDateTimeSchema,
})
  .strict()
  .superRefine((schedule, context) => {
    if (schedule.frequency === "weekly" && schedule.dayOfWeek === null)
      context.addIssue({
        code: ZodIssueCode.custom,
        message: "Dia da semana é obrigatório para frequência semanal",
      });
  });
object({
  runId: UuidSchema,
  startedAt: IsoDateTimeSchema,
  finishedAt: IsoDateTimeSchema,
  tasks: array(
    object({
      taskId: MaintenanceTaskIdSchema,
      status: JobStatusSchema,
      messageKey: I18nKeySchema,
      error: AppErrorSchema.optional(),
    }).strict(),
  ),
  notificationShown: boolean(),
}).strict();
object({
  jobId: JobIdSchema,
  kind: _enum(["sfc", "dism"]),
  status: JobStatusSchema,
  percent: number$1().min(0).max(100),
  messageKey: I18nKeySchema,
  startedAt: IsoDateTimeSchema,
  finishedAt: IsoDateTimeSchema.optional(),
  exitCode: number$1().int().nullable().prefault(null),
  requiresElevation: literal(true).prefault(true),
}).strict();
var HealthReportFormatSchema = _enum(["html", "pdf"]);
object({
  format: HealthReportFormatSchema.prefault("html"),
  includeBluescreens: boolean().prefault(true),
  includeStartup: boolean().prefault(true),
  includeProcessSummary: boolean().prefault(false),
}).strict();
object({
  filePath: WindowsAbsolutePathSchema,
  format: HealthReportFormatSchema,
  generatedAt: IsoDateTimeSchema,
  sizeBytes: number$1().nonnegative(),
  /** Relatórios são gerados sem nome de usuário, IP, e-mail ou caminhos pessoais. */
  redacted: literal(true).prefault(true),
}).strict();
