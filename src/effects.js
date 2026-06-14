/* ======================================================================
   ELEVATE — signature effects bootstrapper
   Wires the .fx-* layer onto existing markup so index.html stays clean.
   Pure DOM + Canvas. Respects prefers-reduced-motion / touch.
   ====================================================================== */
import './effects.css';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;

/* ---------- 1. Tilt + cursor spotlight on cards ---------- */
function enhanceCards() {
  const cards = document.querySelectorAll('.svc, .ba, .about-card, .contact-cta');
  cards.forEach((el) => {
    el.classList.add('fx-card');
    if (isTouch || reduce) return;
    el.addEventListener('pointermove', (ev) => {
      const r = el.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width;
      const py = (ev.clientY - r.top) / r.height;
      el.style.setProperty('--fx-mx', `${px * 100}%`);
      el.style.setProperty('--fx-my', `${py * 100}%`);
      el.style.transform =
        `perspective(900px) rotateY(${(px - 0.5) * 6}deg) rotateX(${-(py - 0.5) * 6}deg) translateY(-6px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------- 2. Animated gradient borders ---------- */
function enhanceBorders() {
  document.querySelectorAll('.nav-cta, .btn-gold, .fab').forEach((el) => el.classList.add('fx-border'));
}

/* ---------- 3. Shimmer on hero accent word ---------- */
function enhanceShimmer() {
  const accent = document.querySelector('.hero-title span');
  if (accent) accent.classList.add('fx-shimmer');
  document.querySelectorAll('.section-title').forEach((h) => h.classList.add('fx-shimmer'));
}

/* ---------- 4. Aurora layers behind key sections ---------- */
function injectAurora() {
  ['#services', '#about', '#contact'].forEach((sel) => {
    const sec = document.querySelector(sel);
    if (!sec) return;
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    const a = document.createElement('div');
    a.className = 'fx-aurora';
    a.setAttribute('aria-hidden', 'true');
    sec.prepend(a);
    // keep real content above the aurora
    sec.querySelectorAll(':scope > *:not(.fx-aurora)').forEach((c) => {
      if (getComputedStyle(c).position === 'static') c.style.position = 'relative';
      c.style.zIndex = '1';
    });
  });
}

/* ---------- 5. Sparkle canvas in hero ---------- */
function injectSparkles() {
  if (reduce) return;
  const hero = document.getElementById('hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-sparkles';
  canvas.setAttribute('aria-hidden', 'true');
  hero.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let w, h, dpr, raf, particles = [];

  // pre-rendered glow sprite — avoids costly per-frame shadowBlur
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 16;
  const sctx = sprite.getContext('2d');
  const g = sctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, 'rgba(230,200,132,1)');
  g.addColorStop(0.4, 'rgba(230,200,132,0.6)');
  g.addColorStop(1, 'rgba(230,200,132,0)');
  sctx.fillStyle = g; sctx.fillRect(0, 0, 16, 16);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(70, Math.round((w * h) / 42000));
    particles = Array.from({ length: count }, () => spawn());
  }
  function spawn() {
    return {
      x: Math.random() * w, y: Math.random() * h,
      s: Math.random() * 5 + 2,
      a: Math.random(), tw: Math.random() * 0.02 + 0.004,
      dir: Math.random() > 0.5 ? 1 : -1,
      vy: Math.random() * 0.12 + 0.02,
    };
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.a += p.tw * p.dir;
      if (p.a > 1) { p.a = 1; p.dir = -1; }
      if (p.a < 0) { p.a = 0; p.dir = 1; }
      p.y -= p.vy;
      if (p.y < -2) { p.y = h + 2; p.x = Math.random() * w; }
      ctx.globalAlpha = p.a * 0.9;
      ctx.drawImage(sprite, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  resize();
  frame();
  window.addEventListener('resize', resize);

  // pause when hero off-screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!raf) frame(); }
      else { cancelAnimationFrame(raf); raf = null; }
    }, { threshold: 0 }).observe(hero);
  }
}

enhanceCards();
enhanceBorders();
enhanceShimmer();
injectAurora();
injectSparkles();
