import { useRef, useState } from 'react';
import { useMotionValueEvent, useTransform } from 'motion/react';
import * as m from 'motion/react-m';

const STEP = 0.05;

export default function SeamHandle({ seam, containerRef }) {
  const { position, moveTo, stepTo, release } = seam;
  const drag = useRef(null);
  const target = useRef(null);
  const [percent, setPercent] = useState(100);
  const [used, setUsed] = useState(false);

  useMotionValueEvent(position, 'change', (value) => setPercent(Math.round(value * 100)));

  const trackX = useTransform(position, (value) => `${value * 100}%`);
  // Centred on the seam, easing inwards near the edges so it never leaves the screen.
  const gripX = useTransform(position, [0, 0.14, 0.86, 1], ['0%', '-50%', '-50%', '-100%']);

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      startX: event.clientX,
      startPosition: position.get(),
      width: containerRef.current.offsetWidth,
    };
    moveTo(position.get());
    setUsed(true);
  };

  const onPointerMove = (event) => {
    if (!drag.current) return;
    const { startX, startPosition, width } = drag.current;
    moveTo(startPosition + (event.clientX - startX) / width);
  };

  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    release(position.getVelocity());
  };

  const onKeyDown = (event) => {
    // Step from the last target, so quick key presses add up mid-glide.
    const from = target.current ?? position.get();
    const step = event.shiftKey ? STEP * 2 : STEP;
    const next = {
      ArrowLeft: from - step,
      ArrowDown: from - step,
      ArrowRight: from + step,
      ArrowUp: from + step,
      Home: 0,
      End: 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    target.current = Math.min(1, Math.max(0, next));
    stepTo(target.current);
    setUsed(true);
  };

  const clearTarget = () => {
    target.current = null;
  };

  return (
    <m.div className="seam-track" style={{ x: trackX }}>
      <m.div
        role="slider"
        tabIndex={0}
        aria-label="Compare the original page with the redesigned one"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${100 - percent}% migrated`}
        className="seam-grip"
        style={{ x: gripX }}
        onPointerDown={(event) => {
          clearTarget();
          onPointerDown(event);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        onBlur={clearTarget}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d="M9 6l-6 6 6 6M15 6l6 6-6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
        <span className="seam-label" aria-hidden="true">
          {used ? `${100 - percent}% migrated` : 'Drag to migrate'}
        </span>
      </m.div>
    </m.div>
  );
}
