import { useParams } from 'react-router';
import ProjectVisual from '../components/projects/ProjectVisual.jsx';
import { TransitionLink } from '../components/ui/PageTransition.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { projects } from '../data/portfolio.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import NotFound from './NotFound.jsx';

const buttonClass = 'inline-block rounded-full bg-ink px-7 py-3.5 text-lg font-semibold text-mint';

function Project({ project, next }) {
  const { title, kind, summary, points, tech, liveUrl, repoUrl, visual } = project;
  usePageTitle(title);

  return (
    <>
      <PageHeader />
      <main>
        <article className="px-gutter pt-16 pb-24 md:pt-24 md:pb-36">
          <p className="text-lg">{kind}</p>
          <h1 className="mt-3 max-w-[12ch] font-display text-[clamp(2.75rem,9.5vw,9.5rem)] leading-[0.92] font-bold tracking-[-0.035em]">
            {title}
          </h1>
          <p className="mt-8 max-w-[44ch] text-xl text-pretty md:text-2xl">{summary}</p>
          {(liveUrl || repoUrl) && (
            <div className="mt-8 flex flex-wrap gap-4">
              {liveUrl && (
                <a className={buttonClass} href={liveUrl} target="_blank" rel="noreferrer">
                  Visit the site
                </a>
              )}
              {repoUrl && (
                <a className={buttonClass} href={repoUrl} target="_blank" rel="noreferrer">
                  View the code
                </a>
              )}
            </div>
          )}

          <div className="mt-16 md:mt-24">
            <ProjectVisual key={project.slug} visual={visual} showCaption />
          </div>

          <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-[7fr_4fr] md:gap-20">
            {points.length > 0 && (
              <section aria-labelledby="did">
                <h2 id="did" className="font-display text-3xl font-bold tracking-[-0.02em]">
                  What I did
                </h2>
                <ul className="mt-5 grid gap-4 text-lg md:text-xl">
                  {points.map((point) => (
                    <li key={point} className="max-w-[52ch] text-pretty">
                      {point}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {tech.length > 0 && (
              <section aria-labelledby="tech">
                <h2 id="tech" className="font-display text-3xl font-bold tracking-[-0.02em]">
                  Built with
                </h2>
                <ul className="mt-5 grid gap-1.5 text-lg md:text-xl">
                  {tech.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>
      </main>
      <nav aria-label="Next project" className="bg-marigold">
        <TransitionLink
          title={next.title}
          to={`/projects/${next.slug}`}
          className="block px-gutter py-14 -outline-offset-8 decoration-4 underline-offset-[0.12em] hover:underline md:py-20"
        >
          <span className="text-lg">Next project</span>
          <span className="mt-2 block font-display text-[clamp(2rem,5.5vw,5rem)] leading-none font-bold tracking-[-0.03em]">
            {next.title}
          </span>
        </TransitionLink>
      </nav>
    </>
  );
}

export default function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return <NotFound />;
  return <Project project={projects[index]} next={projects[(index + 1) % projects.length]} />;
}
