import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import WebRouter from './web/WebRouter.jsx';
import './web/styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WebRouter />
  </StrictMode>,
);
