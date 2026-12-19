// src/renderer/src/hooks/useGameBoosterData.ts
function errorText$4(cause) {
  return phase10ErrorText(friendlyBridgeError(cause));
}
function useGameBoosterData() {
  const [settings, setSettings] = (0, import_react.useState)(null);
  const [profiles, setProfiles] = (0, import_react.useState)([]);
  const [session, setSession] = (0, import_react.useState)(null);
  const [metrics, setMetrics] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [saving, setSaving] = (0, import_react.useState)(false);
  const [refreshingMetrics, setRefreshingMetrics] = (0, import_react.useState)(
    false,
  );
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const load = (0, import_react.useCallback)(async () => {
    setLoading(true);
    const bridge = getBridge();
    const [settingsResult, profilesResult, sessionResult] =
      await Promise.allSettled([
        bridge.gameBooster.getSettings(),
        bridge.gameBooster.getProfiles(),
        bridge.gameBooster.getActiveSession(),
      ]);
    if (!mounted.current) return;
    if (settingsResult.status === "fulfilled")
      try {
        setSettings(unwrap(settingsResult.value));
      } catch (cause) {
        setError(errorText$4(cause));
      }
    if (profilesResult.status === "fulfilled")
      try {
        setProfiles(unwrap(profilesResult.value));
      } catch {
        setProfiles([]);
      }
    if (sessionResult.status === "fulfilled")
      try {
        setSession(unwrap(sessionResult.value));
      } catch {
        setSession(null);
      }
    setLoading(false);
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    load();
    const timer = setInterval(() => {
      (async () => {
        try {
          const next = unwrap(await getBridge().gameBooster.getActiveSession());
          if (mounted.current) setSession(next);
        } catch {}
      })();
    }, 15e3);
    return () => {
      mounted.current = false;
      clearInterval(timer);
    };
  }, [load]);
  return {
    settings,
    profiles,
    session,
    metrics,
    loading,
    saving,
    refreshingMetrics,
    error,
    load,
    saveSettings: (0, import_react.useCallback)(async (next) => {
      setSaving(true);
      setError(null);
      try {
        const saved = unwrap(
          await getBridge().gameBooster.updateSettings(next),
        );
        if (mounted.current) setSettings(saved);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$4(cause));
        return false;
      } finally {
        if (mounted.current) setSaving(false);
      }
    }, []),
    saveProfile: (0, import_react.useCallback)(async (draft, profileId) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().gameBooster.saveProfile(draft, profileId));
        const next = unwrap(await getBridge().gameBooster.getProfiles());
        if (mounted.current) setProfiles(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$4(cause));
        return false;
      } finally {
        if (mounted.current) setSaving(false);
      }
    }, []),
    deleteProfile: (0, import_react.useCallback)(async (profileId) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().gameBooster.deleteProfile(profileId));
        const next = unwrap(await getBridge().gameBooster.getProfiles());
        if (mounted.current) setProfiles(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$4(cause));
        return false;
      } finally {
        if (mounted.current) setSaving(false);
      }
    }, []),
    refreshSession: (0, import_react.useCallback)(async () => {
      try {
        const next = unwrap(await getBridge().gameBooster.getActiveSession());
        if (mounted.current) setSession(next);
      } catch {}
    }, []),
    refreshMetrics: (0, import_react.useCallback)(async () => {
      setRefreshingMetrics(true);
      try {
        const next = unwrap(await getBridge().gameBooster.getOverlayMetrics());
        if (mounted.current) setMetrics(next);
      } catch (cause) {
        if (mounted.current) setError(errorText$4(cause));
      } finally {
        if (mounted.current) setRefreshingMetrics(false);
      }
    }, []),
    clearError: () => setError(null),
  };
}
