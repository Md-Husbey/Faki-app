import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './index.css';
import App from './App';
import { ToastProvider } from './store/ToastContext';
import { DataProvider } from './store/DataContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LangProvider } from './i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
    <ErrorBoundary>
      {/* HashRouter: deep links work on GitHub Pages without server rewrites. */}
      <HashRouter>
        <ToastProvider>
          <DataProvider>
            <App />
          </DataProvider>
        </ToastProvider>
      </HashRouter>
    </ErrorBoundary>
    </LangProvider>
  </StrictMode>,
);
