import { Hero } from '../sections/Hero';
import { About } from '../sections/About';
import { WebChapter } from '../sections/WebChapter';
import { MobileChapter } from '../sections/MobileChapter';
import { StackMosaic } from '../sections/StackMosaic';
import { DevOps } from '../sections/DevOps';
import { Agents } from '../sections/Agents';
import { Approach } from '../sections/Approach';
import { Experience } from '../sections/Experience';
import { FeaturedProjects } from '../sections/FeaturedProjects';
import { Services } from '../sections/Services';
import { Contact } from '../sections/Contact';

/* The home page: one section per screen, in the order of docs/design-plan.md. */
export function HomePage() {
  return (
    <main id="top">
      <Hero />
      <About />
      <WebChapter />
      <MobileChapter />
      <StackMosaic />
      <DevOps />
      <Agents />
      <Approach />
      <Experience />
      <FeaturedProjects />
      <Services />
      <Contact />
    </main>
  );
}
