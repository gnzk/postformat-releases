// src/renderer/src/hooks/useAutomationData.ts
function errorText$5(cause) {
  return phase10ErrorText(friendlyBridgeError(cause));
}
function useAutomationData() {
  const [rules, setRules] = (0, import_react.useState)([]);
  const [context, setContext] = (0, import_react.useState)(null);
  const [evaluations, setEvaluations] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [saving, setSaving] = (0, import_react.useState)(false);
  const [applying, setApplying] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const load = (0, import_react.useCallback)(async () => {
    setLoading(true);
    const bridge = getBridge();
    const [rulesResult, contextResult, evaluationsResult] =
      await Promise.allSettled([
        bridge.automation.listRules(),
        bridge.automation.getContext(),
        bridge.automation.evaluate(),
      ]);
    if (!mounted.current) return;
    if (rulesResult.status === "fulfilled")
      try {
        setRules(unwrap(rulesResult.value));
      } catch (cause) {
        setError(errorText$5(cause));
      }
    if (contextResult.status === "fulfilled")
      try {
        setContext(unwrap(contextResult.value));
      } catch {
        setContext(null);
      }
    if (evaluationsResult.status === "fulfilled")
      try {
        setEvaluations(unwrap(evaluationsResult.value));
      } catch {
        setEvaluations([]);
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
    rules,
    context,
    evaluations,
    loading,
    saving,
    applying,
    error,
    load,
    saveRule: (0, import_react.useCallback)(async (draft, ruleId) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().automation.saveRule(draft, ruleId));
        const next = unwrap(await getBridge().automation.listRules());
        if (mounted.current) setRules(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$5(cause));
        return false;
      } finally {
        if (mounted.current) setSaving(false);
      }
    }, []),
    deleteRule: (0, import_react.useCallback)(async (ruleId) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().automation.deleteRule(ruleId));
        const next = unwrap(await getBridge().automation.listRules());
        if (mounted.current) setRules(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$5(cause));
        return false;
      } finally {
        if (mounted.current) setSaving(false);
      }
    }, []),
    setRuleEnabled: (0, import_react.useCallback)(async (ruleId, enabled) => {
      setSaving(true);
      setError(null);
      try {
        unwrap(await getBridge().automation.setRuleEnabled(ruleId, enabled));
        const next = unwrap(await getBridge().automation.listRules());
        if (mounted.current) setRules(next);
        return true;
      } catch (cause) {
        if (mounted.current) setError(errorText$5(cause));
        return false;
      } finally {
        if (mounted.current) setSaving(false);
      }
    }, []),
    evaluate: (0, import_react.useCallback)(async () => {
      setError(null);
      try {
        const bridge = getBridge();
        const [contextResult, evaluationsResult] = await Promise.all([
          bridge.automation.getContext(),
          bridge.automation.evaluate(),
        ]);
        const nextContext = unwrap(contextResult);
        const nextEvaluations = unwrap(evaluationsResult);
        if (mounted.current) {
          setContext(nextContext);
          setEvaluations(nextEvaluations);
        }
        return nextEvaluations;
      } catch (cause) {
        if (mounted.current) setError(errorText$5(cause));
        return [];
      }
    }, []),
    applyRule: (0, import_react.useCallback)(async (ruleId) => {
      setApplying(true);
      setError(null);
      try {
        return unwrap(await getBridge().automation.applyRule(ruleId));
      } catch (cause) {
        if (mounted.current) setError(errorText$5(cause));
        return null;
      } finally {
        if (mounted.current) setApplying(false);
      }
    }, []),
    clearError: () => setError(null),
  };
}
