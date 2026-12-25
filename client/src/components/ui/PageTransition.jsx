import { createContext, use, useCallback, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { Link, useNavigate } from 'react-router';
import { duration, ease } from '../../lib/motion.js';

const TransitionContext = createContext(null);

const nextPaint = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** The seam crosses the whole screen, and the new page is behind it. */
export function PageTransitionProvider({ children }) {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const x = useMotionValue('100%');
  const running = useRef(false);
  const [label, setLabel] = useState(null);

  const go = useCallback(
    async (to, title) => {
      if (running.current) return;
      if (reduceMotion) {
        navigate(to);
        return;
      }
      running.current = true;
      setLabel(title);
      try {
        await animate(x, '0%', { duration: duration.page, ease: ease.inOut });
        navigate(to);
        await nextPaint();
        await animate(x, '-100%', { duration: duration.page, ease: ease.inOut });
      } finally {
        x.set('100%');
        setLabel(null);
        running.current = false;
      }
    },
    [navigate, reduceMotion, x],
  );

  return (
    <TransitionContext value={go}>
      {children}
      <m.div
        aria-hidden="true"
        style={{ x, visibility: label === null ? 'hidden' : 'visible' }}
        className="fixed inset-0 z-50 flex items-end border-x-4 border-marigold bg-bottle px-gutter pb-16 text-mint"
      >
        <p className="font-display text-[clamp(2.75rem,9.5vw,9.5rem)] leading-[0.92] font-bold tracking-[-0.035em]">
          {label}
        </p>
      </m.div>
    </TransitionContext>
  );
}

/** A normal link that plays the page transition. New-tab clicks still work. */
export function TransitionLink({ to, title, onClick, ...props }) {
  const go = use(TransitionContext);

  const handleClick = (event) => {
    onClick?.(event);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (event.defaultPrevented || event.button !== 0 || modified) return;
    event.preventDefault();
    go(to, title);
  };

  return <Link to={to} onClick={handleClick} {...props} />;
}
