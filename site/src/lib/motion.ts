// One motion entry point for the whole site.
// Under prefers-reduced-motion: no Lenis, no pins, no scrubs — sections fall back to static layouts.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// phones: the address bar showing/hiding must not re-measure pinned scenes mid-scroll (that is what makes them jump)
ScrollTrigger.config({ ignoreMobileResize: true });

/** Touch screens scroll natively: pin with position fixed so the browser holds the scene steady.
 *  With Lenis (mouse and trackpad) scrolling is driven by JS, and transform pinning stays in step with it. */
export const pinTypeFor = (): 'fixed' | 'transform' => (window.matchMedia('(pointer: coarse)').matches ? 'fixed' : 'transform');

export const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
export const motionOK = () => !reduceQuery.matches;

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  document.documentElement.classList.toggle('reduce', !motionOK());
  if (!motionOK() || lenis) return lenis;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

/** Elements marked [data-reveal] rise in once, when they first come near the viewport (CSS in global.css). */
export function initReveal() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!motionOK() || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

/** The words of a sentence light up one after another as you scroll to them: pale, then bronze, then ink. */
export function lightWords(el: HTMLElement, start = 'top 84%', end = 'top 42%') {
  const words = el.textContent!.trim().split(/\s+/);
  el.setAttribute('aria-label', words.join(' ')); el.setAttribute('role', 'text');
  el.innerHTML = words.map(() => '<span aria-hidden="true"></span>').join(' ');
  const s = [...el.children] as HTMLElement[]; s.forEach((x, i) => { x.textContent = words[i]; });
  const ink = getComputedStyle(el).color;
  gsap.timeline({ scrollTrigger: { trigger: el, start, end, scrub: 0.5 }, defaults: { ease: 'none', stagger: 0.5 } })
    .fromTo(s, { color: '#d3cfc4' }, { color: '#b87a2e', duration: 1 }, 0).to(s, { color: ink, duration: 1.2 }, 1);
}

/** Header hides on scroll down, returns on scroll up; solid once past the first screen. */
export function initHeader(bar: HTMLElement) {
  let last = window.scrollY;
  const hero = document.querySelector<HTMLElement>('[data-dark-hero]');
  const solidAt = hero ? hero.offsetHeight - 90 : 24; // clear over the opening photos, solid after them
  const onScroll = () => {
    const y = window.scrollY;
    bar.classList.toggle('is-solid', y > solidAt);
    if (Math.abs(y - last) > 6) {
      bar.classList.toggle('is-hidden', y > last && y > window.innerHeight * 0.3);
      last = y;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  bar.addEventListener('focusin', () => bar.classList.remove('is-hidden'));
  onScroll();
}

// If the user flips reduced motion while the page is open, reload into the right mode.
reduceQuery.addEventListener('change', () => window.location.reload());

export { gsap, ScrollTrigger };
