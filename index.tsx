
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import StreamOverlayPage from './pages/StreamOverlayPage';
import TonyIoPage from './pages/TonyIoPage';
import { ErrorBoundary } from './components/ErrorBoundary';

// Global guard for extension-injected script errors (MetaMask, Phantom, etc.)
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const msg = (event?.reason?.message || String(event?.reason) || '').toLowerCase();
    if (msg.includes('metamask') || msg.includes('failed to connect') || msg.includes('ethereum') || msg.includes('extension')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      console.warn('Suppressed browser extension unhandled promise:', event.reason);
    }
  });
}

/**
 * DevFolio OS Bootstrap sequence
 * Sanitized to prevent illegal syntax injections
 */
async function bootstrap() {
  const polyfill = { env: {} };
  (window as any).process = (window as any).process || polyfill;
  // @ts-ignore
  globalThis.process = (window as any).process;

  try {
    const response = await fetch('/metadata.json');
    if (response.ok) {
      const metadata = await response.json();
      if (metadata.env) {
        window.process.env = { ...window.process.env, ...metadata.env };
      }
    }
  } catch (error) {
    console.warn("System: Environment signal lost. Proceeding with defaults.");
  }

  const rootEl = document.getElementById('root');
  if (!rootEl) throw new Error("CRITICAL: Root mount point not found.");

  const isOverlayMode =
    typeof window !== 'undefined' && window.location.hash.startsWith('#/stream-overlay');
  const isTonyIoMode =
    typeof window !== 'undefined' &&
    (window.location.hash.startsWith('#/tony-io') ||
      window.location.hostname.toLowerCase().includes('tonyio') ||
      window.location.hostname.toLowerCase().includes('tony-io'));

  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        {isOverlayMode ? (
          <StreamOverlayPage />
        ) : isTonyIoMode ? (
          <TonyIoPage standalone />
        ) : (
          <App />
        )}
      </ErrorBoundary>
    </React.StrictMode>
  );
}

bootstrap().catch(err => {
  console.error("BOOT_FAILURE:", err);
});
