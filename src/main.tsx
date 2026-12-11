import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const contenedorRaiz = document.getElementById('root');

if (!contenedorRaiz) {
  throw new Error('No se encontró el elemento #root en index.html.');
}

createRoot(contenedorRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>
);
