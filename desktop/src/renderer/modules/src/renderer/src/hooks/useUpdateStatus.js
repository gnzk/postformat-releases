// src/renderer/src/hooks/useUpdateStatus.ts
function useUpdateStatus() {
  const [status, setStatus] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const refreshSeq = (0, import_react.useRef)(0);
  const errorText = (cause) => phase13ErrorText(friendlyBridgeError(cause));
  const refresh = (0, import_react.useCallback)(async () => {
    const seq = ++refreshSeq.current;
    const result = await getBridge()
      .update.getStatus()
      .catch(() => null);
    if (!mounted.current || seq !== refreshSeq.current) return;
    if (result?.ok) setStatus(result.value);
    else
      setError(
        result
          ? phase13ErrorText(result.error.messageKey)
          : "Não foi possível ler o canal de atualização.",
      );
    setLoading(false);
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    refresh();
    return () => {
      mounted.current = false;
    };
  }, [refresh]);
  (0, import_react.useEffect)(() => {
    if (!status?.configured) return;
    const timer = window.setInterval(refresh, status.phase === "downloading" ? 1e3 : 3e4);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh, status?.configured, status?.phase]);
  const check = (0, import_react.useCallback)(async () => {
    setBusy(true);
    setError(null);
    try {
      const next = unwrap(await getBridge().update.check());
      if (mounted.current) setStatus(next);
    } catch (cause) {
      if (mounted.current) setError(errorText(cause));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, []);
  const download = (0, import_react.useCallback)(async () => {
    setBusy(true);
    setError(null);
    try {
      const next = unwrap(await getBridge().update.download());
      if (mounted.current) setStatus(next);
    } catch (cause) {
      if (mounted.current) setError(errorText(cause));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, []);
  const install = (0, import_react.useCallback)(async () => {
    setBusy(true);
    setError(null);
    try {
      unwrap(await getBridge().update.install());
    } catch (cause) {
      if (mounted.current) setError(errorText(cause));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, []);
  return {
    data: {
      status,
      loading,
      busy,
      error,
    },
    refresh,
    check,
    download,
    install,
    clearError: () => setError(null),
  };
}
