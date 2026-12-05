import './Economia.css';
function Economia() {
  return (
    <div className="pagina-economia">
      <section className="titulo-economia">
        <h1>Economía</h1>
        <p>Resumen económico del restaurante</p>
      </section>

      <section className="economia-aviso">
        <p>
          Aquí podrás consultar los ingresos y gastos del restaurante.
        </p>
        <small>
          Aún no hay datos económicos registrados.
        </small>
      </section>
    </div>
  );
}

export default Economia;