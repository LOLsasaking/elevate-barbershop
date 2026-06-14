import './style.css';
import './effects.js';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WaterReveal } from './water-reveal.js';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Smooth scroll (Lenis ↔ GSAP) ---------------- */
let lenis;
if (!reduceMotion) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* in-page anchor navigation */
document.querySelectorAll('a[data-scroll]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: id === '#hero' ? 0 : -10 });
    else el.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ---------------- Nav background on scroll ---------------- */
const nav = document.getElementById('nav');
const onScrollNav = () => nav.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();

/* ---------------- WebGL water reveal hero ---------------- */
const canvas = document.getElementById('reveal');
const reveal = new WaterReveal(canvas, {
  beforeUrl: '/media/before.jpg',
  afterUrl: '/media/after.jpg',
  onReady: () => canvas.classList.add('is-ready'),
});
reveal.start();

/* pause the GPU sim when the hero is off-screen */
const hero = document.getElementById('hero');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => (entry.isIntersecting ? reveal.start() : reveal.stop()),
    { threshold: 0 }
  ).observe(hero);
}

/* ---------------- Scroll-reveal animations ---------------- */
if (!reduceMotion) {
  ScrollTrigger.batch('.reveal-up', {
    start: 'top 86%',
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        overwrite: true,
      }),
  });
} else {
  gsap.set('.reveal-up', { opacity: 1, y: 0 });
}

/* ---------------- Count-up stats ---------------- */
document.querySelectorAll('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const suffix = el.dataset.suffix || '';
  const fmt = (v) =>
    (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString()) + suffix;
  if (reduceMotion) { el.textContent = fmt(target); return; }
  const obj = { v: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 90%',
    once: true,
    onEnter: () =>
      gsap.to(obj, {
        v: target,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => (el.textContent = fmt(obj.v)),
      }),
  });
});

/* ---------------- Misc ---------------- */
document.getElementById('year').textContent = new Date().getFullYear();

/* keep ScrollTrigger honest after the hero <video>/images settle */
window.addEventListener('load', () => ScrollTrigger.refresh());
