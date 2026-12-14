import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './App';
import { PrefsProvider } from './lib/prefs';
import { AuthProvider } from './lib/session';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrefsProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </PrefsProvider>
  </StrictMode>,
);
