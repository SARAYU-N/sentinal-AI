import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0f1c2d',
            color: '#e8eaf6',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            fontSize: '14px',
          },
          error: { iconTheme: { primary: '#ff2d55', secondary: '#e8eaf6' } },
          success: { iconTheme: { primary: '#00c48c', secondary: '#e8eaf6' } },
          duration: 4000,
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
