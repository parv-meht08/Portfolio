import Hero from '../components/hero/Hero.jsx';
import About from '../components/sections/About.jsx';
import Connect from '../components/sections/Connect.jsx';
import Projects from '../components/sections/Projects.jsx';
import Skills from '../components/sections/Skills.jsx';
import Timeline from '../components/sections/Timeline.jsx';

export default function Home() {
  return (
    <>
      <Hero />
      <main id="content" tabIndex={-1}>
        <About />
        <Skills />
        <Projects />
        <Timeline />
        <Connect />
      </main>
    </>
  );
}
