// src/renderer/src/hooks/useBackupData.ts
function useBackupData() {
  const [presets, setPresets] = (0, import_react.useState)([]);
  const [history, setHistory] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [starting, setStarting] = (0, import_react.useState)(false);
  const [verifyingId, setVerifyingId] = (0, import_react.useState)(null);
  const [job, setJob] = (0, import_react.useState)(null);
  const [jobId, setJobId] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const refreshHistory = (0, import_react.useCallback)(async () => {
    try {
      const result = unwrap(await getBridge().backup.getHistory());
      if (mounted.current) setHistory(result);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    }
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    (async () => {
      setLoading(true);
      try {
        const bridge = getBridge();
        const [presetsResult, historyResult] = await Promise.allSettled([
          bridge.backup.getPresets(),
          bridge.backup.getHistory(),
        ]);
        if (!mounted.current) return;
        if (presetsResult.status === "fulfilled")
          setPresets(unwrap(presetsResult.value));
        else setError(friendlyBridgeError(presetsResult.reason));
        if (historyResult.status === "fulfilled")
          setHistory(unwrap(historyResult.value));
      } finally {
        if (mounted.current) setLoading(false);
      }
    })();
    return () => {
      mounted.current = false;
    };
  }, []);
  (0, import_react.useEffect)(() => {
    if (!jobId) return;
    let active = true;
    const tick = async () => {
      try {
        const current = unwrap(await getBridge().backup.getJob(jobId));
        if (!active || !current) return;
        setJob(current);
        if (
          ["succeeded", "failed", "partial", "cancelled"].includes(
            current.status,
          )
        ) {
          setJobId(null);
          refreshHistory();
        }
      } catch (cause) {
        if (active) {
          setError(friendlyBridgeError(cause));
          setJobId(null);
        }
      }
    };
    tick();
    const timer = window.setInterval(() => void tick(), 800);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [jobId, refreshHistory]);
  const start = (0, import_react.useCallback)(async (request) => {
    setStarting(true);
    setError(null);
    setJob(null);
    try {
      const result = unwrap(await getBridge().backup.start(request));
      if (mounted.current) setJobId(result.jobId);
      return true;
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
      return false;
    } finally {
      if (mounted.current) setStarting(false);
    }
  }, []);
  const cancel = (0, import_react.useCallback)(async () => {
    if (!jobId) return;
    try {
      unwrap(await getBridge().backup.cancel(jobId));
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  }, [jobId]);
  const verify = (0, import_react.useCallback)(
    async (backupId, mode) => {
      setVerifyingId(backupId);
      setError(null);
      try {
        const result = unwrap(await getBridge().backup.verify(backupId, mode));
        await refreshHistory();
        return result;
      } catch (cause) {
        setError(friendlyBridgeError(cause));
        return null;
      } finally {
        setVerifyingId(null);
      }
    },
    [refreshHistory],
  );
  const restore = (0, import_react.useCallback)(async (request) => {
    setError(null);
    try {
      return unwrap(await getBridge().backup.restore(request));
    } catch (cause) {
      setError(friendlyBridgeError(cause));
      return null;
    }
  }, []);
  return {
    data: {
      presets,
      history,
      loading,
      starting,
      verifyingId,
      job,
      error,
    },
    start,
    cancel,
    verify,
    restore,
    refreshHistory,
    clearError: () => setError(null),
  };
}
