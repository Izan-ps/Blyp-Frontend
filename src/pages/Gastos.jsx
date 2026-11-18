import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cabecera } from '../components/Marco';
import Vacio from '../components/Vacio';
import { pro } from '../lib/api';
import { precio } from '../lib/formato';

const fechaCorta = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });

function Barras({ filas, clave }) {
  const max = Math.max(1, ...filas.map((f) => Number(f.total)));
  return (
    <ol className="ranking">
      {filas.map((f) => (
        <li key={f[clave]}>
          <span>{f[clave]}</span>
          <span className="num" style={{ color: 'var(--ink-2)' }}>{precio(f.total)}</span>
          <span className="ranking__barra ranking__barra--gasto"><span style={{ width: `${(Number(f.total) / max) * 100}%` }} /></span>
        </li>
      ))}
    </ol>
  );
}

export default function Gastos() {
  const [periodo, setPeriodo] = useState('mes');
  const [cargado, setCargado] = useState({ periodo: null, datos: null });
  const [error, setError] = useState('');
  const datos = cargado.periodo === periodo ? cargado.datos : null;

  const cargar = useCallback(() => {
    pro.gastos(periodo)
      .then((d) => { setCargado({ periodo, datos: d }); setError(''); })
      .catch((e) => setError(e.message));
  }, [periodo]);
  useEffect(() => { cargar(); }, [cargar]);

  const total = Number(datos?.total ?? 0);
  const anterior = Number(datos?.anterior ?? 0);
  const cambio = anterior > 0 ? Math.round(((total - anterior) / anterior) * 100) : null;
  const nombrePeriodo = periodo === 'mes' ? 'este mes' : 'este año';
  const nombreAnterior = periodo === 'mes' ? 'el mes pasado por estas fechas' : 'el año pasado por estas fechas';

  return (
    <>
      <Cabecera
        titulo="Gastos"
        descripcion="Lo que gastas en comida, sacado de los tickets que lees."
        acciones={
          <div className="segmentos" role="group" aria-label="Periodo">
            <button type="button" aria-pressed={periodo === 'mes'} onClick={() => setPeriodo('mes')}>Este mes</button>
            <button type="button" aria-pressed={periodo === 'año'} onClick={() => setPeriodo('año')}>Este año</button>
          </div>
        }
      />

      {error && (
        <div className="error-bloque">
          <span>{error}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={cargar}>Reintentar</button>
        </div>
      )}

      {!datos && !error && <div className="skeleton" style={{ height: 120, borderRadius: 12 }} />}

      {datos && datos.numTickets === 0 && (
        <Vacio titulo={`Sin tickets ${nombrePeriodo}`} accion={<Link to="/despensa" className="btn btn--secondary">Leer un ticket</Link>}>
          Los gastos salen de los tickets que lees desde la despensa (Entrada → Leer un ticket).
        </Vacio>
      )}

      {datos && datos.numTickets > 0 && (
        <>
          <section className="gasto-total">
            <div>
              <p className="gasto-total__etiqueta">Total {nombrePeriodo}</p>
              <p className="gasto-total__cifra num">{precio(total)}</p>
            </div>
            <div className="gasto-total__datos">
              <p><strong className="num">{datos.numTickets}</strong> {datos.numTickets === 1 ? 'ticket' : 'tickets'}</p>
              {cambio !== null && (
                <p className={cambio > 0 ? 'sube' : 'baja'}>
                  <strong className="num">{cambio > 0 ? '+' : ''}{cambio} %</strong> que {nombreAnterior}
                </p>
              )}
            </div>
          </section>

          <div className="gastos-rejilla">
            <div className="panel">
              <h2 className="panel__titulo">Por categoría</h2>
              <Barras filas={datos.categorias} clave="categoria" />
            </div>
            <div className="panel">
              <h2 className="panel__titulo">Por tienda</h2>
              <Barras filas={datos.tiendas} clave="tienda" />
            </div>
          </div>

          <section className="seccion-compra">
            <div className="seccion-compra__cabecera"><h2>Últimos tickets</h2></div>
            <div className="tabla">
              {datos.tickets.map((t) => (
                <div key={t.id} className="mov" style={{ gridTemplateColumns: '72px minmax(0,1fr) auto' }}>
                  <span className="mov__hora">{fechaCorta.format(new Date(t.fecha))}</span>
                  <span className="mov__nombre">{t.tienda || 'Sin tienda'}</span>
                  <strong className="num">{precio(t.total)}</strong>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
