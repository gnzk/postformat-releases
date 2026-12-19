// src/renderer/src/hooks/useNetworkData.ts
function useNetworkData() {
  const [history, setHistory] = (0, import_react.useState)([]);
  const [comparison, setComparison] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [testing, setTesting] = (0, import_react.useState)(false);
  const [flushing, setFlushing] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [flushMessage, setFlushMessage] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const load = (0, import_react.useCallback)(async () => {
    setLoading(true);
    setError(null);
    try {
      const bridge = getBridge();
      const [historyResult, comparisonResult] = await Promise.allSettled([
        bridge.network.getLatencyHistory(20),
        bridge.network.compareLatency(),
      ]);
      if (!mounted.current) return;
      if (historyResult.status === "fulfilled")
        setHistory(unwrap(historyResult.value));
      else setError(friendlyBridgeError(historyResult.reason));
      if (comparisonResult.status === "fulfilled")
        setComparison(unwrap(comparisonResult.value));
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  const runTest = (0, import_react.useCallback)(async (request) => {
    setTesting(true);
    setError(null);
    setFlushMessage(null);
    try {
      const bridge = getBridge();
      const result = unwrap(await bridge.network.runLatencyTest(request));
      const [historyResult, comparisonResult] = await Promise.allSettled([
        bridge.network.getLatencyHistory(20),
        bridge.network.compareLatency(),
      ]);
      if (mounted.current) {
        if (historyResult.status === "fulfilled")
          setHistory(unwrap(historyResult.value));
        if (comparisonResult.status === "fulfilled")
          setComparison(unwrap(comparisonResult.value));
      }
      return result;
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
      return null;
    } finally {
      if (mounted.current) setTesting(false);
    }
  }, []);
  const flushDns = (0, import_react.useCallback)(async () => {
    setFlushing(true);
    setFlushMessage(null);
    try {
      const result = unwrap(await getBridge().network.flushDns());
      if (mounted.current)
        setFlushMessage(
          result.success
            ? "Cache DNS limpo neste computador."
            : "O Windows não confirmou a limpeza do cache DNS.",
        );
    } catch (cause) {
      if (mounted.current) setFlushMessage(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setFlushing(false);
    }
  }, []);
  const clearFlushMessage = (0, import_react.useCallback)(
    () => setFlushMessage(null),
    [],
  );
  return {
    data: {
      history,
      comparison,
      loading,
      testing,
      flushing,
      error,
      flushMessage,
    },
    reload: load,
    runTest,
    flushDns,
    clearFlushMessage,
  };
}
