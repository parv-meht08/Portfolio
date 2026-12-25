import { projects } from '../../data/portfolio.js';
import FeaturedProject from '../projects/FeaturedProject.jsx';
import { TransitionLink } from '../ui/PageTransition.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';

// Placement for each featured project, in data order. Extra ones go full width.
const placements = [
  { className: 'lg:col-span-7' },
  { className: 'lg:col-span-5 lg:mt-32' },
  {
    className: '-mx-gutter bg-bottle px-gutter py-16 text-mint md:py-24 lg:col-span-12',
    wide: true,
  },
  { className: 'lg:col-span-12' },
  { className: 'lg:col-span-8 lg:col-start-5' },
];
const fullWidth = { className: 'lg:col-span-12' };

const featured = projects.filter((project) => project.featured);
const more = projects.filter((project) => !project.featured);

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="px-gutter py-24 md:py-36">
      <SectionHeading id="projects-title">Projects</SectionHeading>

      <div className="mt-14 grid gap-x-10 gap-y-20 md:mt-20 md:gap-y-28 lg:grid-cols-12">
        {featured.map((project, index) => (
          <FeaturedProject
            key={project.slug}
            project={project}
            {...(placements[index] ?? fullWidth)}
          />
        ))}
      </div>

      <h3 className="mt-28 font-display text-3xl font-bold tracking-[-0.02em] md:mt-36">
        More projects
      </h3>
      <ul className="mt-6 border-t-2 border-ink">
        {more.map(({ slug, title, summary }) => (
          <li
            key={slug}
            className="relative grid gap-1 border-b-2 border-ink py-6 md:grid-cols-[26%_1fr] md:items-baseline md:gap-[2vw]"
          >
            <TransitionLink
              title={title}
              to={`/projects/${slug}`}
              className="text-2xl font-semibold decoration-marigold decoration-4 underline-offset-4 after:absolute after:inset-0 hover:underline"
            >
              {title}
            </TransitionLink>
            <p className="text-lg">{summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
