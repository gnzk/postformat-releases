// src/renderer/src/hooks/useHealthData.ts
function errorText$3(cause) {
  return phase10ErrorText(friendlyBridgeError(cause));
}
function useHealthData() {
  const [overview, setOverview] = (0, import_react.useState)(null);
  const [bluescreens, setBluescreens] = (0, import_react.useState)([]);
  const [schedule, setSchedule] = (0, import_react.useState)(null);
  const [lastRun, setLastRun] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [refreshing, setRefreshing] = (0, import_react.useState)(false);
  const [generatingReport, setGeneratingReport] = (0, import_react.useState)(
    false,
  );
  const [savingSchedule, setSavingSchedule] = (0, import_react.useState)(false);
  const [runningMaintenance, setRunningMaintenance] = (0,
  import_react.useState)(false);
  const [report, setReport] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const load = (0, import_react.useCallback)(async () => {
    setLoading(true);
    const bridge = getBridge();
    const [overviewResult, bluescreensResult, scheduleResult, lastRunResult] =
      await Promise.allSettled([
        bridge.health.getOverview(),
        bridge.health.getBluescreens(),
        bridge.maintenance.getSchedule(),
        bridge.maintenance.getLastRun(),
      ]);
    if (!mounted.current) return;
    if (overviewResult.status === "fulfilled")
      try {
        setOverview(unwrap(overviewResult.value));
      } catch (cause) {
        setError(errorText$3(cause));
      }
    else setError(errorText$3(overviewResult.reason));
    if (bluescreensResult.status === "fulfilled")
      try {
        setBluescreens(unwrap(bluescreensResult.value));
      } catch {
        setBluescreens([]);
      }
    if (scheduleResult.status === "fulfilled")
      try {
        setSchedule(unwrap(scheduleResult.value));
      } catch {
        setSchedule(null);
      }
    if (lastRunResult.status === "fulfilled")
      try {
        setLastRun(unwrap(lastRunResult.value));
      } catch {
        setLastRun(null);
      }
    setLoading(false);
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, [load]);
  return {
    overview,
    bluescreens,
    schedule,
    lastRun,
    loading,
    refreshing,
    generatingReport,
    savingSchedule,
    runningMaintenance,
    report,
    error,
    refresh: (0, import_react.useCallback)(async () => {
      setRefreshing(true);
      setError(null);
      try {
        const bridge = getBridge();
        const [overviewResult, bluescreensResult] = await Promise.all([
          bridge.health.getOverview(),
          bridge.health.getBluescreens(),
        ]);
        const nextOverview = unwrap(overviewResult);
        const nextBluescreens = unwrap(bluescreensResult);
        if (!mounted.current) return;
        setOverview(nextOverview);
        setBluescreens(nextBluescreens);
      } catch (cause) {
        if (mounted.current) setError(errorText$3(cause));
      } finally {
        if (mounted.current) setRefreshing(false);
      }
    }, []),
    generateReport: (0, import_react.useCallback)(async () => {
      setGeneratingReport(true);
      setError(null);
      setReport(null);
      try {
        const result = unwrap(
          await getBridge().health.generateReport({
            format: "html",
            includeBluescreens: true,
            includeStartup: false,
            includeProcessSummary: false,
          }),
        );
        if (mounted.current) setReport(result);
      } catch (cause) {
        if (mounted.current) setError(errorText$3(cause));
      } finally {
        if (mounted.current) setGeneratingReport(false);
      }
    }, []),
    saveSchedule: (0, import_react.useCallback)(async (next) => {
      setSavingSchedule(true);
      setError(null);
      try {
        const saved = unwrap(
          await getBridge().maintenance.updateSchedule(next),
        );
        if (mounted.current) setSchedule(saved);
      } catch (cause) {
        if (mounted.current) setError(errorText$3(cause));
      } finally {
        if (mounted.current) setSavingSchedule(false);
      }
    }, []),
    runMaintenance: (0, import_react.useCallback)(async () => {
      setRunningMaintenance(true);
      setError(null);
      try {
        const started = unwrap(await getBridge().maintenance.runNow());
        const last = unwrap(await getBridge().maintenance.getLastRun());
        if (!mounted.current) return null;
        setLastRun(last);
        return started;
      } catch (cause) {
        if (mounted.current) setError(errorText$3(cause));
        return null;
      } finally {
        if (mounted.current) setRunningMaintenance(false);
      }
    }, []),
    clearError: () => setError(null),
  };
}
