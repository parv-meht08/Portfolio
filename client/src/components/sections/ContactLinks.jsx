import { useEffect, useState } from 'react';
import { links, profile } from '../../data/portfolio.js';

const linkClass =
  'inline-block py-2 underline decoration-2 underline-offset-[0.3em] hover:decoration-4';

/** The last thing on the page: the address, as large as it will go. */
export default function ContactLinks() {
  const [copyLabel, setCopyLabel] = useState('Copy address');

  useEffect(() => {
    if (copyLabel === 'Copy address') return undefined;
    const timer = setTimeout(() => setCopyLabel('Copy address'), 2000);
    return () => clearTimeout(timer);
  }, [copyLabel]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy failed');
    }
  };

  return (
    <div className="bg-marigold px-gutter py-14 md:py-20">
      <p className="text-lg">Or skip the letter</p>
      <a
        href={`mailto:${profile.email}`}
        className="mt-2 block w-fit py-1.5 font-display text-[8.4vw] leading-[1.1] font-bold tracking-[-0.04em] decoration-[0.05em] underline-offset-[0.12em] hover:underline"
      >
        {profile.email}
      </a>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-xl font-medium">
        <button
          type="button"
          onClick={copy}
          className="min-w-44 cursor-pointer rounded-full bg-ink px-6 py-3 text-lg font-semibold text-mint"
        >
          <span aria-live="polite">{copyLabel}</span>
        </button>
        {links.map(({ label, href }) => (
          <a key={label} className={linkClass} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
        {/* Set by vite.config.js: true only when public/resume.pdf exists. */}
        {__HAS_RESUME__ && (
          <a className={linkClass} href="/resume.pdf" download="Parv-Mehta-Resume.pdf">
            Download resume
          </a>
        )}
      </div>
    </div>
  );
}
