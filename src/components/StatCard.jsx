import { memo } from 'react';

function StatCard({ etiqueta, valor, detalle, icono, tono = 'rojo' }) {
  return (
    <article className={`stat-card stat-card--${tono}`}>
      <div className="stat-card__cabecera">
        <span className="stat-card__etiqueta">{etiqueta}</span>
        <span className="stat-card__icono" aria-hidden="true">
          <i className={`bi ${icono}`} />
        </span>
      </div>
      <strong className="stat-card__valor">{valor}</strong>
      <span className="stat-card__detalle">{detalle}</span>
    </article>
  );
}

export default memo(StatCard);
