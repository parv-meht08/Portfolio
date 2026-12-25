import { useRef } from 'react';
import { useScrollScene } from '../../hooks/useScrollScene.js';
import { gsap } from '../../lib/gsap.js';
import Word from './Word.jsx';

function Words({ text, era }) {
  return text.split(' ').map((word, index) => (
    <span key={index}>
      <Word era={era}>{word}</Word>{' '}
    </span>
  ));
}

/** Migrates from the old typeface to the new one as it scrolls into view. */
export default function SectionHeading({ id, children, className = '' }) {
  const ref = useRef(null);

  useScrollScene(ref, (heading) => {
    gsap.fromTo(
      heading,
      { '--seam': '101%' },
      {
        '--seam': '-1%',
        ease: 'none',
        scrollTrigger: { trigger: heading, start: 'top 92%', end: 'top 45%', scrub: true },
      },
    );
  });

  return (
    <h2
      ref={ref}
      id={id}
      className={`relative font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] [--seam:-1%] ${className}`}
    >
      <span className="block [clip-path:inset(-20%_-5%_-20%_var(--seam))]">
        <Words text={children} era="modern" />
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block [clip-path:inset(-20%_calc(100%_-_var(--seam))_-20%_-1%)]"
      >
        <Words text={children} era="legacy" />
      </span>
    </h2>
  );
}
