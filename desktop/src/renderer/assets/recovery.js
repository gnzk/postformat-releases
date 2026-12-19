(() => {
  let ready = false;
  let failed = false;
  const english = navigator.language.toLowerCase().startsWith('en');
  function showFailure() {
    if (ready || failed) return;
    failed = true;
    const show = () => {
      if (ready) return;
      const root = document.getElementById('root');
      if (!root) return;
      const main = document.createElement('main');
      main.className = 'pf-recovery';
      main.setAttribute('role','alert');
      const title = document.createElement('h1');
      title.textContent = english ? 'The interface could not start' : 'Não foi possível iniciar a interface';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = english ? 'Reload' : 'Recarregar';
      button.addEventListener('click',()=>location.reload());
      main.append(title,button);
      root.replaceChildren(main);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',show,{once:true});
    else show();
  }
  window.addEventListener('postformat:ready',()=>{ready=true;},{once:true});
  window.addEventListener('error',event=>{
    if (event.target === window || (event.target instanceof HTMLScriptElement && event.target.type === 'module')) showFailure();
  },true);
  window.addEventListener('unhandledrejection',()=>{if(!ready) showFailure();});
  window.setTimeout(()=>{if(!ready) showFailure();},30000);
  function updateConnection() {
    if (new URLSearchParams(location.search).get('overlay') === '1') return;
    let notice = document.getElementById('pf-offline-notice');
    if (navigator.onLine) { notice?.remove(); return; }
    if (notice || !document.body) return;
    notice = document.createElement('div');
    notice.id = 'pf-offline-notice';
    notice.setAttribute('role','status');
    notice.textContent = english ? 'Offline. Online features may be unavailable.' : 'Offline. Recursos online podem ficar indisponíveis.';
    document.body.append(notice);
  }
  window.addEventListener('online',updateConnection);
  window.addEventListener('offline',updateConnection);
  document.addEventListener('DOMContentLoaded',updateConnection,{once:true});
})();

