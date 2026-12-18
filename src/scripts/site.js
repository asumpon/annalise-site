/* =========================================================
   Annalise — interactions
   Content is rendered by Astro; this file only adds behaviour.
   Every feature is guarded so it is safe on pages without a hero.
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Hero: split italic words into letters ---------- */
$$('.wave').forEach((el) => {
  const text = el.textContent;
  el.textContent = '';
  [...text].forEach((c, i) => {
    const s = document.createElement('span');
    s.className = 'ch';
    s.style.setProperty('--i', i);
    s.textContent = c;
    el.appendChild(s);
  });
});

/* ---------- Index filters ---------- */
const filters = $('.filters');
if (filters) {
  filters.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    $$('.chip', filters).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    const kind = chip.dataset.filter;
    $$('#index-list li').forEach((li, n) => {
      const show = kind === 'All' || li.dataset.kind === kind;
      li.classList.toggle('is-hidden', !show);
      li.classList.remove('is-in');
      if (show) {
        void li.offsetWidth;
        li.style.animationDelay = `${n * 40}ms`;
        li.classList.add('is-in');
      }
    });
  });
}

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
);
$$('.reveal').forEach((el) => io.observe(el));

/* ---------- Header / nav spy / to-top ---------- */
const header = $('.site-header');
const toTop = $('#to-top');
const onScroll = () => {
  const y = scrollY;
  header.classList.toggle('is-stuck', y > 24);
  toTop.classList.toggle('is-on', y > 700);
  toTop.style.setProperty('--rot', `${y * 0.18}deg`);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

const navLinks = $$('.nav a');
const sections = ['journal', 'index', 'work', 'about'].map((id) => $('#' + id)).filter(Boolean);
if (sections.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('is-active', a.hash === '#' + en.target.id));
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => spy.observe(s));
  addEventListener(
    'scroll',
    () => {
      if (scrollY < 300) navLinks.forEach((a) => a.classList.remove('is-active'));
    },
    { passive: true },
  );
}

/* ---------- Flower SVG generator (for work previews) ---------- */
const PALETTES = [
  ['#6a0f1c', '#efdcc4'],
  ['#8a1d2c', '#f6e6d6'],
  ['#b5485a', '#fbeee3'],
  ['#4c0b15', '#e8cfb2'],
  ['#a23a4b', '#f3dcc8'],
];
function seeded(seed) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
  return () => ((s = (s * 1664525 + 1013904223) | 0), ((s >>> 0) % 10000) / 10000);
}
function flowerSVG(seed) {
  const r = seeded(seed);
  const n = 5 + Math.floor(r() * 4); // 5–8 petals
  const [c1, c2] = PALETTES[Math.floor(r() * PALETTES.length)];
  const pr = 14 + r() * 4;
  const dist = 22 + r() * 4;
  let outer = '';
  let inner = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    outer += `<circle cx="${50 + Math.cos(a) * dist}" cy="${50 + Math.sin(a) * dist}" r="${pr}"/>`;
    inner += `<circle cx="${50 + Math.cos(a) * dist * 0.62}" cy="${50 + Math.sin(a) * dist * 0.62}" r="${pr * 0.5}"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${c1}"><circle cx="50" cy="50" r="26"/>${outer}</g><g fill="${c2}">${inner}<circle cx="50" cy="50" r="16"/></g><circle cx="50" cy="50" r="5.5" fill="#c9a27e"/></svg>`;
}

/* ---------- Cursor + hover preview ---------- */
const cursor = $('#cursor');
const label = $('#cursor-label');
const preview = $('#preview');
if (finePointer) {
  let mx = -200, my = -200, cx = -200, cy = -200, px = -200, py = -200, loopOn = false;
  const loop = () => {
    cx += (mx - cx) * 0.22;
    cy += (my - cy) * 0.22;
    px += (mx - px) * 0.12;
    py += (my - py) * 0.12;
    cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    const tilt = (mx - px) * 0.05;
    const x = Math.min(px + 36, innerWidth - 150);
    preview.style.transform = `translate3d(${x}px,${py - 68}px,0) scale(${preview.classList.contains('is-on') ? 1 : 0.7}) rotate(${tilt}deg)`;
    requestAnimationFrame(loop);
  };
  document.body.classList.add('has-cursor');
  addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.classList.add('is-on');
      if (!loopOn) {
        loopOn = true;
        cx = px = mx;
        cy = py = my;
        loop();
      }
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  document.addEventListener('pointerover', (e) => {
    const c = e.target.closest('[data-cursor]');
    if (c) {
      label.textContent = c.dataset.cursor;
      cursor.classList.add('is-big');
    } else cursor.classList.remove('is-big');
    const p = e.target.closest('[data-preview]');
    if (p) {
      preview.innerHTML = flowerSVG(p.dataset.preview);
      preview.classList.add('is-on');
    } else preview.classList.remove('is-on');
  });
}

