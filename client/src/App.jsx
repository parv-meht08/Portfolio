import { Route, Routes } from 'react-router';
import { PageTransitionProvider } from './components/ui/PageTransition.jsx';
import ScrollManager from './components/ui/ScrollManager.jsx';
import SmoothScroll from './components/ui/SmoothScroll.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import ProjectPage from './pages/ProjectPage.jsx';

export default function App() {
  return (
    <PageTransitionProvider>
      <SmoothScroll />
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </PageTransitionProvider>
  );
}
