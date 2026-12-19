// src/renderer/src/hooks/useProgramsData.ts
function useProgramsData() {
  const [status, setStatus] = (0, import_react.useState)(null);
  const [packages, setPackages] = (0, import_react.useState)([]);
  const [collections, setCollections] = (0, import_react.useState)([]);
  const [installed, setInstalled] = (0, import_react.useState)([]);
  const [upgrades, setUpgrades] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [loadingInstalled, setLoadingInstalled] = (0, import_react.useState)(
    true,
  );
  const [loadingUpgrades, setLoadingUpgrades] = (0, import_react.useState)(
    true,
  );
  const [error, setError] = (0, import_react.useState)(null);
  const [job, setJob] = (0, import_react.useState)(null);
  const [jobId, setJobId] = (0, import_react.useState)(null);
  const [starting, setStarting] = (0, import_react.useState)(false);
  const mounted = (0, import_react.useRef)(true);
  const refreshInstalled = (0, import_react.useCallback)(async () => {
    setLoadingInstalled(true);
    try {
      const result = unwrap(await getBridge().winget.getInstalled());
      if (mounted.current) setInstalled(result);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setLoadingInstalled(false);
    }
  }, []);
  const refreshUpgrades = (0, import_react.useCallback)(async () => {
    setLoadingUpgrades(true);
    try {
      const result = unwrap(await getBridge().winget.getUpgrades());
      if (mounted.current) setUpgrades(result);
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setLoadingUpgrades(false);
    }
  }, []);
  const reload = (0, import_react.useCallback)(async () => {
    setLoading(true);
    setError(null);
    try {
      const bridge = getBridge();
      const [statusResult, catalogResult] = await Promise.allSettled([
        bridge.winget.getStatus(),
        bridge.winget.getCatalog(),
      ]);
      if (!mounted.current) return;
      if (statusResult.status === "fulfilled")
        setStatus(unwrap(statusResult.value));
      if (catalogResult.status === "fulfilled") {
        const catalog = unwrap(catalogResult.value);
        setPackages(catalog.packages);
        setCollections(catalog.collections);
      } else setError(friendlyBridgeError(catalogResult.reason));
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setLoading(false);
    }
    await Promise.allSettled([refreshInstalled(), refreshUpgrades()]);
  }, [refreshInstalled, refreshUpgrades]);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    reload();
    return () => {
      mounted.current = false;
    };
  }, [reload]);
  (0, import_react.useEffect)(() => {
    if (!jobId) return;
    let active = true;
    const tick = async () => {
      try {
        const current = unwrap(await getBridge().winget.getJob(jobId));
        if (!active || !current) return;
        setJob(current);
        if (
          current.status === "succeeded" ||
          current.status === "failed" ||
          current.status === "partial" ||
          current.status === "cancelled"
        ) {
          setJobId(null);
          if (current.status === "succeeded" || current.status === "partial") {
            refreshInstalled();
            refreshUpgrades();
          }
        }
      } catch (cause) {
        if (active) {
          setError(friendlyBridgeError(cause));
          setJobId(null);
        }
      }
    };
    tick();
    const timer = window.setInterval(() => void tick(), 700);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [jobId, refreshInstalled, refreshUpgrades]);
  const startJob = (0, import_react.useCallback)(async (action, packageIds) => {
    if (packageIds.length === 0) return;
    setStarting(true);
    setError(null);
    try {
      const bridge = getBridge();
      const result = unwrap(
        action === "install"
          ? await bridge.winget.startInstall(packageIds)
          : await bridge.winget.startUpgrade(packageIds),
      );
      if (mounted.current) {
        setJob(null);
        setJobId(result.jobId);
      }
    } catch (cause) {
      if (mounted.current) setError(friendlyBridgeError(cause));
    } finally {
      if (mounted.current) setStarting(false);
    }
  }, []);
  const cancelJob = (0, import_react.useCallback)(async () => {
    if (!jobId) return;
    try {
      unwrap(await getBridge().winget.cancel(jobId));
    } catch (cause) {
      setError(friendlyBridgeError(cause));
    }
  }, [jobId]);
  const clearJob = (0, import_react.useCallback)(() => {
    setJob(null);
    setJobId(null);
  }, []);
  return {
    data: {
      status,
      packages,
      collections,
      installed,
      upgrades,
      loading,
      loadingInstalled,
      loadingUpgrades,
      error,
      job,
      starting,
    },
    reload,
    refreshInstalled,
    refreshUpgrades,
    install: (ids) => startJob("install", ids),
    upgrade: (ids) => startJob("upgrade", ids),
    cancelJob,
    clearJob,
    clearError: () => setError(null),
  };
}
