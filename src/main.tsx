import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/roboto';
import '@fontsource-variable/roboto-mono';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App';
import { reloadOnPreloadError } from './errors/loadErrors';

// A deploy replaces the files a page loads as it goes (the workspace, each demo); one reload picks up the new ones
reloadOnPreloadError();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
