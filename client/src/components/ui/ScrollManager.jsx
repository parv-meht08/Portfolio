import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { scrollToTarget } from '../../lib/scroll.js';

const INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
const STORAGE_KEY = 'scroll-positions';

function readPositions() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

/**
 * Glides to sections on the same page, opens new pages at the right place,
 * and returns to the old position on back, forward and reload.
 */
export default function ScrollManager() {
  const { key, pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(null);
  const lastPath = useRef(null);
  const firstKey = useRef(key);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const save = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions.current));
      } catch {
        // Storage can be blocked. Only reload loses its place.
      }
    };
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      window.history.scrollRestoration = 'auto';
    };
  }, []);

  useLayoutEffect(() => {
    positions.current ??= readPositions();
    const firstLoad = firstKey.current === key;
    const samePage = !firstLoad && lastPath.current === pathname;
    lastPath.current = pathname;

    const section = hash ? document.getElementById(hash.slice(1)) : null;
    const saved = positions.current[key];

    if (navigationType === 'POP' && saved !== undefined) scrollToTarget(saved);
    else if (section) scrollToTarget(section, { smooth: samePage });
    else if (!firstLoad) scrollToTarget(0, { smooth: samePage });

    // Web fonts change section heights, so settle again once they arrive,
    // unless the visitor has already started doing something.
    let active = true;
    const stopSettling = () => {
      active = false;
    };
    INPUT_EVENTS.forEach((type) =>
      window.addEventListener(type, stopSettling, { once: true, passive: true }),
    );
    const landing = navigationType === 'POP' && saved !== undefined ? saved : section;
    const settle = () => {
      if (active && firstLoad && landing !== null) scrollToTarget(landing);
    };
    document.fonts.ready.then(settle);
    document.fonts.addEventListener('loadingdone', settle);

    // Keyboard and screen reader users continue from the new content.
    if (!firstLoad) {
      const target = section ?? document.querySelector('h1');
      target?.setAttribute('tabindex', '-1');
      target?.focus({ preventScroll: true });
    }

    const remember = () => {
      positions.current[key] = Math.round(window.scrollY);
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      stopSettling();
      document.fonts.removeEventListener('loadingdone', settle);
      INPUT_EVENTS.forEach((type) => window.removeEventListener(type, stopSettling));
      window.removeEventListener('scroll', remember);
    };
  }, [key, pathname, hash, navigationType]);

  return null;
}
