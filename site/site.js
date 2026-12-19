(() => {
  const toggle = document.getElementById('theme-toggle');
  const search = document.getElementById('resource-search');
  const count = document.getElementById('resource-count');
  const cards = [...document.querySelectorAll('.cards article')];
  function setTheme(light) {
    document.documentElement.classList.toggle('light',light);
    toggle.setAttribute('aria-pressed',String(light));
    toggle.textContent=light?'Tema escuro':'Tema claro';
    try { localStorage.setItem('postformat-site-theme',light?'light':'dark'); } catch {}
  }
  let saved;
  try { saved=localStorage.getItem('postformat-site-theme'); } catch {}
  setTheme(saved==='light');
  toggle.addEventListener('click',()=>setTheme(!document.documentElement.classList.contains('light')));
  const normalize = text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  search.addEventListener('input',()=>{
    const query=normalize(search.value.trim());
    let visible=0;
    for(const card of cards) {
      card.hidden=!normalize(card.textContent).includes(query);
      if(!card.hidden) visible++;
    }
    count.textContent=query?visible+' recurso(s) encontrado(s).':'';
  });
})();
