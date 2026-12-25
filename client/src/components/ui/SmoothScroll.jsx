import { useEffect } from 'react';
import 'lenis/dist/lenis.css';
import { useReducedMotion } from 'motion/react';
import { loadGsap } from '../../lib/loadGsap.js';
import { setLenis } from '../../lib/scroll.js';

/** Smooths wheel scrolling. Touch scrolling stays native. */
export default function SmoothScroll() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    // Section heights change when the web fonts arrive.
    let active = true;
    Promise.all([loadGsap(), document.fonts.ready]).then(([{ ScrollTrigger }]) => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return undefined;
    let active = true;
    let stop;

    Promise.all([import('lenis'), loadGsap()]).then(
      ([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
        if (!active) return;
        const lenis = new Lenis({ lerp: 0.14 });
        const tick = (time) => lenis.raf(time * 1000);
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        setLenis(lenis);

        stop = () => {
          setLenis(null);
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        };
      },
    );

    return () => {
      active = false;
      stop?.();
    };
  }, [reduceMotion]);

  return null;
}
