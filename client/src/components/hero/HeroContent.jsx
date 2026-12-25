import { Link } from 'react-router';
import { profile, sections } from '../../data/portfolio.js';
import Word from '../ui/Word.jsx';

const words = profile.tagline.split(' ');

/**
 * The same markup is rendered twice, once per era. Only CSS differs, which
 * is the point. The legacy copy is hidden from assistive tech and tab order
 * but stays clickable with a pointer.
 */
export default function HeroContent({ era }) {
  const isCopy = era === 'legacy';
  const tabIndex = isCopy ? -1 : undefined;
  const Heading = isCopy ? 'p' : 'h1';
  const Nav = isCopy ? 'div' : 'nav';

  return (
    <div className={`hero-content ${era}`} aria-hidden={isCopy || undefined}>
      <p className="hero-name">{profile.name}</p>

      <Heading className="hero-title">
        {words.map((word, index) => (
          <span key={index}>
            <Word era={era}>{word}</Word>{' '}
          </span>
        ))}
      </Heading>

      <Nav aria-label={isCopy ? undefined : 'Sections'}>
        <ul className="hero-links">
          {sections.map(({ id, label }) => (
            <li key={id}>
              <Link to={`/#${id}`} tabIndex={tabIndex}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Nav>

      <div className="hero-intro">
        <p>{profile.intro}</p>
        <a className="hero-button" href={`mailto:${profile.email}`} tabIndex={tabIndex}>
          Email me
        </a>
      </div>

      <dl className="hero-facts">
        <div>
          <dt>Role</dt>
          <dd>
            {profile.role} ({profile.roleDetail})
          </dd>
        </div>
        <div>
          <dt>Company</dt>
          <dd>{profile.company}</dd>
        </div>
        <div>
          <dt>Experience</dt>
          <dd>{profile.experience}</dd>
        </div>
      </dl>
    </div>
  );
}
