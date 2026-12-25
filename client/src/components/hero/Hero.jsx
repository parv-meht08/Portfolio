import SeamStage from '../seam/SeamStage.jsx';
import HeroContent from './HeroContent.jsx';
import './hero.css';

export default function Hero() {
  return <SeamStage as="header" className="hero" renderEra={(era) => <HeroContent era={era} />} />;
}
