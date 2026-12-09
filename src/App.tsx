import { matchRoute } from './routes';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Nav } from './components/Nav';
import { Footer } from './sections/Footer';
import { IconSprite } from './components/TechIcon';
import { useKitRuntime } from './hooks/useKitRuntime';

/*
  The site is a set of prerendered pages; links between them are ordinary page loads, so the design kit's
  runtime (motion, UI fragments, moments, diagrams) starts once on each page's own DOM.
*/
export function App({ url }: { url: string }) {
  const route = matchRoute(url);
  useKitRuntime();
  const onHome = route.name === 'home';
  return (
    <>
      <Nav onHome={onHome} current={route.name === 'projects' || route.name === 'project' ? 'projects' : null} />
      {route.name === 'home' && <HomePage />}
      {route.name === 'projects' && <ProjectsPage />}
      {route.name === 'project' && <CaseStudyPage slug={route.slug} />}
      {route.name === 'privacy' && <PrivacyPage />}
      {route.name === 'notFound' && <NotFoundPage />}
      <Footer onHome={onHome} />
      {/* the product marks' sprite, on the pages that show marks (TechIcon) */}
      {(onHome || route.name === 'projects' || route.name === 'project') && <IconSprite />}
    </>
  );
}
