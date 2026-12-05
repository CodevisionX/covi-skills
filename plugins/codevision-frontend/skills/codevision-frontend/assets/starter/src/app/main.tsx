import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/global.css';
import './styles/product.css';
import { App } from './App';
import { ThemeProvider } from './theme/ThemeProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider storageKey="__STORAGE_KEY__">
      <App />
    </ThemeProvider>
  </StrictMode>,
);
