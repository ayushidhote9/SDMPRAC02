/* ============================================================
   BREW & BLOOM — GSAP + ScrollTrigger Motion Choreography
   - Hero liquid text reveal & coffee splash animation
   - Parallax coffee photography across sections
   - Staggered scroll reveals
   - Floating beans subtle mouse parallax
   - Smooth page/section transition curtain
   - Respects prefers-reduced-motion strictly
   ============================================================ */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initAnimations() {
  if (prefersReduced()) {
    // Ensure everything is cleanly visible with zero forced motion
    gsap.set('.liquid-line > span, .reveal-up, .hero-fade', { opacity: 1, y: 0, clearProps: 'all' });
    return;
  }

  initHeroEntrance();
  initScrollReveals();
  initParallaxLayers();
  initBeanMouseParallax();
  initScrollProgressButton();
}

function initHeroEntrance() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Liquid text reveal for hero lines
  tl.from('.hero .liquid-line > span', {
    yPercent: 118,
    rotateZ: 1.5,
    opacity: 0,
    duration: 1.05,
    stagger: 0.14,
    clipPath: 'inset(0 0 100% 0)',
    clearProps: 'clipPath',
  })
    .from(
      '.hero-fade',
      {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.1,
      },
      '-=0.58'
    )
    .from(
      '.hero__img',
      {
        scale: 1.12,
        duration: 1.65,
        ease: 'power2.out',
      },
      0
    )
    .from(
      '.hero-splash__svg path, .hero-splash__svg circle',
      {
        scale: 0.7,
        opacity: 0,
        transformOrigin: 'center bottom',
        duration: 1.1,
        stagger: 0.06,
        ease: 'back.out(1.4)',
      },
      0.25
    );
}

function initScrollReveals() {
  // Liquid heading reveals across sections
  gsap.utils.toArray('main section:not(.hero) .liquid-line > span').forEach((el) => {
    gsap.from(el, {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el.closest('h2, h3') || el,
        start: 'top 86%',
        once: true,
      },
    });
  });

  // General fade-up reveals
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.82,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  // Staggered grids
  gsap.utils.toArray('.stagger-group').forEach((group) => {
    const items = group.querySelectorAll('.stagger-item');
    if (!items.length) return;
    gsap.from(items, {
      y: 30,
      opacity: 0,
      duration: 0.72,
      stagger: 0.09,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: group,
        start: 'top 85%',
        once: true,
      },
    });
  });
}

function initParallaxLayers() {
  // Hero background parallax
  gsap.to('.hero__img', {
    yPercent: 12,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // Generic parallax coffee images
  gsap.utils.toArray('[data-parallax]').forEach((img) => {
    const speed = Number(img.getAttribute('data-parallax')) || -8;
    gsap.fromTo(
      img,
      { yPercent: speed },
      {
        yPercent: -speed,
        ease: 'none',
        scrollTrigger: {
          trigger: img.parentElement || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });
}

function initBeanMouseParallax() {
  const beans = gsap.utils.toArray('.bean-node');
  if (!beans.length || window.matchMedia('(pointer: coarse)').matches) return;

  window.addEventListener(
    'pointermove',
    (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      beans.forEach((bean, idx) => {
        const depth = (idx % 3 + 1) * 10;
        gsap.to(bean, {
          x: nx * depth,
          y: ny * depth,
          duration: 1.2,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    },
    { passive: true }
  );
}

function initScrollProgressButton() {
  const btn = document.getElementById('scrollTopBtn');
  const ring = document.querySelector('.scroll-top__progress');
  if (!btn || !ring) return;

  const circumference = 2 * Math.PI * 23; // r=23 -> ~144.51
  ring.style.strokeDasharray = `${circumference}`;

  const update = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
    ring.style.strokeDashoffset = `${circumference * (1 - progress)}`;
    btn.classList.toggle('is-visible', scrollTop > 420);
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

export function animateMenuCards() {
  if (prefersReduced()) return;
  const cards = document.querySelectorAll('#menuGrid .coffee-card');
  if (!cards.length) return;
  gsap.fromTo(
    cards,
    { y: 20, opacity: 0, scale: 0.97 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.52,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
    }
  );
}

export function smoothNavigateWithCurtain(targetId) {
  const target = document.querySelector(targetId);
  if (!target) return;

  if (prefersReduced()) {
    target.scrollIntoView({ behavior: 'auto' });
    return;
  }

  const curtain = document.getElementById('pageTransition');
  const label = curtain?.querySelector('.page-transition__brand');

  if (!curtain) {
    target.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  const tl = gsap.timeline();
  tl.set(curtain, { transformOrigin: 'bottom center', opacity: 1 })
    .to(curtain, { scaleY: 1, duration: 0.34, ease: 'power3.inOut' })
    .to(label, { opacity: 1, duration: 0.16 }, '-=0.14')
    .add(() => {
      target.scrollIntoView({ behavior: 'auto' });
      history.replaceState(null, '', targetId);
    })
    .to(label, { opacity: 0, duration: 0.14 }, '+=0.08')
    .set(curtain, { transformOrigin: 'top center' })
    .to(curtain, { scaleY: 0, duration: 0.38, ease: 'power3.inOut' })
    .set(curtain, { opacity: 0 });
}

export function animateToastIn(el) {
  if (prefersReduced()) return;
  gsap.fromTo(
    el,
    { y: 22, opacity: 0, scale: 0.95 },
    { y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.6)' }
  );
}

export function animateToastOut(el, onDone) {
  if (prefersReduced()) {
    onDone();
    return;
  }
  gsap.to(el, {
    y: 12,
    opacity: 0,
    duration: 0.24,
    ease: 'power2.in',
    onComplete: onDone,
  });
}
