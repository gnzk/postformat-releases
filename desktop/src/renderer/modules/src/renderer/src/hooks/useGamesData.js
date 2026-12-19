// src/renderer/src/hooks/useGamesData.ts
function useGamesData() {
  const [games, setGames] = (0, import_react.useState)([]);
  const [launchers, setLaunchers] = (0, import_react.useState)([]);
  const [warnings, setWarnings] = (0, import_react.useState)([]);
  const [saves, setSaves] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [scanning, setScanning] = (0, import_react.useState)(false);
  const [detecting, setDetecting] = (0, import_react.useState)(false);
  const [saving, setSaving] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const load = (0, import_react.useCallback)(async () => {
    setLoading(true);
    try {
      const bridge = getBridge();
      const [libraryResult, lastSavesResult] = await Promise.allSettled([
        bridge.games.getLibrary(),
        bridge.saves.getLast(),
      ]);
      if (!mounted.current) return;
      if (libraryResult.status === "fulfilled")
        setGames(unwrap(libraryResult.value));
      else setError(friendlyBridgeError(libraryResult.reason));
      if (lastSavesResult.status === "fulfilled")
        setSaves(unwrap(lastSavesResult.value));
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
  const scan = (0, import_react.useCallback)(async () => {
    setScanning(true);
    setError(null);
    try {
      const result = unwrap(await getBridge().games.scan());
      if (!mounted.current) return;
      setGames(result.games);
      setLaunchers(result.launchers);
      setWarnings(result.warnings);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setScanning(false);
    }
  }, []);
  const addManual = (0, import_react.useCallback)(
    async (input) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().games.addManual(input));
        if (mounted.current) await load();
      } catch (cause) {
        if (mounted.current) setError(friendlyBridgeError(cause));
      } finally {
        if (mounted.current) setSaving(false);
      }
    },
    [load],
  );
  const removeGame = (0, import_react.useCallback)(
    async (gameId) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().games.remove(gameId));
        if (mounted.current) await load();
      } catch (cause) {
        if (mounted.current) setError(friendlyBridgeError(cause));
      } finally {
        if (mounted.current) setSaving(false);
      }
    },
    [load],
  );
  const detectSaves = (0, import_react.useCallback)(async (gameIds) => {
    if (gameIds.length === 0) {
      setSaves([]);
      return;
    }
    setDetecting(true);
    setError(null);
    try {
      const result = unwrap(await getBridge().saves.detect(gameIds));
      if (mounted.current) setSaves(result);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setDetecting(false);
    }
  }, []);
  return {
    data: {
      games,
      launchers,
      warnings,
      saves,
      loading,
      scanning,
      detecting,
      saving,
      error,
    },
    scan,
    addManual,
    removeGame,
    detectSaves,
    clearError: () => setError(null),
  };
}
