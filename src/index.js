import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { GanadoresProvider } from './context/GanadoresContext';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <GanadoresProvider>
      <App />
    </GanadoresProvider>
  </React.StrictMode>
);

reportWebVitals((metric) => {
  if (process.env.NODE_ENV === 'development') {
    console.info(
      `[Web Vitals] ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`
    );
  }
});