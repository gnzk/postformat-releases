// src/renderer/src/hooks/useToolsData.ts
function errorText$1(cause) {
  return phase10ErrorText(friendlyBridgeError(cause));
}
var TERMINAL_JOB_STATUSES = /* @__PURE__ */ new Set([
  "succeeded",
  "failed",
  "cancelled",
  "partial",
]);
function useToolsData() {
  const [processes, setProcesses] = (0, import_react.useState)([]);
  const [knowledge, setKnowledge] = (0, import_react.useState)([]);
  const [installed, setInstalled] = (0, import_react.useState)([]);
  const [cleanupPreview, setCleanupPreview] = (0, import_react.useState)(null);
  const [storageAnalysis, setStorageAnalysis] = (0, import_react.useState)(
    null,
  );
  const [duplicates, setDuplicates] = (0, import_react.useState)(null);
  const [leftoverScan, setLeftoverScan] = (0, import_react.useState)(null);
  const [uninstallJob, setUninstallJob] = (0, import_react.useState)(null);
  const [loadingProcesses, setLoadingProcesses] = (0, import_react.useState)(
    false,
  );
  const [loadingInstalled, setLoadingInstalled] = (0, import_react.useState)(
    false,
  );
  const [loadingCleanup, setLoadingCleanup] = (0, import_react.useState)(false);
  const [loadingAnalysis, setLoadingAnalysis] = (0, import_react.useState)(
    false,
  );
  const [scanningDuplicates, setScanningDuplicates] = (0,
  import_react.useState)(false);
  const [scanningLeftovers, setScanningLeftovers] = (0, import_react.useState)(
    false,
  );
  const [terminating, setTerminating] = (0, import_react.useState)(false);
  const [cleaning, setCleaning] = (0, import_react.useState)(false);
  const [recycling, setRecycling] = (0, import_react.useState)(false);
  const [removingLeftovers, setRemovingLeftovers] = (0, import_react.useState)(
    false,
  );
  const [uninstalling, setUninstalling] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const jobTimer = (0, import_react.useRef)(null);
  const stopJobPolling = (0, import_react.useCallback)(() => {
    if (jobTimer.current) clearInterval(jobTimer.current);
    jobTimer.current = null;
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopJobPolling();
    };
  }, [stopJobPolling]);
  const loadInstalled = (0, import_react.useCallback)(async () => {
    setLoadingInstalled(true);
    setError(null);
    try {
      const value = unwrap(await getBridge().uninstaller.listInstalled());
      if (mounted.current) setInstalled(value);
    } catch (cause) {
      if (mounted.current) setError(errorText$1(cause));
    } finally {
      if (mounted.current) setLoadingInstalled(false);
    }
  }, []);
  const pollUninstallJob = (0, import_react.useCallback)(
    (jobId) => {
      stopJobPolling();
      jobTimer.current = setInterval(() => {
        (async () => {
          try {
            const job = unwrap(await getBridge().winget.getJob(jobId));
            if (!mounted.current) return;
            setUninstallJob(job);
            if (!job || TERMINAL_JOB_STATUSES.has(job.status)) {
              stopJobPolling();
              if (job && TERMINAL_JOB_STATUSES.has(job.status))
                await loadInstalled();
            }
          } catch {
            stopJobPolling();
          }
        })();
      }, 1500);
    },
    [loadInstalled, stopJobPolling],
  );
  return {
    processes,
    knowledge,
    installed,
    cleanupPreview,
    storageAnalysis,
    duplicates,
    leftoverScan,
    uninstallJob,
    loadingProcesses,
    loadingInstalled,
    loadingCleanup,
    loadingAnalysis,
    scanningDuplicates,
    scanningLeftovers,
    terminating,
    cleaning,
    recycling,
    removingLeftovers,
    uninstalling,
    error,
    loadProcesses: (0, import_react.useCallback)(async () => {
      setLoadingProcesses(true);
      setError(null);
      try {
        const bridge = getBridge();
        const [processResult, knowledgeResult] = await Promise.all([
          bridge.processes.list(),
          bridge.processes.knowledge(),
        ]);
        const nextProcesses = unwrap(processResult);
        const nextKnowledge = unwrap(knowledgeResult);
        if (!mounted.current) return;
        setProcesses(nextProcesses);
        setKnowledge(nextKnowledge);
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
      } finally {
        if (mounted.current) setLoadingProcesses(false);
      }
    }, []),
    terminateProcess: (0, import_react.useCallback)(async (pid) => {
      setTerminating(true);
      setError(null);
      try {
        unwrap(await getBridge().processes.terminate({ pid }));
        const next = unwrap(await getBridge().processes.list());
        if (mounted.current) setProcesses(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
        return false;
      } finally {
        if (mounted.current) setTerminating(false);
      }
    }, []),
    loadInstalled,
    uninstallApp: (0, import_react.useCallback)(
      async (appId) => {
        setUninstalling(true);
        setError(null);
        setUninstallJob(null);
        try {
          const started = unwrap(
            await getBridge().uninstaller.uninstall({
              appId,
              confirmed: true,
            }),
          );
          pollUninstallJob(started.jobId);
          return true;
        } catch (cause) {
          if (mounted.current) setError(errorText$1(cause));
          return false;
        } finally {
          if (mounted.current) setUninstalling(false);
        }
      },
      [pollUninstallJob],
    ),
    scanLeftovers: (0, import_react.useCallback)(async (appId) => {
      setScanningLeftovers(true);
      setError(null);
      setLeftoverScan(null);
      try {
        const scan = unwrap(await getBridge().uninstaller.scanLeftovers(appId));
        if (mounted.current) setLeftoverScan(scan);
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
      } finally {
        if (mounted.current) setScanningLeftovers(false);
      }
    }, []),
    removeLeftovers: (0, import_react.useCallback)(async (scanId, itemIds) => {
      setRemovingLeftovers(true);
      setError(null);
      try {
        unwrap(
          await getBridge().uninstaller.removeLeftovers({
            scanId,
            itemIds: [...itemIds],
            createBackup: true,
            confirmed: true,
          }),
        );
        if (mounted.current) setLeftoverScan(null);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
        return false;
      } finally {
        if (mounted.current) setRemovingLeftovers(false);
      }
    }, []),
    clearLeftoverScan: () => setLeftoverScan(null),
    loadCleanup: (0, import_react.useCallback)(async () => {
      setLoadingCleanup(true);
      setError(null);
      try {
        const preview = unwrap(await getBridge().storage.previewCleanup());
        if (mounted.current) setCleanupPreview(preview);
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
      } finally {
        if (mounted.current) setLoadingCleanup(false);
      }
    }, []),
    runCleanup: (0, import_react.useCallback)(
      async (previewId, categoryIds) => {
        setCleaning(true);
        setError(null);
        try {
          unwrap(
            await getBridge().storage.runCleanup({
              previewId,
              categoryIds,
              confirmed: true,
            }),
          );
          const preview = unwrap(await getBridge().storage.previewCleanup());
          if (mounted.current) setCleanupPreview(preview);
          return true;
        } catch (cause) {
          if (mounted.current) setError(errorText$1(cause));
          return false;
        } finally {
          if (mounted.current) setCleaning(false);
        }
      },
      [],
    ),
    analyzeStorage: (0, import_react.useCallback)(async () => {
      setLoadingAnalysis(true);
      setError(null);
      try {
        const analysis = unwrap(await getBridge().storage.analyze());
        if (mounted.current) setStorageAnalysis(analysis);
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
      } finally {
        if (mounted.current) setLoadingAnalysis(false);
      }
    }, []),
    scanDuplicates: (0, import_react.useCallback)(async (rootPath) => {
      setScanningDuplicates(true);
      setError(null);
      setDuplicates(null);
      try {
        const scan = unwrap(await getBridge().storage.findDuplicates(rootPath));
        if (mounted.current) setDuplicates(scan);
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
      } finally {
        if (mounted.current) setScanningDuplicates(false);
      }
    }, []),
    recycleDuplicates: (0, import_react.useCallback)(
      async (scanId, fileIds) => {
        setRecycling(true);
        setError(null);
        try {
          const request = {
            scanId,
            fileIds: [...fileIds],
            confirmed: true,
          };
          unwrap(await getBridge().storage.recycleDuplicates(request));
          if (mounted.current) setDuplicates(null);
          return true;
        } catch (cause) {
          if (mounted.current) setError(errorText$1(cause));
          return false;
        } finally {
          if (mounted.current) setRecycling(false);
        }
      },
      [],
    ),
    clearError: () => setError(null),
    cancelUninstall: (0, import_react.useCallback)(async () => {
      if (!uninstallJob) return;
      try {
        unwrap(await getBridge().winget.cancel(uninstallJob.id));
      } catch (cause) {
        if (mounted.current) setError(errorText$1(cause));
      }
    }, [uninstallJob]),
  };
}
