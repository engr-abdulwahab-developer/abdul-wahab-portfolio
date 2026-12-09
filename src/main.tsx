import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './styles/index.css';

const root = document.getElementById('root')!;
const url = window.location.pathname + window.location.search;
const app = (
  <StrictMode>
    <App url={url} />
  </StrictMode>
);

// Every route ships prerendered HTML (scripts/prerender.mjs); the dev server serves the empty shell.
if (root.firstElementChild) {
  hydrateRoot(root, app, {
    onRecoverableError(error) {
      console.error('hydration:', error);
    },
  });
} else {
  createRoot(root).render(app);
}
