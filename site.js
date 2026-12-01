// Menú móvil, submenú de servicios y aparición suave de bloques.
(() => {
  const bar = document.getElementById('topbar');
  const btn = document.getElementById('menuBtn');
  btn?.addEventListener('click', () => {
    const open = bar.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  document.querySelectorAll('.dropdown').forEach((dd) => {
    const toggle = dd.querySelector('.menu-toggle-sub');
    toggle.addEventListener('click', () => {
      const open = dd.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!dd.contains(e.target)) { dd.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    bar.classList.remove('is-open');
    btn?.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('.dropdown.is-open').forEach((d) => d.classList.remove('is-open'));
  });

  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
})();

// Vídeos de YouTube: solo se cargan (y solo contactan con YouTube) al pulsar.
document.querySelectorAll('.video[data-youtube]').forEach((box) => {
  box.querySelector('.play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.youtube}?autoplay=1&rel=0`;
    f.title = 'Vídeo del campamento de verano';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    box.replaceChildren(f);
  });
});

// Herramientas de accesibilidad. Se recuerdan en este navegador (si se puede).
(() => {
  const root = document.documentElement;
  const btn = document.getElementById('a11yBtn');
  const panel = document.getElementById('a11yPanel');
  if (!btn || !panel) return;
  const TOGGLES = ['grayscale', 'contrast', 'negative', 'light', 'links', 'readable'];
  const EXCLUSIVE = ['contrast', 'negative', 'light']; // modos de color que no se combinan
  let state = { on: [], fs: 1 };
  try { state = Object.assign(state, JSON.parse(localStorage.getItem('cgt-a11y') || '{}')); } catch (e) { /* sin almacenamiento */ }

  const save = () => { try { localStorage.setItem('cgt-a11y', JSON.stringify(state)); } catch (e) { /* ignorar */ } };
  const render = () => {
    TOGGLES.forEach((t) => root.classList.toggle(`a11y-${t}`, state.on.includes(t)));
    root.style.setProperty('--fs', state.fs);
    panel.querySelectorAll('[data-a11y]').forEach((b) => {
      if (TOGGLES.includes(b.dataset.a11y)) b.setAttribute('aria-pressed', String(state.on.includes(b.dataset.a11y)));
    });
    save();
    window.dispatchEvent(new Event('resize')); // el recorrido recalcula medidas
  };

  const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    btn.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panel.querySelector('button').focus();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !e.target.closest('#a11y')) close(); });

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a11y]');
    if (!b) return;
    const a = b.dataset.a11y;
    if (a === 'bigger') state.fs = Math.min(1.6, Math.round((state.fs + 0.1) * 10) / 10);
    else if (a === 'smaller') state.fs = Math.max(0.8, Math.round((state.fs - 0.1) * 10) / 10);
    else if (a === 'reset') state = { on: [], fs: 1 };
    else if (state.on.includes(a)) state.on = state.on.filter((x) => x !== a);
    else {
      if (EXCLUSIVE.includes(a)) state.on = state.on.filter((x) => !EXCLUSIVE.includes(x));
      state.on.push(a);
    }
    render();
  });
  render();
})();
