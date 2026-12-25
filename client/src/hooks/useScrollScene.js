import { gsap, useGSAP } from '../lib/gsap.js';

/**
 * Runs a GSAP scene scoped to `ref`. The markup is always written in its
 * finished state, so with reduced motion the scene simply never runs.
 * Animations and ScrollTriggers are reverted on unmount.
 */
export function useScrollScene(ref, scene) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => scene(ref.current));
      return () => media.revert();
    },
    { scope: ref },
  );
}
