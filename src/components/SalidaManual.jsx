import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import { despensa } from '../lib/api';
import { conUnidad, normal } from '../lib/formato';
import { useAvisos } from './Avisos';

/** Sacar a mano: buscas, tocas lo que se ha gastado y ajustas cuánto. */
export default function SalidaManual({ productos, onCerrar, onHecho }) {
  const avisar = useAvisos();
  const [busca, setBusca] = useState('');
  const [elegidos, setElegidos] = useState({}); // id → cantidad
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const disponibles = useMemo(() => {
    const q = normal(busca);
    return productos
      .filter((p) => Number(p.cantidad) > 0)
      .filter((p) => !q || normal(p.nombre).includes(q));
  }, [productos, busca]);

  const ids = Object.keys(elegidos);

  function alternar(p) {
    setElegidos((e) => {
      const n = { ...e };
      if (n[p.id] !== undefined) delete n[p.id];
      else n[p.id] = Math.min(1, Number(p.cantidad));
      return n;
    });
  }

  async function guardar() {
    setEnviando(true);
    setError('');
    try {
      const r = await despensa.salida(ids.map((id) => ({ productoId: id, cantidad: Number(elegidos[id]) })));
      onHecho(r);
      avisar(r.length === 1 ? `Salida de ${r[0].nombre} apuntada` : `${r.length} salidas apuntadas`);
      onCerrar();
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <Hoja
      abierta
      onCerrar={onCerrar}
      ancho={520}
      titulo="Nueva salida"
      subtitulo="Lo que se ha gastado, se ha puesto malo o ya no está."
      pie={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCerrar}>Cancelar</button>
          <button type="button" className="btn btn--primary" onClick={guardar} disabled={enviando || ids.length === 0}>
            {enviando ? <span className="spinner" /> : ids.length > 1 ? `Sacar ${ids.length} productos` : 'Sacar'}
          </button>
        </>
      }
    >
      <div className="buscador">
        <Search aria-hidden="true" />
        <input className="input" placeholder="Buscar en la despensa" value={busca} onChange={(e) => setBusca(e.target.value)} autoFocus aria-label="Buscar" />
        {busca && <button type="button" className="icon-btn" onClick={() => setBusca('')} aria-label="Borrar búsqueda"><X /></button>}
      </div>
      {disponibles.length === 0 ? (
        <p className="hint" style={{ padding: '24px 0', textAlign: 'center' }}>
          {busca ? 'No hay nada con ese nombre que tenga stock.' : 'No tienes nada en la despensa todavía.'}
        </p>
      ) : (
        <ul className="lista-elegir">
          {disponibles.map((p) => {
            const marcado = elegidos[p.id] !== undefined;
            return (
              <li key={p.id} className={marcado ? 'is-marcado' : ''}>
                <label className="lista-elegir__fila">
                  <input type="checkbox" className="check" checked={marcado} onChange={() => alternar(p)} />
                  <span className="lista-elegir__nombre">{p.nombre}</span>
                  <span className="hint num">{conUnidad(p.cantidad, p.unidad)}</span>
                </label>
                {marcado && (
                  <div className="lista-elegir__cantidad">
                    <span className="hint">¿Cuánto sale?</span>
                    <Cantidad compacto valor={elegidos[p.id]} min={0.25} onCambio={(v) => setElegidos((e) => ({ ...e, [p.id]: typeof v === 'number' ? Math.min(v, Number(p.cantidad)) : v }))} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="error-text">{error}</p>}
    </Hoja>
  );
}
