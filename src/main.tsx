import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
// The server renders the check page before its lazy reader code has loaded.
import './pages/check-page.css';

const root = document.getElementById('root')!;

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Pre-rendered HTML (production build) → hydrate it in place.
// Empty container (dev server) → mount fresh.
// The one 404 page serves every address, whatever its language: replace it.
if (root.hasChildNodes() && !root.hasAttribute('data-missing')) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
