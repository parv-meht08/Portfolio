// Runs after the two Vite builds. Writes every page as real HTML, so it is
// visible before any JavaScript loads and readable by search engines.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const client = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(client, 'dist');
const ssrDist = path.join(client, 'dist-ssr');

const { getMeta, paths, person, render } = await import(
  new URL('../dist-ssr/entry-server.js', import.meta.url)
);

// Netlify provides the site's main address as URL. Elsewhere, set SITE_URL.
const netlifyUrl = process.env.NETLIFY && process.env.URL?.replace(/^http:/, 'https:');
const siteUrl = (process.env.SITE_URL || netlifyUrl || '').replace(/\/+$/, '');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (key, name, content) => `<meta ${key}="${name}" content="${escape(content)}" />`;

const assets = await readdir(path.join(dist, 'assets'));
const preloads = assets
  .filter((file) => file.endsWith('.woff2'))
  .map(
    (file) =>
      `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`,
  );

function buildHead(url, isPage) {
  const { title, description } = getMeta(url);
  const tags = [
    meta('name', 'description', description),
    ...preloads,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('name', 'twitter:card', 'summary_large_image'),
  ];
  if (!isPage) tags.push(meta('name', 'robots', 'noindex'));
  if (siteUrl && isPage) {
    // These only work as full addresses.
    tags.push(
      `<link rel="canonical" href="${siteUrl}${url}" />`,
      meta('property', 'og:url', siteUrl + url),
      meta('property', 'og:image', `${siteUrl}/og.png`),
      meta('property', 'og:image:width', '1200'),
      meta('property', 'og:image:height', '630'),
      meta('property', 'og:image:alt', 'I build interfaces that feel as good as they look.'),
    );
  }
  if (url === '/') {
    const data = JSON.stringify(siteUrl ? { ...person, url: siteUrl } : person);
    tags.push(`<script type="application/ld+json">${data.replace(/</g, '\\u003c')}</script>`);
  }
  return { title, tags: tags.join('\n    ') };
}

const template = await readFile(path.join(dist, 'index.html'), 'utf8');

async function writePage(url, file, isPage = true) {
  const { title, tags } = buildHead(url, isPage);
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace('<!--head-->', () => tags)
    .replace('<!--app-->', () => render(url));
  const target = path.join(dist, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html);
}

// projects/name.html, not projects/name/index.html: Netlify would redirect the
// second to an address ending in a slash.
await Promise.all(paths.map((url) => writePage(url, url === '/' ? 'index.html' : `${url}.html`)));
await writePage('/404', '404.html', false);

const robots = ['User-agent: *', 'Allow: /'];
if (siteUrl) {
  const urls = paths.map((url) => `  <url><loc>${siteUrl}${url}</loc></url>`).join('\n');
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  robots.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
} else {
  console.warn('SITE_URL is not set: skipped the sitemap, share image and canonical links.');
}
await writeFile(path.join(dist, 'robots.txt'), `${robots.join('\n')}\n`);
await rm(ssrDist, { recursive: true });
console.log(`Pre-rendered ${paths.length} pages and 404.html`);
