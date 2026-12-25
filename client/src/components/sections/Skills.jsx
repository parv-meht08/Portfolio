import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { projects, skills } from '../../data/portfolio.js';
import { duration, ease } from '../../lib/motion.js';
import { TransitionLink } from '../ui/PageTransition.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Word from '../ui/Word.jsx';

const total = skills.reduce((sum, { items }) => sum + items.length, 0);

export default function Skills() {
  const [current, setCurrent] = useState('React');
  // Skills stay upgraded once they have been picked.
  const [upgraded, setUpgraded] = useState(() => new Set(['React']));
  const related = projects.filter(({ tech }) => tech.includes(current));

  const pick = (skill) => {
    setCurrent(skill);
    setUpgraded((previous) => new Set(previous).add(skill));
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="bg-marigold px-gutter py-24 md:py-36"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <SectionHeading id="skills-title">Pick a skill to upgrade it</SectionHeading>
        <p className="text-lg tabular-nums">
          {upgraded.size} of {total} upgraded
        </p>
      </div>

      <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-[1fr_24rem] lg:gap-20">
        <dl className="grid gap-9">
          {skills.map(({ group, items }) => (
            <div key={group} className="grid gap-2 md:grid-cols-[7rem_1fr]">
              <dt className="pt-2 text-lg">{group}</dt>
              <dd>
                <ul className="-ml-3.5 flex flex-wrap gap-x-1 gap-y-2">
                  {items.map((skill) => (
                    <li key={skill}>
                      <button
                        type="button"
                        aria-pressed={current === skill}
                        onClick={() => pick(skill)}
                        className="cursor-pointer rounded-full px-3.5 text-left py-1.5 text-[clamp(1.5rem,2.8vw,2.5rem)] leading-tight aria-pressed:bg-ink aria-pressed:text-mint"
                      >
                        <Word era={upgraded.has(skill) ? 'modern' : 'legacy'}>{skill}</Word>
                      </button>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>

        <div
          aria-live="polite"
          className="self-start bg-ink p-7 text-mint max-lg:min-h-64 lg:sticky lg:top-10 lg:min-h-80"
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={current}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{ duration: duration.base, ease: ease.out }}
            >
              <h3 className="font-display text-3xl font-bold tracking-[-0.02em]">{current}</h3>
              {related.length > 0 ? (
                <>
                  <p className="mt-1">Used in</p>
                  <ul className="mt-5 grid gap-1">
                    {related.map(({ slug, title }) => (
                      <li key={slug}>
                        <TransitionLink
                          title={title}
                          to={`/projects/${slug}`}
                          className="inline-block py-1.5 text-xl font-medium underline decoration-marigold decoration-2 underline-offset-[0.3em]"
                        >
                          {title}
                        </TransitionLink>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-4 text-lg">
                  Part of my toolkit, though not listed under a project here.
                </p>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
