import { TransitionLink } from '../ui/PageTransition.jsx';
import ProjectVisual from './ProjectVisual.jsx';

export default function FeaturedProject({ project, className = '', wide = false }) {
  const { slug, title, kind, summary, visual } = project;
  return (
    <article className={`relative ${className}`}>
      <div
        className={
          wide ? 'grid gap-8 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16' : 'grid gap-7'
        }
      >
        <div className={wide ? '' : 'order-2'}>
          <p>{kind}</p>
          <h3 className="mt-2 font-display text-[clamp(1.9rem,3.6vw,3.5rem)] leading-none font-bold tracking-[-0.03em] text-balance">
            {/* The link covers the whole article, so the visual is clickable too. */}
            <TransitionLink
              title={title}
              to={`/projects/${slug}`}
              className="decoration-marigold decoration-4 underline-offset-[0.15em] after:absolute after:inset-0 hover:underline"
            >
              {title}
            </TransitionLink>
          </h3>
          <p className="mt-4 max-w-[46ch] text-lg text-pretty">{summary}</p>
        </div>
        <ProjectVisual visual={visual} />
      </div>
    </article>
  );
}
