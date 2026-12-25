import { useRef } from 'react';
import { useScrollScene } from '../../hooks/useScrollScene.js';
import { duration } from '../../lib/motion.js';
import Word from '../ui/Word.jsx';

function CodeVisual({ before, after }) {
  return (
    <div className="grid h-full overflow-clip bg-legacy-paper @2xl:grid-cols-[5fr_6fr]">
      <pre className="overflow-x-auto bg-legacy-paper p-[6cqw] font-[Courier_New,monospace] text-[max(0.9rem,3.8cqw)] leading-relaxed text-black @2xl:px-[3.5cqw] @2xl:py-[6cqw] @2xl:text-[2.3cqw]">
        {before.join('\n')}
      </pre>
      <pre
        data-after
        className="overflow-x-auto border-t-4 border-marigold bg-bottle p-[6cqw] font-[ui-monospace,Consolas,monospace] text-[max(0.95rem,4.2cqw)] leading-relaxed text-mint @2xl:border-t-0 @2xl:border-l-4 @2xl:px-[3.5cqw] @2xl:py-[6cqw] @2xl:text-[2.6cqw]"
      >
        {after.join('\n')}
      </pre>
    </div>
  );
}

function WordList({ words, era }) {
  return words.map((word) => (
    <li key={word}>
      <Word era={era}>{word}</Word>
    </li>
  ));
}

function WordsVisual({ words }) {
  const list = 'col-start-1 row-start-1 px-[4cqw] py-[5cqw] text-[13cqw] leading-[1.02]';
  return (
    <div data-seam className="relative grid overflow-clip [--seam:34]">
      <ul className={`${list} bg-legacy-paper text-black`}>
        <WordList words={words} era="legacy" />
      </ul>
      <ul
        aria-hidden="true"
        className={`${list} bg-marigold text-ink [clip-path:inset(0_0_0_calc(var(--seam)*1%))]`}
      >
        <WordList words={words} era="modern" />
      </ul>
      <span className="absolute inset-y-0 left-0 w-1 bg-ink [transform:translateX(calc(var(--seam)*1cqw))]" />
    </div>
  );
}

// Each step looks a little more finished than the last.
const stepLooks = [
  'bg-legacy-paper text-black font-legacy border-2 border-[#808080]',
  'bg-mint text-ink font-body font-medium border-2 border-ink',
  'bg-bottle text-mint font-display font-bold rounded-2xl',
  'bg-marigold text-ink font-display font-bold rounded-[2rem]',
];

function FlowVisual({ steps }) {
  const looks = stepLooks.slice(-steps.length + 1);
  return (
    <ol className="grid gap-3 @2xl:grid-flow-col @2xl:auto-cols-fr @2xl:gap-0">
      {steps.map((step, index) => (
        <li key={step} className="flex flex-col items-center gap-3 @2xl:flex-row @2xl:gap-0">
          <span
            data-step
            className={`flex min-h-20 w-full flex-1 items-center justify-center px-4 text-center text-xl tracking-[-0.01em] @2xl:min-h-40 @2xl:text-2xl ${index === 0 ? stepLooks[0] : looks[index - 1]}`}
          >
            {step}
          </span>
          {index < steps.length - 1 && (
            <span data-joint aria-hidden="true" className="h-6 w-1 bg-ink @2xl:h-1 @2xl:w-8" />
          )}
        </li>
      ))}
    </ol>
  );
}

// Each scene starts from the old version and ends on the markup as written.
const scenes = {
  code(figure, timeline) {
    const after = figure.querySelector('[data-after]');
    // Side by side it slides in from the right, stacked it rises from below.
    const stacked = after.offsetTop > after.previousElementSibling.offsetTop;
    timeline.from(after, { [stacked ? 'yPercent' : 'xPercent']: 101 });
  },
  words(figure, timeline) {
    timeline.from(figure.querySelector('[data-seam]'), { '--seam': 100 });
  },
  flow(figure, timeline) {
    const joints = figure.querySelectorAll('[data-joint]');
    figure.querySelectorAll('[data-step]').forEach((step, index) => {
      if (index > 0) timeline.from(joints[index - 1], { scale: 0, duration: 0.5 });
      timeline.from(step, { opacity: 0, scale: 0.92 }, index > 0 ? '<0.2' : 0);
    });
  },
};

const types = { code: CodeVisual, words: WordsVisual, flow: FlowVisual };

export default function ProjectVisual({ visual, showCaption = false }) {
  const Visual = types[visual.type];
  const ref = useRef(null);

  // In the project list the scroll drives it. On a project's own page it is
  // near the top, so it plays once instead.
  const scrub = !showCaption;
  useScrollScene(ref, (figure, { gsap, late }) => {
    // Don't replay something that is already on screen.
    if (!scrub && late) return;
    const timeline = gsap.timeline({
      defaults: { ease: scrub ? 'none' : 'site-in-out', duration: 1 },
      scrollTrigger: scrub
        ? { trigger: figure, start: 'top 85%', end: 'top 35%', scrub: true }
        : { trigger: figure, start: 'top 85%', once: true },
    });
    scenes[visual.type](figure, timeline);
    if (!scrub) timeline.duration(duration.seam);
  });
  return (
    <figure ref={ref} className="@container">
      <Visual {...visual} />
      {showCaption && <figcaption className="mt-4 text-base">{visual.caption}</figcaption>}
    </figure>
  );
}
