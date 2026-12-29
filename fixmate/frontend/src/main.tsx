import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ButtonEffects } from './components/ui/ButtonEffects';
import './index.css';
import './button-system.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ButtonEffects />
    <App />
  </React.StrictMode>
);
