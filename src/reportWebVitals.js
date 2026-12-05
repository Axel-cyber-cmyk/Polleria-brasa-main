import { apiRequest } from './services/api';

const reportWebVitals = (onPerfEntry) => {
  if (typeof onPerfEntry !== 'function') return;

  const registrarMetrica = (metric) => {
    onPerfEntry(metric);

    apiRequest('metricas', {
      method: 'POST',
      data: {
        nombre: metric.name,
        valor: metric.value,
        calificacion: metric.rating,
        ruta: window.location.pathname
      }
    }).catch((fallo) => {
      if (process.env.NODE_ENV === 'development') {
        console.warn('No se pudo guardar la métrica.', fallo);
      }
    });
  };

  import('web-vitals')
    .then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
      onCLS(registrarMetrica);
      onFCP(registrarMetrica);
      onINP(registrarMetrica);
      onLCP(registrarMetrica);
      onTTFB(registrarMetrica);
    })
    .catch((fallo) => {
      if (process.env.NODE_ENV === 'development') {
        console.error('No se pudieron cargar las métricas Web Vitals.', fallo);
      }
    });
};

export default reportWebVitals;