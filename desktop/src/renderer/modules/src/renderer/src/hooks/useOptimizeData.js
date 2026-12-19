// src/renderer/src/hooks/useOptimizeData.ts
function useOptimizeData() {
  const [views, setViews] = (0, import_react.useState)([]);
  const [history, setHistory] = (0, import_react.useState)([]);
  const [drift, setDrift] = (0, import_react.useState)([]);
  const [score, setScore] = (0, import_react.useState)(null);
  const [profiles, setProfiles] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [refreshing, setRefreshing] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [loadedAt, setLoadedAt] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const inFlight = (0, import_react.useRef)(false);
  const load = (0, import_react.useCallback)(async (mode) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (mode === "initial") setLoading(true);
    else setRefreshing(true);
    setError(null);
    const bridge = getBridge();
    const update = (task, apply, required = false) =>
      (async () => {
        try {
          const value = unwrap(await task);
          if (mounted.current) apply(value);
        } catch (cause) {
          if (required && mounted.current) setError(friendlyBridgeError(cause));
          throw cause;
        }
      })();
    const tasks = [
      (async () => {
        try {
          const value = unwrap(await bridge.tweaks.list());
          if (mounted.current) setViews(value);
        } catch (cause) {
          if (mounted.current) setError(friendlyBridgeError(cause));
          throw cause;
        } finally {
          if (mounted.current) {
            setLoading(false);
            setRefreshing(false);
          }
        }
      })(),
      update(bridge.tweaks.getHistory(50), setHistory),
      update(bridge.tweaks.detectDrift(), setDrift),
      update(bridge.recommendation.getScore(), setScore),
      update(bridge.recommendation.getProfiles(), setProfiles),
    ];
    try {
      const results = await Promise.allSettled(tasks);
      if (!mounted.current) return;
      const firstRejected = results.find(
        (result) => result.status === "rejected",
      );
      if (firstRejected) {
        const message = friendlyBridgeError(firstRejected.reason);
        setError((current) => current ?? message);
      }
      setLoadedAt(/* @__PURE__ */ new Date().toISOString());
    } finally {
      inFlight.current = false;
      if (mounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    load("initial");
    return () => {
      mounted.current = false;
    };
  }, [load]);
  const reload = (0, import_react.useCallback)(() => load("refresh"), [load]);
  const recheck = (0, import_react.useCallback)(() => load("refresh"), [load]);
  return {
    data: {
      views,
      history,
      drift,
      score,
      profiles,
      loading,
      refreshing,
      error,
      loadedAt,
    },
    reload,
    recheck,
  };
}
