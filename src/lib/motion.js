import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.72 });

let lenisInstance = null;
let tickerFn = null;

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initSmoothScroll() {
  if (typeof window === 'undefined' || prefersReducedMotion() || lenisInstance) return () => {};
  lenisInstance = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
  lenisInstance.on('scroll', ScrollTrigger.update);
  tickerFn = (time) => lenisInstance?.raf(time * 1000);
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);
  return () => {
    if (tickerFn) gsap.ticker.remove(tickerFn);
    tickerFn = null;
    lenisInstance?.destroy();
    lenisInstance = null;
  };
}

export function scrollToTopInstant() {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate: true });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

/**
 * Bulletproof choreography:
 * - Default resting state of EVERY image and card is ALWAYS opacity: 1 and unclipped.
 * - Uses smooth subtle lift/scale entrances that always finish visible (clearProps: 'transform,clipPath').
 * - Zero chance of images getting stuck invisible on GitHub Pages, slow networks, or hash reloads.
 */
export function mountPageChoreography(rootEl) {
  if (!rootEl || prefersReducedMotion()) return () => {};
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;

  const ctx = gsap.context(() => {
    // Immediate hero choreography (gentle lift, opacity stays 1 so content is always visible)
    const heroLines = rootEl.querySelectorAll('[data-hero-line]');
    if (heroLines.length) {
      gsap.from(heroLines, {
        yPercent: 28,
        duration: 0.72,
        ease: 'power4.out',
        stagger: 0.07,
        clearProps: 'transform',
      });
    }

    const heroStagger = rootEl.querySelectorAll('[data-hero-fade]');
    if (heroStagger.length) {
      gsap.from(heroStagger, {
        y: 14,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.06,
        delay: 0.06,
        clearProps: 'transform',
      });
    }

    // Subtle lift-only scroll entrances (opacity ALWAYS stays 1 — images never disappear!)
    gsap.utils.toArray('[data-clip-reveal]').forEach((el) => {
      const img = el.querySelector('img');
      if (img) {
        gsap.from(img, {
          scale: 1.07,
          duration: 1.0,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 95%', once: true },
        });
      }
      gsap.from(el, {
        y: 18,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 95%', once: true },
      });
    });

    gsap.utils.toArray('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;
      gsap.from(items, {
        y: 16,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.06,
        clearProps: 'transform',
        scrollTrigger: { trigger: group, start: 'top 96%', once: true },
      });
    });

    // Smooth scrubbed depth parallax on feature photography
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      const distance = Number(el.dataset.parallax || 22);
      gsap.fromTo(
        el,
        { y: -distance / 2 },
        {
          y: distance / 2,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    });

    if (!isCoarse) {
      rootEl.querySelectorAll('[data-magnetic]').forEach((btn) => {
        const strength = Number(btn.dataset.magnetic || 0.16);
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * strength);
          yTo((e.clientY - r.top - r.height / 2) * strength);
        });
        btn.addEventListener('pointerleave', () => {
          xTo(0);
          yTo(0);
        });
      });
    }
  }, rootEl);

  const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);
  return () => {
    window.clearTimeout(refreshTimer);
    ctx.revert();
  };
}

export { gsap, ScrollTrigger };
