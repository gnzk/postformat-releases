// src/renderer/src/components/mascot/MascotProvider.tsx
function errorText(cause) {
  return phase11ErrorText(friendlyBridgeError(cause));
}
function achievementBubbleText(result) {
  const names = result.newlyUnlocked
    .map((achievement) => achievement.definition.name["pt-BR"])
    .slice(0, 3);
  if (names.length === 1) return `Conquista: ${names[0]}. Olha no painel!`;
  return `${names.length} conquistas novas: ${names.join(", ")}.`;
}
function MascotProvider({ children, active = true }) {
  const [state, setState] = (0, import_react.useState)(null);
  const [accessories, setAccessories] = (0, import_react.useState)([]);
  const [achievements, setAchievements] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [error, setError] = (0, import_react.useState)(null);
  const [bubble, setBubble] = (0, import_react.useState)(null);
  const [panelOpen, setPanelOpen] = (0, import_react.useState)(false);
  const [panelTab, setPanelTab] = (0, import_react.useState)("mascot");
  const bubbleTimer = (0, import_react.useRef)(null);
  const bubbleRef = (0, import_react.useRef)(null);
  const mounted = (0, import_react.useRef)(true);
  const bootstrapped = (0, import_react.useRef)(false);
  const onboardingCompleted = useUiStore((store) => store.onboardingCompleted);
  const { preset, reducedMotion } = useTheme();
  const seasonal = seasonalContentFor(preset.id);
  const { navigate } = useHashRoute();
  const setMascotBubbleState = (0, import_react.useCallback)((next) => {
    bubbleRef.current = next;
    setBubble(next);
  }, []);
  const dismissBubble = (0, import_react.useCallback)(() => {
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    bubbleTimer.current = null;
    setMascotBubbleState(null);
  }, [setMascotBubbleState]);
  const showBubble = (0, import_react.useCallback)(
    (next, durationMs = 5e3) => {
      if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
      setMascotBubbleState(next);
      bubbleTimer.current = setTimeout(() => {
        bubbleRef.current = null;
        setBubble(null);
      }, durationMs);
    },
    [setMascotBubbleState],
  );
  const refresh = (0, import_react.useCallback)(async () => {
    setLoading(true);
    setError(null);
    const bridge = getBridge();
    const [stateResult, accessoriesResult, achievementsResult] =
      await Promise.allSettled([
        bridge.mascot.getState(),
        bridge.mascot.getAccessories(),
        bridge.achievements.list(),
      ]);
    if (!mounted.current) return;
    if (stateResult.status === "fulfilled")
      try {
        setState(unwrap(stateResult.value));
      } catch (cause) {
        setError(errorText(cause));
      }
    else setError(errorText(stateResult.reason));
    if (accessoriesResult.status === "fulfilled")
      try {
        setAccessories(unwrap(accessoriesResult.value));
      } catch {
        setAccessories([]);
      }
    if (achievementsResult.status === "fulfilled")
      try {
        setAchievements(unwrap(achievementsResult.value));
      } catch {
        setAchievements([]);
      }
    setLoading(false);
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    refresh();
    return () => {
      mounted.current = false;
      if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    };
  }, [refresh]);
  const react = (0, import_react.useCallback)(
    async (event) => {
      if (!active) return;
      try {
        const reaction = unwrap(await getBridge().mascot.react(event));
        const tone = state?.customization.tone ?? "fun";
        showBubble(
          {
            text: mascotReactionText(reaction.messageKey, tone),
            mascotState: reaction.state,
          },
          reaction.durationMs,
        );
      } catch (cause) {
        setError(errorText(cause));
      }
    },
    [active, showBubble, state?.customization.tone],
  );
  const recordAchievement = (0, import_react.useCallback)(
    async (event) => {
      try {
        const result = unwrap(
          await getBridge().achievements.recordEvent(event),
        );
        if (result.newlyUnlocked.length === 0) return result;
        const bridge = getBridge();
        const [nextAchievements, nextMascotState] = await Promise.all([
          bridge.achievements.list(),
          bridge.mascot.getState(),
        ]);
        if (mounted.current) {
          try {
            setAchievements(unwrap(nextAchievements));
          } catch {}
          try {
            setState(unwrap(nextMascotState));
          } catch {}
          if (active)
            showBubble(
              {
                text: achievementBubbleText(result),
                mascotState: "celebrating",
              },
              8e3,
            );
        }
        return result;
      } catch (cause) {
        if (mounted.current) setError(errorText(cause));
        return null;
      }
    },
    [active, showBubble],
  );
  (0, import_react.useEffect)(() => {
    if (
      !active ||
      !onboardingCompleted ||
      loading ||
      !state ||
      bootstrapped.current
    )
      return;
    bootstrapped.current = true;
    (async () => {
      await recordAchievement("onboarding-completed");
      const result = await recordAchievement("app-open");
      if (!result || result.newlyUnlocked.length === 0) await react("app-open");
    })();
  }, [active, loading, onboardingCompleted, react, recordAchievement, state]);
  const markTipSeen = (0, import_react.useCallback)(async (tipId) => {
    try {
      unwrap(await getBridge().mascot.markTipSeen(tipId));
      setState((current) =>
        current
          ? {
              ...current,
              seenTipIds: current.seenTipIds.includes(tipId)
                ? current.seenTipIds
                : [...current.seenTipIds, tipId],
            }
          : current,
      );
    } catch {}
  }, []);
  (0, import_react.useEffect)(() => {
    if (
      !active ||
      !onboardingCompleted ||
      loading ||
      !state ||
      !state.customization.tipsEnabled
    )
      return;
    let isActive = true;
    const tick = async () => {
      if (!isActive || panelOpen || bubbleRef.current) return;
      try {
        const tip = unwrap(await getBridge().mascot.getTip());
        if (!isActive || !tip || bubbleRef.current) return;
        showBubble(
          {
            text: mascotTipText(tip.messageKey),
            mascotState: tip.state,
            action: tip.action,
          },
          12e3,
        );
        markTipSeen(tip.id);
      } catch {}
    };
    const initial = setTimeout(() => void tick(), 22e3);
    const timer = setInterval(() => void tick(), 15e4);
    return () => {
      isActive = false;
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [
    active,
    loading,
    markTipSeen,
    onboardingCompleted,
    panelOpen,
    showBubble,
    state,
  ]);
  const updateCustomization = (0, import_react.useCallback)(
    async (customization) => {
      setError(null);
      try {
        const next = unwrap(
          await getBridge().mascot.updateCustomization(customization),
        );
        if (mounted.current) setState(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText(cause));
        return false;
      }
    },
    [],
  );
  const toggleVisibility = (0, import_react.useCallback)(async () => {
    if (!state) return;
    const customization = state.customization;
    const next = customization.visible
      ? customization.minimized
        ? {
            ...customization,
            minimized: false,
          }
        : {
            ...customization,
            visible: false,
          }
      : {
          ...customization,
          visible: true,
          minimized: false,
        };
    await updateCustomization(next);
  }, [state, updateCustomization]);
  const markAchievementSeen = (0, import_react.useCallback)(
    async (achievementId) => {
      try {
        unwrap(await getBridge().achievements.markSeen(achievementId));
        setAchievements((current) =>
          current.map((entry) =>
            entry.definition.id === achievementId && entry.progress
              ? {
                  ...entry,
                  progress: {
                    ...entry.progress,
                    seen: true,
                  },
                }
              : entry,
          ),
        );
      } catch (cause) {
        setError(errorText(cause));
      }
    },
    [],
  );
  const openPanel = (0, import_react.useCallback)(
    (tab = "mascot") => {
      setPanelTab(tab);
      setPanelOpen(true);
      dismissBubble();
    },
    [dismissBubble],
  );
  (0, import_react.useEffect)(() => {
    const onKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "m"
      ) {
        event.preventDefault();
        toggleVisibility();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleVisibility]);
  const handleBubbleAction = (0, import_react.useCallback)(() => {
    const action = bubble?.action;
    if (!action) return;
    const route = mascotTipRoute(action);
    dismissBubble();
    if (route) navigate(route);
  }, [bubble?.action, dismissBubble, navigate]);
  const value = (0, import_react.useMemo)(
    () => ({
      state,
      accessories,
      achievements,
      loading,
      error,
      bubble,
      panelOpen,
      panelTab,
      openPanel,
      closePanel: () => setPanelOpen(false),
      dismissBubble,
      react,
      recordAchievement,
      updateCustomization,
      markAchievementSeen,
      refresh,
      toggleVisibility,
      clearError: () => setError(null),
    }),
    [
      accessories,
      achievements,
      bubble,
      dismissBubble,
      error,
      loading,
      markAchievementSeen,
      openPanel,
      panelOpen,
      panelTab,
      react,
      recordAchievement,
      refresh,
      state,
      toggleVisibility,
      updateCustomization,
    ],
  );
  const customization = state?.customization;
  const showFloating = Boolean(
    active && onboardingCompleted && state?.customization.visible,
  );
  const position = customization?.position ?? "bottom-right";
  const isTop = position === "top-left" || position === "top-right";
  const isRight = position === "bottom-right" || position === "top-right";
  const bubbleNode =
    bubble && customization
      ? {
          name: customization.name,
          text: bubble.text,
          mascotState: bubble.mascotState,
          actionLabel: bubble.action
            ? MASCOT_TIP_ACTION_LABELS[bubble.action]
            : void 0,
          onAction:
            bubble.action && bubble.action !== "none"
              ? handleBubbleAction
              : void 0,
        }
      : null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MascotContext.Provider, {
    value,
    children: [
      children,
      showFloating && customization
        ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
            className: cn(
              "pointer-events-none fixed z-40 flex flex-col gap-2",
              position === "bottom-right" && "bottom-4 right-4 items-end",
              position === "bottom-left" && "bottom-4 left-4 items-start",
              position === "top-right" && "right-4 top-20 items-end",
              position === "top-left" && "left-4 top-20 items-start",
            ),
            "data-testid": "mascot-companion",
            children: [
              !isTop && bubbleNode
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "pointer-events-auto",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      MascotBubble,
                      {
                        name: bubbleNode.name,
                        text: bubbleNode.text,
                        side: isRight ? "right" : "left",
                        ...(bubbleNode.actionLabel
                          ? { actionLabel: bubbleNode.actionLabel }
                          : {}),
                        ...(bubbleNode.onAction
                          ? { onAction: bubbleNode.onAction }
                          : {}),
                        onClose: dismissBubble,
                      },
                    ),
                  })
                : null,
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
                type: "button",
                "aria-label": `${customization.name}: abrir painel do mascote`,
                onClick: () => openPanel("mascot"),
                className: cn(
                  "pointer-events-auto relative grid place-items-center rounded-full border border-primary/25 bg-surface/75 p-1.5 shadow-token backdrop-blur-xl transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  customization.minimized ? "h-12 w-12" : "h-20 w-20",
                ),
                "data-testid": "mascot-open-panel",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
                    className: "relative",
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Faisca, {
                        state: bubbleNode?.mascotState ?? "neutral",
                        color: customization.color,
                        accessories: customization.equippedAccessories,
                        size: customization.minimized ? 36 : 70,
                        animated: !reducedMotion && !customization.minimized,
                        label: customization.name,
                      }),
                      seasonal &&
                      (seasonal.id === "halloween" ||
                        !customization.equippedAccessories.some(
                          (accessory) =>
                            accessory === "hat" ||
                            accessory === "crown" ||
                            accessory === "halo",
                        ))
                        ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                            SeasonalAccessory,
                            {
                              season: seasonal.id,
                              size: customization.minimized
                                ? 18
                                : seasonal.id === "christmas"
                                  ? 30
                                  : 24,
                              className:
                                seasonal.id === "christmas"
                                  ? "-right-3 -top-4"
                                  : "-right-2 -bottom-1",
                            },
                          )
                        : null,
                    ],
                  }),
                  achievements.some(
                    (entry) => entry.progress && !entry.progress.seen,
                  )
                    ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
                        className:
                          "absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-warning shadow",
                        "aria-label": "Conquistas não vistas",
                      })
                    : null,
                ],
              }),
              isTop && bubbleNode
                ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
                    className: "pointer-events-auto",
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      MascotBubble,
                      {
                        name: bubbleNode.name,
                        text: bubbleNode.text,
                        side: isRight ? "right" : "left",
                        ...(bubbleNode.actionLabel
                          ? { actionLabel: bubbleNode.actionLabel }
                          : {}),
                        ...(bubbleNode.onAction
                          ? { onAction: bubbleNode.onAction }
                          : {}),
                        onClose: dismissBubble,
                      },
                    ),
                  })
                : null,
            ],
          })
        : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MascotPanel, {}),
    ],
  });
}
