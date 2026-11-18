import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import { despensa, movimientos } from '../lib/api';
import { CATEGORIAS, UNIDADES, conUnidad, horaDe, nombreDia } from '../lib/formato';
import { useAvisos } from './Avisos';

const ORIGEN = { MANUAL: 'a mano', CODIGO: 'escaneado', TICKET: 'ticket', COMPRA: 'compra', AJUSTE: 'corrección' };

/** Ficha del producto: cuándo debe ir a la lista, corregir el stock e historial. */
export default function DetalleProducto({ producto, onCerrar, onGuardado, onEliminado }) {
  const avisar = useAvisos();
  const [f, setF] = useState(() => ({
    nombre: producto.nombre,
    categoria: producto.categoria ?? '',
    unidad: producto.unidad ?? '',
    cantidad: Number(producto.cantidad),
    stockMinimo: producto.stockMinimo ?? 0,
    stockIdeal: producto.stockIdeal ?? '',
    autoCompra: producto.autoCompra,
  }));
  const [historial, setHistorial] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);

  useEffect(() => {
    movimientos.listar(90)
      .then((ms) => setHistorial(ms.filter((m) => m.productoId === producto.id).slice(0, 8)))
      .catch(() => setHistorial([]));
  }, [producto.id]);

  const cambiar = (campos) => setF((x) => ({ ...x, ...campos }));
  const minimo = Number(f.stockMinimo) || 0;
  const ideal = Number(f.stockIdeal) > minimo ? Number(f.stockIdeal) : minimo + 1;
  const u = f.unidad || 'ud';

  async function guardar(e) {
    e.preventDefault();
    if (!f.nombre.trim()) { setError('El nombre no puede quedar vacío.'); return; }
    setGuardando(true);
    setError('');
    try {
      const r = await despensa.editar(producto.id, {
        nombre: f.nombre.trim(),
        categoria: f.categoria,
        unidad: f.unidad,
        cantidad: Number(f.cantidad),
        stockMinimo: minimo,
        stockIdeal: Number(f.stockIdeal) || 0,
        autoCompra: f.autoCompra,
      });
      onGuardado(r);
      avisar('Cambios guardados');
      onCerrar();
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  async function borrar() {
    try {
      await despensa.eliminar(producto.id);
      onEliminado(producto.id);
      avisar(`${producto.nombre} eliminado. El historial se conserva.`);
      onCerrar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Hoja
      abierta
      onCerrar={onCerrar}
      ancho={540}
      titulo={producto.nombre}
      subtitulo={`Ahora tienes ${conUnidad(producto.cantidad, producto.unidad)}`}
      pie={confirmarBorrado ? (
        <>
          <span className="pie-pregunta">¿Eliminar {producto.nombre}?</span>
          <button type="button" className="btn btn--ghost" onClick={() => setConfirmarBorrado(false)}>No</button>
          <button type="button" className="btn btn--danger" onClick={borrar}>Sí, eliminar</button>
        </>
      ) : (
        <>
          <button type="button" className="btn btn--ghost btn-borrar" onClick={() => setConfirmarBorrado(true)}>
            <Trash2 /> Eliminar
          </button>
          <button type="submit" form="form-producto" className="btn btn--primary" disabled={guardando}>
            {guardando ? <span className="spinner" /> : 'Guardar'}
          </button>
        </>
      )}
    >
      <form id="form-producto" onSubmit={guardar} className="form-producto">
        <section className="bloque">
          <div className="field">
            <label className="label" htmlFor="p-nombre">Nombre</label>
            <input id="p-nombre" className="input" value={f.nombre} maxLength={255} onChange={(e) => cambiar({ nombre: e.target.value })} />
          </div>
          <div className="dos-columnas">
            <div className="field">
              <label className="label" htmlFor="p-cat">Categoría</label>
              <input id="p-cat" className="input" list="categorias" value={f.categoria} maxLength={100} placeholder="Sin categoría" onChange={(e) => cambiar({ categoria: e.target.value })} />
              <datalist id="categorias">{CATEGORIAS.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="field">
              <label className="label" htmlFor="p-unidad">Unidad</label>
              <select id="p-unidad" className="select" value={f.unidad} onChange={(e) => cambiar({ unidad: e.target.value })}>
                <option value="">ud</option>
                {UNIDADES.filter((x) => x !== 'ud').map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <span className="label">Cantidad en casa</span>
            <Cantidad valor={f.cantidad} min={0} onCambio={(v) => cambiar({ cantidad: v })} />
            <span className="hint">Si no cuadra con lo que hay, corrígelo aquí. Quedará apuntado como corrección.</span>
          </div>
        </section>

        <section className="bloque">
          <div className="bloque__titulo">
            <h3>Lista de la compra</h3>
            <label className="switch-fila">
              <span>Automática</span>
              <input type="checkbox" className="switch" checked={f.autoCompra} onChange={(e) => cambiar({ autoCompra: e.target.checked })} />
            </label>
          </div>
          {f.autoCompra ? (
            <>
              <div className="dos-columnas">
                <div className="field">
                  <span className="label">Avisar cuando queden</span>
                  <Cantidad valor={f.stockMinimo} min={0} onCambio={(v) => cambiar({ stockMinimo: v })} etiqueta="Mínimo" />
                </div>
                <div className="field">
                  <span className="label">Comprar hasta tener</span>
                  <Cantidad valor={f.stockIdeal === '' ? ideal : f.stockIdeal} min={0} onCambio={(v) => cambiar({ stockIdeal: v })} etiqueta="Ideal" />
                </div>
              </div>
              <p className="explicacion">
                {minimo === 0
                  ? <>Cuando se acabe, entrará en la lista para comprar <strong>{conUnidad(ideal, u)}</strong>.</>
                  : <>Cuando queden <strong>{conUnidad(minimo, u)}</strong> o menos, entrará en la lista para volver a tener <strong>{conUnidad(ideal, u)}</strong>.</>}
              </p>
            </>
          ) : (
            <p className="explicacion">No entrará solo en la lista. Puedes añadirlo a mano cuando quieras.</p>
          )}
        </section>

        <section className="bloque">
          <h3 className="bloque__titulo">Últimos movimientos</h3>
          {historial === null ? (
            <div className="skeleton" style={{ height: 64 }} />
          ) : historial.length === 0 ? (
            <p className="hint">Sin movimientos en los últimos 90 días.</p>
          ) : (
            <ul className="mini-historial">
              {historial.map((m) => (
                <li key={m.id}>
                  <span className={`signo signo--${m.tipo.toLowerCase()}`}>
                    {m.tipo === 'ENTRADA' ? '+' : m.tipo === 'SALIDA' ? '−' : Number(m.cantidad) > 0 ? '+' : '−'}
                    {String(Math.abs(Number(m.cantidad))).replace('.', ',')}
                  </span>
                  <span>{ORIGEN[m.origen]}</span>
                  <span className="hint">{nombreDia(m.fecha)}, {horaDe(m.fecha)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        {error && <p className="error-text">{error}</p>}
      </form>
    </Hoja>
  );
}
