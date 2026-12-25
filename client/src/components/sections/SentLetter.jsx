import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { duration, ease } from '../../lib/motion.js';

const fold = (delay) => ({ duration: duration.base, ease: ease.inOut, delay });

/** The letter folds in three and leaves. The thank-you is already behind it. */
function FoldingLetter() {
  return (
    <m.div
      aria-hidden="true"
      className="sent-paper"
      initial={{ x: 0, y: 0, rotate: 0 }}
      animate={{ x: '110vw', y: '-30vh', rotate: 14 }}
      transition={{ duration: duration.seam / 2, ease: [0.6, 0, 0.9, 0.4], delay: 0.95 }}
    >
      <m.div
        className="sent-panel sent-panel-top"
        initial={{ rotateX: 0 }}
        animate={{ rotateX: -180 }}
        transition={fold(0.1)}
      />
      <div className="sent-panel sent-panel-middle" />
      <m.div
        className="sent-panel sent-panel-bottom"
        initial={{ rotateX: 0 }}
        animate={{ rotateX: 180 }}
        transition={fold(0.45)}
      />
    </m.div>
  );
}

export default function SentLetter({ name, email, onReset }) {
  const heading = useRef(null);
  const reduceMotion = useReducedMotion();

  // The form that had focus is gone, so carry on from here.
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    heading.current.closest('section').scrollIntoView({ block: 'start' });
  }, []);

  return (
    <div className="sent">
      <h2 id="connect-title" ref={heading} tabIndex={-1} className="sent-title">
        Thank you{name && `, ${name}`}.
      </h2>
      <p className="sent-text">
        Your letter is on its way to me, and I'll write back to{' '}
        <strong className="font-semibold [overflow-wrap:anywhere]">{email}</strong>.
      </p>
      <button type="button" className="letter-send mt-10" data-done="true" onClick={onReset}>
        Write another
      </button>
      {!reduceMotion && <FoldingLetter />}
    </div>
  );
}
