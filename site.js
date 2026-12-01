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
