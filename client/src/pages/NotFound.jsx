import SeamStage from '../components/seam/SeamStage.jsx';
import { TransitionLink } from '../components/ui/PageTransition.jsx';
import Word from '../components/ui/Word.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

const words = 'This page was never migrated.'.split(' ');

const looks = {
  legacy: {
    page: 'bg-legacy-paper text-black font-legacy',
    link: 'text-legacy-link underline',
  },
  modern: {
    page: 'bg-bottle text-mint',
    link: 'underline decoration-marigold decoration-[3px] underline-offset-[0.3em]',
  },
};

function NotFoundContent({ era }) {
  const isCopy = era === 'legacy';
  const Heading = isCopy ? 'p' : 'h1';
  return (
    <div
      aria-hidden={isCopy || undefined}
      className={`flex flex-col justify-center px-gutter pt-10 pb-32 ${looks[era].page}`}
    >
      {/* Same family in both eras so the spaces between words match. */}
      <Heading className="max-w-[8em] font-display text-[clamp(3.25rem,12vw,11.5rem)] leading-[0.94]">
        {words.map((word) => (
          <span key={word}>
            <Word era={era}>{word}</Word>{' '}
          </span>
        ))}
      </Heading>
      <p className="mt-10 pl-[22vw] text-xl leading-8 md:pl-[24vw]">
        Error 404: nothing lives at this address.
        <br />
        <TransitionLink
          to="/"
          title="Home"
          tabIndex={isCopy ? -1 : undefined}
          className={looks[era].link}
        >
          Go to the home page
        </TransitionLink>
      </p>
    </div>
  );
}

export default function NotFound() {
  usePageTitle('Page not found');
  return <SeamStage as="main" renderEra={(era) => <NotFoundContent era={era} />} />;
}
