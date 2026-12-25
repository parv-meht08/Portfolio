import { profile, projects } from '../data/portfolio.js';

/** Title and description for a path. Used in the browser and when pre-rendering. */
export function getMeta(path) {
  const project = projects.find(({ slug }) => path === `/projects/${slug}`);
  if (project) {
    return { title: `${project.title} | ${profile.name}`, description: project.summary };
  }
  if (path === '/') {
    return {
      title: `${profile.name} | ${profile.roleDetail}`,
      description: `${profile.name} is a frontend developer at ${profile.company} who builds and modernises web interfaces with Vue, React and the MERN stack.`,
    };
  }
  return { title: `Page not found | ${profile.name}`, description: 'This page does not exist.' };
}