/* =========================================================
   The garden: flowers bloom on the canvas behind the hero
   ========================================================= */
const stage = $('#top.stage');
const canvas = $('#garden');
if (stage && canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const flowers = [];
  const MAX = 70;
  let animating = false;

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = stage.clientWidth;
    H = stage.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  const rand = (a, b) => a + Math.random() * (b - a);
  const easeOutBack = (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function plant(x, y, { size = rand(46, 96), life = rand(9000, 15000), grow = 1100, alpha = 1 } = {}) {
    const [c1, c2] = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    flowers.push({
      x, y, size, life, grow, alpha, c1, c2,
      t0: performance.now(),
      rot: rand(0, Math.PI * 2),
      spin: rand(-0.00006, 0.00006),
      petals: Math.random() < 0.7 ? 5 : 6 + Math.floor(Math.random() * 2),
    });
    if (flowers.length > MAX) flowers.shift();
    if (!animating) {
      animating = true;
      requestAnimationFrame(draw);
    }
  }

  function drawFlower(f, now) {
    const age = now - f.t0;
    const g = Math.min(age / f.grow, 1);
    const scale = easeOutBack(g);
    const fadeStart = f.life - 3000;
    const a = (age > fadeStart ? Math.max(0, 1 - (age - fadeStart) / 3000) : 1) * f.alpha * easeOutCubic(Math.min(age / 400, 1));
    if (a <= 0 || scale <= 0) return;
    const s = (f.size / 100) * scale;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot + age * f.spin + (1 - g) * -1.2);
    ctx.scale(s, s);
    ctx.globalAlpha = a;
    const n = f.petals, dist = 28, pr = 22;
    ctx.fillStyle = f.c1;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.2832); ctx.fill();
    for (let i = 0; i < n; i++) {
      const an = (i / n) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(Math.cos(an) * dist, Math.sin(an) * dist, pr, 0, 6.2832); ctx.fill();
    }
    ctx.fillStyle = f.c2;
    for (let i = 0; i < n; i++) {
      const an = (i / n) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(Math.cos(an) * 20, Math.sin(an) * 20, 11, 0, 6.2832); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#c9a27e';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (let i = flowers.length - 1; i >= 0; i--) {
      if (now - flowers[i].t0 > flowers[i].life) flowers.splice(i, 1);
    }
    flowers.forEach((f) => drawFlower(f, now));
    if (flowers.length) requestAnimationFrame(draw);
    else animating = false;
  }

  const hint = $('#hint');
  if (reduceMotion) {
    hint?.remove();
  } else {
    // A few quiet blooms on load, in the margins
    [[0.93, 0.12, 70], [0.88, 0.34, 40], [0.97, 0.55, 54], [0.5, 0.96, 34]].forEach(([fx, fy, sz], i) =>
      setTimeout(() => plant(W * fx, H * fy, { size: sz, life: 22000, alpha: 0.9 }), 900 + i * 380),
    );

    const isUI = (t) => t.closest('a, button, nav');
    stage.addEventListener('pointerdown', (e) => {
      if (isUI(e.target)) return;
      const r = stage.getBoundingClientRect();
      plant(e.clientX - r.left, e.clientY - r.top, { size: rand(60, 130) });
      hint?.classList.add('is-gone');
    });

    // petals follow the pointer through the hero
    let lx = 0, ly = 0;
    stage.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch' || isUI(e.target)) return;
        const r = stage.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        if (Math.hypot(x - lx, y - ly) > 90) {
          lx = x;
          ly = y;
          plant(x, y, { size: rand(14, 30), life: rand(2800, 4200), grow: 700, alpha: 0.55 });
        }
      },
      { passive: true },
    );
  }
}
