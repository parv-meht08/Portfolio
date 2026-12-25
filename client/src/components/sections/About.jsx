import { useRef } from 'react';
import { story, storyEnd } from '../../data/portfolio.js';
import { useScrollScene } from '../../hooks/useScrollScene.js';
import { gsap } from '../../lib/gsap.js';
import SectionHeading from '../ui/SectionHeading.jsx';
import './about.css';

// Each revision is set better than the one before it.
const looks = [
  { band: 'bg-legacy-paper', text: 'font-legacy text-lg md:text-xl' },
  { band: 'bg-[#f6f8f6]', text: 'font-legacy text-2xl md:text-3xl' },
  { band: 'bg-[#eef3ef]', text: 'font-body text-2xl font-medium tracking-[-0.01em] md:text-4xl' },
  {
    band: 'bg-mint',
    text: 'font-display text-[clamp(2.1rem,5.4vw,5rem)] leading-[1.02] font-bold tracking-[-0.03em]',
  },
];

export default function About() {
  const ref = useRef(null);

  // Each edit is made as its line scrolls up: strike out, then write in.
  useScrollScene(ref, (list) => {
    list.querySelectorAll('li').forEach((row) => {
      const marks = row.querySelectorAll('del, ins');
      if (!marks.length) return;
      gsap.from(marks, {
        '--mark': '0%',
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: { trigger: row, start: 'top 80%', end: 'top 40%', scrub: true },
      });
    });
  });

  return (
    <section id="about" aria-labelledby="about-title">
      <div className="bg-legacy-paper px-gutter pt-24 pb-12 md:pt-36">
        <SectionHeading id="about-title">About me, revised three times</SectionHeading>
      </div>

      <ol ref={ref}>
        {story.map(({ when, before, cut, add, after }, index) => (
          <li
            key={when}
            className={`grid gap-x-8 gap-y-3 px-gutter py-9 md:grid-cols-[26%_1fr] md:gap-x-[2vw] md:py-12 ${looks[index].band}`}
          >
            <p className="pt-1 text-base">{when}</p>
            <p className={`max-w-[26ch] text-pretty md:max-w-[34ch] ${looks[index].text}`}>
              {before}
              {cut && <del className="story-cut">{cut}</del>}
              {cut && ' '}
              {add && <ins className="story-add">{add}</ins>}
              {after}
            </p>
          </li>
        ))}
      </ol>

      <p className="px-gutter pb-24 text-lg text-pretty md:pb-36 md:pl-[calc(var(--spacing-gutter)+(100%-2*var(--spacing-gutter))*0.26+2vw)] md:text-xl">
        <span className="block max-w-[58ch]">{storyEnd}</span>
      </p>
    </section>
  );
}
