// src/renderer/src/stores/uiStore.ts
function defaultDashboard() {
  return DashboardSettingsSchema.parse({
    presetId: "gamer",
    editable: false,
    layout: buildPresetLayout("gamer"),
  });
}
function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
var initialPreferences = {
  presetId: DEFAULT_THEME_PRESET_ID,
  lastDarkPresetId: "neon-purple",
  lastLightPresetId: "clean-white",
  sidebarCompact: false,
  onboardingCompleted: false,
  motionPreference: "system",
  animatedBackground: true,
  cornerRadius: 16,
  neonIntensity: 0.55,
  quickNote: "",
};
var initialDashboard = defaultDashboard();
function updateLayout$1(dashboard, layout) {
  return {
    ...dashboard,
    presetId: "custom",
    layout,
  };
}
var useUiStore = create()(
  persist(
    (set, get) => ({
      ...initialPreferences,
      dashboard: initialDashboard,
      setPreset: (id) => {
        set({
          presetId: id,
          ...(getPreset(id).mode === "dark"
            ? { lastDarkPresetId: id }
            : { lastLightPresetId: id }),
        });
      },
      setMode: (mode) =>
        set({
          presetId:
            mode === "dark" ? get().lastDarkPresetId : get().lastLightPresetId,
        }),
      toggleMode: () => {
        set({
          presetId:
            getPreset(get().presetId).mode === "dark"
              ? get().lastLightPresetId
              : get().lastDarkPresetId,
        });
      },
      setSidebarCompact: (compact) => set({ sidebarCompact: compact }),
      completeOnboarding: () => set({ onboardingCompleted: true }),
      resetOnboarding: () => set({ onboardingCompleted: false }),
      setMotionPreference: (value) => set({ motionPreference: value }),
      setAnimatedBackground: (value) => set({ animatedBackground: value }),
      setCornerRadius: (value) =>
        set({ cornerRadius: clampNumber(Math.round(value), 0, 32) }),
      setNeonIntensity: (value) =>
        set({ neonIntensity: clampNumber(value, 0, 1) }),
      setQuickNote: (value) => set({ quickNote: value.slice(0, 2e3) }),
      setDashboardEditable: (editable) =>
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            editable,
          },
        })),
      setDashboardPreset: (presetId) => {
        if (presetId === "custom") {
          set((state) => ({
            dashboard: {
              ...state.dashboard,
              presetId: "custom",
            },
          }));
          return;
        }
        set((state) => ({
          dashboard: {
            ...state.dashboard,
            presetId,
            layout: buildPresetLayout(presetId),
          },
        }));
      },
      addDashboardWidget: (type) =>
        set((state) => {
          const result = addWidget(state.dashboard.layout, type);
          if (!result.added) return {};
          return { dashboard: updateLayout$1(state.dashboard, result.layout) };
        }),
      removeDashboardWidget: (instanceId) =>
        set((state) => ({
          dashboard: updateLayout$1(
            state.dashboard,
            removeWidget(state.dashboard.layout, instanceId),
          ),
        })),
      moveDashboardWidget: (instanceId, x, y) =>
        set((state) => ({
          dashboard: updateLayout$1(
            state.dashboard,
            moveWidget(state.dashboard.layout, instanceId, x, y),
          ),
        })),
      resizeDashboardWidget: (instanceId, width, height) =>
        set((state) => ({
          dashboard: updateLayout$1(
            state.dashboard,
            resizeWidget(state.dashboard.layout, instanceId, width, height),
          ),
        })),
      setDashboardWidgetVisibility: (instanceId, visible) =>
        set((state) => ({
          dashboard: updateLayout$1(
            state.dashboard,
            setWidgetVisibility(state.dashboard.layout, instanceId, visible),
          ),
        })),
      resetDashboard: () => set({ dashboard: defaultDashboard() }),
      resetPreferences: () =>
        set({
          ...initialPreferences,
          dashboard: defaultDashboard(),
        }),
    }),
    {
      name: "postformat.ui.v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        presetId: state.presetId,
        lastDarkPresetId: state.lastDarkPresetId,
        lastLightPresetId: state.lastLightPresetId,
        sidebarCompact: state.sidebarCompact,
        onboardingCompleted: state.onboardingCompleted,
        motionPreference: state.motionPreference,
        animatedBackground: state.animatedBackground,
        cornerRadius: state.cornerRadius,
        neonIntensity: state.neonIntensity,
        quickNote: state.quickNote,
        dashboard: state.dashboard,
      }),
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== "object") return current;
        const candidate = persisted;
        const dashboard = DashboardSettingsSchema.safeParse(
          candidate.dashboard,
        );
        const cornerRadius =
          typeof candidate.cornerRadius === "number" &&
          Number.isFinite(candidate.cornerRadius)
            ? clampNumber(Math.round(candidate.cornerRadius), 0, 32)
            : current.cornerRadius;
        const neonIntensity =
          typeof candidate.neonIntensity === "number" &&
          Number.isFinite(candidate.neonIntensity)
            ? clampNumber(candidate.neonIntensity, 0, 1)
            : current.neonIntensity;
        return {
          ...current,
          presetId: getPreset(candidate.presetId ?? current.presetId).id,
          lastDarkPresetId: getPreset(
            candidate.lastDarkPresetId ?? current.lastDarkPresetId,
          ).id,
          lastLightPresetId: getPreset(
            candidate.lastLightPresetId ?? current.lastLightPresetId,
          ).id,
          sidebarCompact:
            typeof candidate.sidebarCompact === "boolean"
              ? candidate.sidebarCompact
              : current.sidebarCompact,
          onboardingCompleted:
            typeof candidate.onboardingCompleted === "boolean"
              ? candidate.onboardingCompleted
              : current.onboardingCompleted,
          animatedBackground:
            typeof candidate.animatedBackground === "boolean"
              ? candidate.animatedBackground
              : current.animatedBackground,
          motionPreference:
            candidate.motionPreference === "reduced" ||
            candidate.motionPreference === "full" ||
            candidate.motionPreference === "system"
              ? candidate.motionPreference
              : current.motionPreference,
          cornerRadius,
          neonIntensity,
          quickNote:
            typeof candidate.quickNote === "string"
              ? candidate.quickNote.slice(0, 2e3)
              : current.quickNote,
          dashboard: dashboard.success
            ? {
                ...dashboard.data,
                layout: resolveCollisions(dashboard.data.layout),
              }
            : current.dashboard,
        };
      },
    },
  ),
);
