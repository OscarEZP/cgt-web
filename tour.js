// Scroll-driven tour of the CGT centre built from real photos.
// Each stop is a "room": as you scroll, the camera dollies into the photo,
// turns slightly and cross-fades into the next room. A schematic floor plan
// and a rail show where you are. With "reduce motion" it becomes a gallery.
(() => {
  const STOPS = [
    {
      label: 'Entrada', img: 'assets/01-fachada.jpg', origin: '35% 62%', map: [62, 226],
      title: 'La entrada',
      body: 'Estamos a pie de calle, en la Carretera de Cártama. Un escaparate luminoso nos identifica nada más llegar.',
    },
    {
      label: 'Juegos', img: 'assets/02-juegos.jpg', origin: '55% 55%', map: [32, 178],
      title: 'Rincón de juegos',
      body: 'Juegos educativos, puzles y material escolar seleccionados para seguir aprendiendo también en casa.',
    },
    {
      label: 'Libros', img: 'assets/03-libreria.jpg', origin: '70% 50%', map: [66, 168],
      title: 'Libros y papelería',
      body: 'Cuentos, libros para hablar de emociones y material de papelería, siempre a mano para las familias.',
    },
    {
      label: 'Recepción', img: 'assets/04-recepcion.jpg', origin: '45% 60%', map: [140, 182],
      title: 'Recepción',
      body: 'Aquí te recibimos. Resolvemos dudas, organizamos las citas y te acompañamos desde el primer día.',
    },
    {
      label: 'Pasillo', img: 'assets/05-pasillo.jpg', origin: '48% 45%', map: [109, 112],
      title: 'Un espacio tranquilo',
      body: 'Un pasillo amplio y ordenado conecta todas las zonas, con sitio para esperar cómodamente durante la sesión.',
    },
    {
      label: 'Zona infantil', img: 'assets/06-zona-infantil.jpg', origin: '45% 55%', map: [160, 120],
      title: 'Zona de juego',
      body: 'Cocinita, cuentos y peluches para que los más pequeños se sientan en casa y el juego también sea aprendizaje.',
    },
    {
      label: 'Aula 1', img: 'assets/07-aula-1.jpg', origin: '40% 55%', map: [32, 120],
      title: 'Sesiones individuales',
      body: 'Aulas luminosas para trabajar uno a uno, con el material preparado y sin distracciones.',
    },
    {
      label: 'Aula 2', img: 'assets/08-aula-2.jpg', origin: '50% 60%', map: [68, 120],
      title: 'Atención y concentración',
      body: 'Mobiliario adaptado a cada edad y un ambiente sereno para centrarse en lo importante.',
    },
    {
      label: 'Aula 3', img: 'assets/09-aula-3.jpg', origin: '55% 50%', map: [55, 38],
      title: 'Mesa, pizarra y juego',
      body: 'Un aula para combinar el trabajo en mesa, la pizarra y el juego, con un rincón a la altura de los peques.',
    },
    {
      label: 'Sala de grupo', img: 'assets/10-sala-grupo.jpg', origin: '55% 55%', map: [140, 38],
      title: 'Talleres en grupo reducido',
      body: 'Para talleres y grupos pequeños: aprender juntos, compartir y practicar habilidades sociales.',
    },
  ];

  const section = document.getElementById('recorrido');
  const track = document.getElementById('tourTrack');
  const scenesEl = document.getElementById('tourScenes');
  const card = document.getElementById('tourCard');
  const idxEl = document.getElementById('tourIndex');
  const titleEl = document.getElementById('tourTitle');
  const bodyEl = document.getElementById('tourBody');
  const rail = document.getElementById('tourRail');
  const hint = document.getElementById('tourHint');
  const dotsG = document.getElementById('mapDots');
  const route = document.getElementById('mapRoute');
  const N = STOPS.length;
  const SVG = 'http://www.w3.org/2000/svg';
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('tourTotal').textContent = pad(N);

  // --- Build DOM ---------------------------------------------------------
  const scenes = STOPS.map((s, i) => {
    const el = document.createElement('div');
    el.className = 'scene';
    el.innerHTML = `
      <div class="scene-bg" style="background-image:url('${s.img}')"></div>
      <div class="scene-photo"><img src="${s.img}" alt="${s.title}: ${s.body}" ${i < 2 ? '' : 'loading="lazy"'} decoding="async"></div>
      <div class="scene-text"><p class="eyebrow">${pad(i + 1)} · ${s.label}</p><h3>${s.title}</h3><p>${s.body}</p></div>`;
    scenesEl.appendChild(el);
    return { el, photo: el.querySelector('.scene-photo'), bg: el.querySelector('.scene-bg') };
  });

  const railButtons = STOPS.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s.label;
    b.addEventListener('click', () => goTo(i));
    rail.appendChild(b);
    return b;
  });

  const dots = STOPS.map((s) => {
    const c = document.createElementNS(SVG, 'circle');
    c.setAttribute('cx', s.map[0]);
    c.setAttribute('cy', s.map[1]);
    c.setAttribute('r', 4);
    c.setAttribute('class', 'm-dot');
    dotsG.appendChild(c);
    return c;
  });
  const pulse = document.createElementNS(SVG, 'circle');
  pulse.setAttribute('r', 6);
  pulse.setAttribute('class', 'm-pulse');
  dotsG.appendChild(pulse);

  // --- Static fallback for reduced motion ---------------------------------
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) {
    section.classList.add('is-static');
    return;
  }

  // --- Layout ------------------------------------------------------------
  const STOP_VH = 115; // scroll distance per room
  let scrollable = 1;
  function layout() {
    track.style.height = `${100 + (N - 1) * STOP_VH}vh`;
    scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
  }

  function goTo(i) {
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (N - 1)) * scrollable, behavior: 'smooth' });
  }

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);

  // --- Frame update --------------------------------------------------------
  let active = -1;
  let ticking = false;

  function setActive(i) {
    if (i === active) return;
    active = i;
    card.classList.add('is-changing');
    window.setTimeout(() => {
      idxEl.textContent = pad(i + 1);
      titleEl.textContent = STOPS[i].title;
      bodyEl.textContent = STOPS[i].body;
      card.classList.remove('is-changing');
    }, 180);
    railButtons.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }

  function drawRoute(p) {
    // Polyline through the stops up to the current (fractional) position.
    const pts = [STOPS[0].map];
    const whole = Math.floor(p);
    for (let j = 1; j <= Math.min(whole, N - 1); j++) pts.push(STOPS[j].map);
    const f = p - whole;
    if (whole < N - 1 && f > 0) {
      const a = STOPS[whole].map, b = STOPS[whole + 1].map;
      pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    route.setAttribute('d', 'M' + pts.map((q) => q.join(',')).join(' L'));
    const last = pts[pts.length - 1];
    pulse.setAttribute('cx', last[0]);
    pulse.setAttribute('cy', last[1]);
    dots.forEach((d, j) => {
      d.classList.toggle('is-done', j < Math.round(p));
      d.classList.toggle('is-active', j === Math.round(p));
    });
  }

  function update() {
    ticking = false;
    const prog = clamp(-track.getBoundingClientRect().top / scrollable);
    const p = prog * (N - 1);
    const mobile = window.innerWidth <= 860;

    scenes.forEach((s, j) => {
      const local = p - j; // 0 = standing in this room
      if (local <= -1 || local >= 1) {
        s.el.style.opacity = 0;
        s.el.style.visibility = 'hidden';
        return;
      }
      s.el.style.visibility = 'visible';
      // Symmetric cross-fade centred halfway between rooms, so the room
      // you see always matches the card (which switches at round(p)).
      const opacity = local < 0
        ? ease(clamp((1 + local - 0.3) / 0.4))
        : 1 - ease(clamp((local - 0.3) / 0.4));
      s.el.style.opacity = opacity.toFixed(3);
      s.el.style.zIndex = local < 0 ? 2 : 1; // the room ahead covers the one behind

      const dir = j % 2 === 0 ? 1 : -1; // alternate turns, like walking a corridor
      const scale = 1 + 0.2 * local;
      const turn = dir * local * 7;
      s.photo.style.transformOrigin = STOPS[j].origin;
      if (mobile) {
        s.photo.style.transform = `scale(${(1.04 + 0.16 * local).toFixed(4)})`;
      } else {
        const shiftX = 9; // vw, leaves room for the text card on the left
        s.photo.style.transform =
          `translate(-50%, -50%) translateX(${shiftX}vw) translateZ(${(local * 120).toFixed(1)}px) ` +
          `rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }
      s.bg.style.transform = `scale(${(1.1 + 0.08 * local).toFixed(4)})`;
    });

    setActive(clamp(Math.round(p), 0, N - 1));
    drawRoute(p);
    hint.style.opacity = prog > 0.02 ? 0 : 1;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  layout();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { layout(); update(); });
  reduce.addEventListener?.('change', () => window.location.reload());
})();
