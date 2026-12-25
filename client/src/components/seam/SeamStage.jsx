import { useRef } from 'react';
import { motion, useTransform } from 'motion/react';
import { useScrollScene } from '../../hooks/useScrollScene.js';
import { useSeam } from '../../hooks/useSeam.js';
import { ScrollTrigger } from '../../lib/gsap.js';
import SeamHandle from './SeamHandle.jsx';
import './seam.css';

/** Renders the same content in two eras, split by a draggable seam. */
export default function SeamStage({ as: Tag = 'section', className = '', renderEra, ...rest }) {
  const ref = useRef(null);
  const seam = useSeam({ restDesktop: 0.24, restMobile: 0.14 });

  useScrollScene(ref, (stage) => {
    ScrollTrigger.create({
      trigger: stage,
      start: 'top top',
      end: 'bottom 35%',
      onUpdate: ({ progress }) => seam.setScrollProgress(progress),
    });
  });

  // The window moves right while its content moves left by the same amount,
  // so the modern layer is revealed using transforms only.
  const windowX = useTransform(seam.position, (value) => `${value * 100}%`);
  const contentX = useTransform(seam.position, (value) => `${value * -100}%`);

  // Tabbing to something the seam is still covering finishes the migration.
  const revealFocused = (event) => {
    // The heading is only focused by code, after a page change.
    if (!event.target.matches('a, button')) return;
    const { left, width } = ref.current.getBoundingClientRect();
    const focusedLeft = event.target.getBoundingClientRect().left - left;
    if (event.target.matches(':focus-visible') && focusedLeft < seam.position.get() * width) {
      seam.stepTo(0);
    }
  };

  return (
    <Tag ref={ref} className={`seam-stage ${className}`} {...rest}>
      {renderEra('legacy')}
      <motion.div className="seam-window" style={{ x: windowX }} onFocus={revealFocused}>
        <motion.div className="seam-window-content" style={{ x: contentX }}>
          {renderEra('modern')}
        </motion.div>
      </motion.div>
      <SeamHandle seam={seam} containerRef={ref} />
    </Tag>
  );
}
