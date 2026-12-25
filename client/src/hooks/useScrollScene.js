import { useEffect, useLayoutEffect, useRef } from 'react';
import { getGsap, loadGsap } from '../lib/loadGsap.js';

// React warns about layout effects while pre-rendering, where neither runs.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Runs a GSAP scene on `ref`. The markup is always written in its finished
 * state, so with reduced motion the scene simply never runs. Animations and
 * ScrollTriggers are reverted on unmount.
 *
 * The scene receives (element, { gsap, ScrollTrigger, late }). `late` is true
 * when the visitor has already seen the finished state, on a first page load.
 */
export function useScrollScene(ref, scene) {
  const latestScene = useRef(scene);

  useIsomorphicLayoutEffect(() => {
    let media;
    let cancelled = false;

    const run = ({ gsap, ScrollTrigger }, late) => {
      if (cancelled || !ref.current) return;
      media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        latestScene.current(ref.current, { gsap, ScrollTrigger, late });
      });
    };

    const ready = getGsap();
    if (ready) run(ready, false);
    else loadGsap().then((module) => run(module, true));

    return () => {
      cancelled = true;
      media?.revert();
    };
  }, [ref]);
}
