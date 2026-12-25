import Hero from '../components/hero/Hero.jsx';
import About from '../components/sections/About.jsx';
import Connect from '../components/sections/Connect.jsx';
import Projects from '../components/sections/Projects.jsx';
import Skills from '../components/sections/Skills.jsx';
import Timeline from '../components/sections/Timeline.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Home() {
  usePageTitle();
  return (
    <>
      <Hero />
      <main>
        <About />
        <Skills />
        <Projects />
        <Timeline />
        <Connect />
      </main>
    </>
  );
}
