import { profile } from '../../data/portfolio.js';
import { TransitionLink } from './PageTransition.jsx';

/** Header for every page except home, where the hero does this job. */
export default function PageHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-gutter pt-6 md:pt-8">
      <TransitionLink
        to="/"
        title={profile.name}
        className="py-1 font-display text-2xl font-bold tracking-[-0.02em]"
      >
        {profile.name}
      </TransitionLink>
      <TransitionLink
        title="Projects"
        to="/#projects"
        className="py-1 text-lg font-medium underline decoration-marigold decoration-2 underline-offset-[0.3em]"
      >
        All projects
      </TransitionLink>
    </header>
  );
}
