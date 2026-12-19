// src/renderer/src/hooks/useHashRoute.ts
function routeFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0] ?? "";
  return isNavItemId(raw) ? raw : "home";
}
function useHashRoute() {
  const [active, setActive] = (0, import_react.useState)(() => routeFromHash());
  (0, import_react.useEffect)(() => {
    const onHashChange = () => setActive(routeFromHash());
    window.addEventListener("hashchange", onHashChange);
    if (!window.location.hash) window.history.replaceState(null, "", "#/home");
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  return {
    active,
    navigate: (0, import_react.useCallback)((id) => {
      if (window.location.hash === `#/${id}`) {
        setActive(id);
        return;
      }
      window.location.hash = `#/${id}`;
      setActive(id);
    }, []),
  };
}
