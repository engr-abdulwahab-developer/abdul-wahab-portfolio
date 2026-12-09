import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { App } from './App';
import { matchRoute, PATHS } from './routes';
import { headFor, type Head } from './lib/seo';

/*
  The prerender's entry (scripts/prerender.mjs): every route to static HTML, with its head. The client
  hydrates the same tree (src/main.tsx); nothing here reads the clock, the window or Math.random, so the
  two always agree.
*/
export { PATHS };
export const NOT_FOUND_PATH = '/404/';

export async function render(url: string, siteUrl: string): Promise<{ html: string; head: Head; route: string }> {
  const route = matchRoute(url);
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App url={url} />
    </StrictMode>,
  );
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  return { html: Buffer.concat(chunks).toString('utf8'), head: headFor(route, url, siteUrl), route: route.name };
}
