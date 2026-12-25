import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useReducedMotion } from 'motion/react';
import { gsap, ScrollTrigger } from '../../lib/gsap.js';
import { setLenis } from '../../lib/scroll.js';

/** Smooths wheel scrolling. Touch scrolling stays native. */
export default function SmoothScroll() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    // Section heights change when the web fonts arrive.
    let active = true;
    document.fonts.ready.then(() => active && ScrollTrigger.refresh());
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return undefined;

    const lenis = new Lenis({ lerp: 0.14 });
    const tick = (time) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);

    return () => {
      setLenis(null);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [reduceMotion]);

  return null;
}
