// src/renderer/src/hooks/useReleaseNotice.ts
function useReleaseNotice() {
  const [status, setStatus] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const check = (0, import_react.useCallback)(async () => {
    setBusy(true);
    try {
      const next = unwrap(await getBridge().release.check());
      if (mounted.current) {
        setStatus(next);
        setError(null);
      }
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) {
        setLoading(false);
        setBusy(false);
      }
    }
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    check();
    return () => {
      mounted.current = false;
    };
  }, [check]);
  const openDownload = (0, import_react.useCallback)(async () => {
    try {
      unwrap(await getBridge().release.openDownload());
      if (mounted.current) setError(null);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    }
  }, []);
  return {
    data: {
      status,
      loading,
      busy,
      error,
    },
    check,
    openDownload,
    clearError: () => setError(null),
  };
}
