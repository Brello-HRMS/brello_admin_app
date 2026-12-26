import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '../assets/styles/index.scss';
import { installErrorReporter } from '../utils/errorReporter';

import App from './App.tsx';

installErrorReporter();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
