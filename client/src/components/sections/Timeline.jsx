import { useRef } from 'react';
import { certifications, timeline } from '../../data/portfolio.js';
import { useScrollScene } from '../../hooks/useScrollScene.js';
import { gsap } from '../../lib/gsap.js';
import SectionHeading from '../ui/SectionHeading.jsx';

export default function Timeline() {
  const ref = useRef(null);

  // The line's tip stays level with 60% of the screen, and each entry
  // lights up as the tip reaches it.
  useScrollScene(ref, (list) => {
    gsap.from(list.querySelector('[data-line]'), {
      scaleY: 0,
      ease: 'none',
      scrollTrigger: { trigger: list, start: 'top 60%', end: 'bottom 60%', scrub: true },
    });
    list.querySelectorAll('[data-entry]').forEach((entry) => {
      const scrollTrigger = {
        trigger: entry,
        start: 'top 60%',
        toggleActions: 'play none none reverse',
      };
      gsap.from(entry.querySelector('[data-dot]'), { scale: 0, scrollTrigger });
      gsap.from(entry.querySelector('[data-body]'), { x: 20, scrollTrigger });
    });
  });

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-title"
      className="bg-bottle px-gutter py-24 text-mint md:py-36"
    >
      <SectionHeading id="timeline-title">Version history</SectionHeading>

      <ol ref={ref} className="relative mt-14 md:mt-20">
        <li
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 bg-mint/20 md:left-[calc(26%+1vw)]"
        >
          <span data-line className="block h-full origin-top bg-marigold" />
        </li>
        {timeline.map(({ title, place, start, end, detail }) => (
          <li
            key={`${title}-${place}`}
            data-entry
            className="relative grid gap-2 pb-16 pl-7 last:pb-0 md:grid-cols-[26%_1fr] md:gap-[4vw] md:pb-24 md:pl-0"
          >
            <span
              data-dot
              aria-hidden="true"
              className="absolute top-1 left-[-0.375rem] size-4 rounded-full bg-marigold md:top-4 md:left-[calc(26%+1vw-0.375rem)]"
            />
            <p className="text-lg text-marigold md:pt-2 md:text-xl">
              {start ? `${start} to ${end === 'Present' ? 'now' : end}` : end}
            </p>
            <div data-body>
              <h3 className="font-display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.02] font-bold tracking-[-0.03em] text-balance">
                {title}
              </h3>
              <p className="mt-2 text-xl">{place}</p>
              {detail && <p className="mt-3 max-w-[52ch] text-lg">{detail}</p>}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-24 grid gap-4 md:mt-32 md:grid-cols-[26%_1fr] md:gap-[4vw]">
        <h3 className="font-display text-2xl font-bold tracking-[-0.02em]">Certifications</h3>
        <ul className="grid gap-4 text-xl">
          {certifications.map(({ title, issuer }) => (
            <li key={title}>
              {title}
              {issuer && `, ${issuer}`}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
