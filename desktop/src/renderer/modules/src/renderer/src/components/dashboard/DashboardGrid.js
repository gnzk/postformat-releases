// src/renderer/src/components/dashboard/DashboardGrid.tsx
var ROW_HEIGHT = 64;
var GAP = 14;
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function DashboardGrid({
  layout,
  editable,
  context,
  onMove,
  onRemove,
  onCustomize,
}) {
  const gridRef = (0, import_react.useRef)(null);
  const [drag, setDrag] = (0, import_react.useState)(null);
  const visible = layout.filter((widget) => widget.visible);
  const dragStart = (event, widget) => {
    if (!editable) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      instanceId: widget.instanceId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX: widget.x,
      originY: widget.y,
      width: widget.width,
      height: widget.height,
      x: widget.x,
      y: widget.y,
    });
  };
  const dragMove = (event) => {
    if (!drag) return;
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;
    const columnStride = (rect.width - GAP * 11) / 12 + GAP;
    const rowStride = 78;
    const deltaX = Math.round(
      (event.clientX - drag.startClientX) / columnStride,
    );
    const deltaY = Math.round((event.clientY - drag.startClientY) / rowStride);
    const x = clamp(drag.originX + deltaX, 0, 12 - drag.width);
    const y = Math.max(0, drag.originY + deltaY);
    if (x !== drag.x || y !== drag.y)
      setDrag({
        ...drag,
        x,
        y,
      });
  };
  const dragEnd = (event) => {
    if (!drag) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (drag.x !== drag.originX || drag.y !== drag.originY)
      onMove(drag.instanceId, drag.x, drag.y);
    setDrag(null);
  };
  const nudge = (event, widget) => {
    if (!editable) return;
    const direction = {
      ArrowLeft: {
        dx: -1,
        dy: 0,
      },
      ArrowRight: {
        dx: 1,
        dy: 0,
      },
      ArrowUp: {
        dx: 0,
        dy: -1,
      },
      ArrowDown: {
        dx: 0,
        dy: 1,
      },
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    const x = clamp(widget.x + direction.dx, 0, 12 - widget.width);
    const y = Math.max(0, widget.y + direction.dy);
    if (x !== widget.x || y !== widget.y) onMove(widget.instanceId, x, y);
  };
  if (visible.length === 0)
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
      className:
        "flex min-h-[220px] flex-col items-center justify-center gap-3 p-8 text-center",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
          className:
            "grid h-11 w-11 place-items-center rounded-token border border-border/70 bg-elevated/60 text-primary",
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
            className: "h-5 w-5",
            "aria-hidden": "true",
          }),
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "text-sm font-semibold text-text",
          children: "Seu dashboard está vazio",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
          className: "max-w-md text-xs text-muted",
          children:
            "Escolha widgets na tela Personalizar. Nada é aplicado ao Windows: são apenas cartões de leitura.",
        }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
          size: "sm",
          variant: "secondary",
          onClick: onCustomize,
          children: "Abrir Personalizar",
        }),
      ],
    });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
    ref: gridRef,
    className: cn(
      "pf-dashboard-grid",
      editable ? "pf-dashboard-grid-editing" : null,
    ),
    "data-testid": "dashboard-grid",
    "data-editable": editable,
    style: {
      gridTemplateColumns: `repeat(12, minmax(0, 1fr))`,
      gridAutoRows: `${ROW_HEIGHT}px`,
      gap: `${GAP}px`,
    },
    children: visible.map((widget) => {
      const activeDrag = drag?.instanceId === widget.instanceId ? drag : null;
      const x = activeDrag?.x ?? widget.x;
      const y = activeDrag?.y ?? widget.y;
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        Card,
        {
          "data-testid": `widget-${widget.instanceId}`,
          "data-widget-type": widget.type,
          className: cn(
            "group relative flex h-full min-h-0 flex-col overflow-hidden transition-shadow",
            activeDrag ? "z-20 shadow-token-glow ring-2 ring-primary/50" : null,
            editable ? "ring-1 ring-transparent hover:ring-primary/25" : null,
          ),
          style: {
            gridColumn: `${x + 1} / span ${widget.width}`,
            gridRow: `${y + 1} / span ${widget.height}`,
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
              className:
                "flex shrink-0 items-center gap-2 border-b border-border/60 px-4 py-2.5",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className: "text-primary",
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    WidgetIcon,
                    { type: widget.type },
                  ),
                }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                  className:
                    "min-w-0 flex-1 truncate text-[11px] font-semibold text-text",
                  children: WIDGET_LABELS[widget.type],
                }),
                editable
                  ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      import_jsx_runtime.Fragment,
                      {
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "button",
                            {
                              type: "button",
                              "aria-label": `Arrastar widget ${WIDGET_LABELS[widget.type]}`,
                              title: "Arrastar (ou use as setas do teclado)",
                              "data-testid": `widget-drag-${widget.instanceId}`,
                              onPointerDown: (event) =>
                                dragStart(event, widget),
                              onPointerMove: dragMove,
                              onPointerUp: dragEnd,
                              onPointerCancel: dragEnd,
                              onKeyDown: (event) => nudge(event, widget),
                              className:
                                "grid h-6 w-6 cursor-grab touch-none place-items-center rounded-token-sm text-muted transition-colors hover:bg-elevated hover:text-text active:cursor-grabbing",
                              children: /* @__PURE__ */ (0,
                              import_jsx_runtime.jsx)(GripVertical, {
                                className: "h-3.5 w-3.5",
                                "aria-hidden": "true",
                              }),
                            },
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            "button",
                            {
                              type: "button",
                              "aria-label": `Remover widget ${WIDGET_LABELS[widget.type]}`,
                              "data-testid": `widget-remove-${widget.instanceId}`,
                              onClick: () => onRemove(widget.instanceId),
                              className:
                                "grid h-6 w-6 place-items-center rounded-token-sm text-muted transition-colors hover:bg-danger/15 hover:text-danger",
                              children: /* @__PURE__ */ (0,
                              import_jsx_runtime.jsx)(X, {
                                className: "h-3.5 w-3.5",
                                "aria-hidden": "true",
                              }),
                            },
                          ),
                        ],
                      },
                    )
                  : null,
              ],
            }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
              className: "min-h-0 flex-1 overflow-auto px-4 py-3",
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                DashboardWidgetContent,
                {
                  type: widget.type,
                  context,
                },
              ),
            }),
          ],
        },
        widget.instanceId,
      );
    }),
  });
}
