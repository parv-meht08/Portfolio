import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App.jsx';
import { links, profile, projects } from './data/portfolio.js';
import { getMeta } from './lib/meta.js';

/** Used by scripts/prerender.js after a build. */
export const render = (path) =>
  renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  );

export const paths = ['/', ...projects.map(({ slug }) => `/projects/${slug}`)];

export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  worksFor: { '@type': 'Organization', name: profile.company },
  email: `mailto:${profile.email}`,
  sameAs: links.map(({ href }) => href),
};

export { getMeta };
