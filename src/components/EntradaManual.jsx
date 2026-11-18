import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import { despensa } from '../lib/api';
import { UNIDADES, normal } from '../lib/formato';
import { useAvisos } from './Avisos';

let siguienteId = 1;
const lineaVacia = () => ({ id: siguienteId++, nombre: '', cantidad: 1, unidad: '' });

/** Apuntar a mano una o varias entradas. Si el producto ya existe, se suma. */
export default function EntradaManual({ productos, inicial, onCerrar, onHecho }) {
  const avisar = useAvisos();
  const [lineas, setLineas] = useState(() => [inicial ? { ...lineaVacia(), nombre: inicial } : lineaVacia()]);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const existente = (nombre) => productos.find((p) => normal(p.nombre) === normal(nombre));
  const cambiar = (id, campos) => setLineas((ls) => ls.map((l) => (l.id === id ? { ...l, ...campos } : l)));
  const validas = lineas.filter((l) => l.nombre.trim() && Number(l.cantidad) > 0);

  async function guardar(e) {
    e.preventDefault();
    if (validas.length === 0) return;
    setEnviando(true);
    setError('');
    try {
      const r = await despensa.entrada(validas.map((l) => ({
        nombre: l.nombre.trim(),
        cantidad: Number(l.cantidad),
        unidad: l.unidad || undefined,
      })));
      onHecho(r);
      avisar(validas.length === 1 ? `Añadido a la despensa: ${r[0].nombre}` : `${validas.length} productos añadidos`);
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
      ancho={560}
      titulo="Nueva entrada"
      subtitulo="Lo que entra en casa. Si ya lo tenías, se suma a lo que hay."
      pie={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCerrar}>Cancelar</button>
          <button type="submit" form="form-entrada" className="btn btn--primary" disabled={enviando || validas.length === 0}>
            {enviando ? <span className="spinner" /> : validas.length > 1 ? `Guardar ${validas.length}` : 'Guardar'}
          </button>
        </>
      }
    >
      <form id="form-entrada" onSubmit={guardar} className="lineas-form">
        <datalist id="nombres-entrada">
          {productos.map((p) => <option key={p.id} value={p.nombre} />)}
        </datalist>
        {lineas.map((l, i) => {
          const ya = l.nombre.trim() ? existente(l.nombre) : null;
          return (
            <div key={l.id} className="linea-form">
              <div className="linea-form__nombre">
                <label className="sr-only" htmlFor={`ent-${l.id}`}>Producto</label>
                <input
                  id={`ent-${l.id}`}
                  className="input"
                  placeholder={i === 0 ? 'Ej.: Leche' : 'Otro producto'}
                  list="nombres-entrada"
                  value={l.nombre}
                  autoFocus={i === lineas.length - 1}
                  maxLength={255}
                  enterKeyHint="next"
                  aria-label={lineas.length > 1 ? `Producto de la línea ${i + 1}` : undefined}
                  // Intro (o «Ir» en el móvil) no guarda a medias: crea la siguiente línea o salta a ella.
                  // Con el nombre vacío en la última línea, sí guarda lo que haya.
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                    const ultima = i === lineas.length - 1;
                    if (ultima && !l.nombre.trim()) return;
                    e.preventDefault();
                    if (ultima) setLineas((ls) => [...ls, lineaVacia()]);
                    else document.getElementById(`ent-${lineas[i + 1].id}`)?.focus();
                  }}
                  onChange={(e) => {
                    const p = existente(e.target.value);
                    cambiar(l.id, { nombre: e.target.value, unidad: p?.unidad ?? l.unidad });
                  }}
                />
                <span className="hint">
                  {ya ? `Tienes ${String(ya.cantidad).replace('.', ',')}${ya.unidad && ya.unidad !== 'ud' ? ` ${ya.unidad}` : ''}` : l.nombre.trim() ? 'Producto nuevo' : ' '}
                </span>
              </div>
              <Cantidad compacto valor={l.cantidad} min={0.25} etiqueta={l.nombre.trim() ? `Cantidad de ${l.nombre.trim()}` : `Cantidad de la línea ${i + 1}`} onCambio={(v) => cambiar(l.id, { cantidad: v })} />
              <select
                className="select linea-form__unidad"
                aria-label="Unidad"
                value={l.unidad}
                onChange={(e) => cambiar(l.id, { unidad: e.target.value })}
                disabled={!!ya?.unidad}
              >
                <option value="">ud</option>
                {UNIDADES.filter((u) => u !== 'ud').map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              {lineas.length > 1 && (
                <button type="button" className="icon-btn" aria-label={l.nombre.trim() ? `Quitar ${l.nombre.trim()}` : `Quitar línea ${i + 1}`} onClick={() => setLineas((ls) => ls.filter((x) => x.id !== l.id))}>
                  <X />
                </button>
              )}
            </div>
          );
        })}
        <button type="button" className="btn btn--ghost btn--sm linea-form__mas" onClick={() => setLineas((ls) => [...ls, lineaVacia()])}>
          <Plus /> Otra línea
        </button>
        {error && <p className="error-text">{error}</p>}
      </form>
    </Hoja>
  );
}
