import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import WebRouter from './web/WebRouter.jsx';
import './web/styles.css';

import { captureQrAttribution } from './web/data/qrAttribution.js';
captureQrAttribution();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WebRouter />
  </StrictMode>,
);
