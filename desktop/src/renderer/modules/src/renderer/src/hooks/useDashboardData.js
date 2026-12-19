// src/renderer/src/hooks/useDashboardData.ts
function useDashboardData() {
  const [hardware, setHardware] = (0, import_react.useState)(null);
  const [score, setScore] = (0, import_react.useState)(null);
  const [catalog, setCatalog] = (0, import_react.useState)(null);
  const [latency, setLatency] = (0, import_react.useState)(null);
  const [comparison, setComparison] = (0, import_react.useState)(null);
  const [history, setHistory] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [refreshingHardware, setRefreshingHardware] = (0,
  import_react.useState)(false);
  const [refreshingCatalog, setRefreshingCatalog] = (0, import_react.useState)(
    false,
  );
  const [testingLatency, setTestingLatency] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const load = (0, import_react.useCallback)(async (forceHardware = false) => {
    if (forceHardware) setRefreshingHardware(true);
    else setLoading(true);
    setError(null);
    try {
      const bridge = getBridge();
      const hardwareProfile = forceHardware
        ? unwrap(await bridge.hardware.detect(true))
        : (unwrap(await bridge.hardware.getCached()) ??
          unwrap(await bridge.hardware.detect(false)));
      if (mounted.current) setHardware(hardwareProfile);
      const [
        scoreResult,
        catalogResult,
        historyResult,
        latencyResult,
        comparisonResult,
      ] = await Promise.allSettled([
        bridge.recommendation.getScore(),
        bridge.catalog.getView(),
        bridge.tweaks.getHistory(8),
        bridge.network.getLatencyHistory(1),
        bridge.network.compareLatency(),
      ]);
      if (!mounted.current) return;
      if (scoreResult.status === "fulfilled") {
        const value = unwrap(scoreResult.value);
        setScore(value);
      }
      if (catalogResult.status === "fulfilled") {
        const value = unwrap(catalogResult.value);
        setCatalog(value);
      }
      if (historyResult.status === "fulfilled") {
        const value = unwrap(historyResult.value);
        setHistory(value);
      }
      if (latencyResult.status === "fulfilled") {
        const value = unwrap(latencyResult.value);
        setLatency(value[0] ?? null);
      }
      if (comparisonResult.status === "fulfilled") {
        const value = unwrap(comparisonResult.value);
        setComparison(value);
      }
      const failed = [scoreResult, catalogResult, historyResult].find(
        (result) => result.status === "rejected",
      );
      if (failed?.status === "rejected")
        setError(friendlyBridgeError(failed.reason));
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) {
        setLoading(false);
        setRefreshingHardware(false);
      }
    }
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  const refreshCatalog = (0, import_react.useCallback)(async () => {
    setRefreshingCatalog(true);
    try {
      const bridge = getBridge();
      const result = unwrap(await bridge.catalog.refresh());
      const view = unwrap(await bridge.catalog.getView());
      if (mounted.current) setCatalog(view);
      return result;
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
      return null;
    } finally {
      if (mounted.current) setRefreshingCatalog(false);
    }
  }, []);
  const runLatencyTest = (0, import_react.useCallback)(async () => {
    setTestingLatency(true);
    try {
      const bridge = getBridge();
      const result = unwrap(
        await bridge.network.runLatencyTest({
          targets: ["gateway", "cloudflare"],
          pingCount: 6,
          intervalMs: 300,
        }),
      );
      const comparisonResult = unwrap(await bridge.network.compareLatency());
      if (mounted.current) {
        setLatency(result);
        setComparison(comparisonResult);
      }
      return result;
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
      return null;
    } finally {
      if (mounted.current) setTestingLatency(false);
    }
  }, []);
  return {
    data: {
      hardware,
      score,
      catalog,
      latency,
      comparison,
      history,
      loading,
      refreshingHardware,
      refreshingCatalog,
      testingLatency,
      error,
    },
    reload: load,
    refreshCatalog,
    runLatencyTest,
  };
}
