import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent benign Vite WebSocket HMR errors from showing as unhandled promise rejections or error overlays
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  if (
    reason &&
    (reason.message?.includes('WebSocket') ||
     String(reason).includes('WebSocket') ||
     reason.message?.includes('vite') ||
     String(reason).includes('vite'))
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
});

window.addEventListener('error', (event) => {
  if (
    event.message?.includes('WebSocket') ||
    event.message?.includes('failed to connect') ||
    String(event.error)?.includes('WebSocket')
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

