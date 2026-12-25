import { useCallback, useEffect, useRef } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { duration, ease } from '../lib/motion.js';

const clamp = (value) => Math.min(1, Math.max(0, value));

/**
 * Position of the seam as a fraction of its container's width.
 * 1 = everything is still the original, 0 = fully migrated.
 */
export function useSeam({ restDesktop, restMobile }) {
  const reduceMotion = useReducedMotion();
  const position = useMotionValue(1);
  const touched = useRef(false);
  const settled = useRef(false);
  // Scrolling scales the seam from `base` down to 0, and back up again.
  const scroll = useRef({ base: restDesktop, rest: restDesktop, progress: 0, lastSet: null });

  const glideTo = useCallback(
    (target, options) => {
      position.stop();
      if (reduceMotion) {
        position.set(clamp(target));
        return;
      }
      animate(position, clamp(target), {
        duration: duration.base,
        ease: ease.out,
        ...options,
      });
    },
    [position, reduceMotion],
  );

  // First pass: the seam sweeps in and settles. It re-settles if the
  // breakpoint changes, but never after the visitor has taken control.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const settle = (options) => {
      scroll.current.rest = desktop.matches ? restDesktop : restMobile;
      if (touched.current || scroll.current.progress > 0) return;
      glideTo(scroll.current.rest, {
        ...options,
        onComplete: () => {
          settled.current = true;
        },
      });
    };
    const onBreakpoint = () => settle();

    settle({ duration: duration.seam, ease: ease.inOut, delay: 0.15 });
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      desktop.removeEventListener('change', onBreakpoint);
      position.stop();
    };
  }, [glideTo, position, restDesktop, restMobile]);

  const takeControl = () => {
    touched.current = true;
    settled.current = true;
  };

  const moveTo = useCallback(
    (target) => {
      takeControl();
      position.stop();
      position.set(clamp(target));
    },
    [position],
  );

  const stepTo = useCallback(
    (target) => {
      takeControl();
      glideTo(target);
    },
    [glideTo],
  );

  // Let go mid-swipe and the seam carries on, then slows to a stop.
  const release = useCallback(
    (velocity) => {
      if (reduceMotion || Math.abs(velocity) < 0.1) return;
      animate(position, position.get(), {
        type: 'inertia',
        velocity,
        power: 0.25,
        timeConstant: 180,
        min: 0,
        max: 1,
        bounceStiffness: 500,
        bounceDamping: 60,
      });
    },
    [position, reduceMotion],
  );

  // Scrolling away finishes the migration from wherever the seam was left.
  const setScrollProgress = useCallback(
    (progress) => {
      const state = scroll.current;
      if (position.get() !== state.lastSet) {
        state.base = settled.current
          ? clamp(position.get() / Math.max(0.05, 1 - state.progress))
          : state.rest;
      }
      position.stop();
      state.progress = progress;
      state.lastSet = state.base * (1 - progress);
      position.set(state.lastSet);
    },
    [position],
  );

  return { position, moveTo, stepTo, release, setScrollProgress };
}
