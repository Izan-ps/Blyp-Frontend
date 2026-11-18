import { lazy, Suspense, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import { despensa } from '../lib/api';
import { conUnidad } from '../lib/formato';
import { useAvisos } from './Avisos';

// La librería del escáner pesa: solo se descarga al abrir la cámara
const Escaner = lazy(() => import('./Escaner'));

/**
 * Escanear y confirmar. Tras cada producto vuelve a escanear, para poder
 * vaciar la bolsa de la compra (o ir sacando cosas) sin cerrar la ventana.
 * modo: 'entrada' | 'salida'
 */
export default function FlujoEscaner({ modo, productos, onCerrar, onHecho }) {
  const avisar = useAvisos();
  const [fase, setFase] = useState('escaneando'); // escaneando | buscando | confirmar
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [productoId, setProductoId] = useState(null);
  const [desconocido, setDesconocido] = useState(false);
  const [cant, setCant] = useState(1);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [contador, setContador] = useState(0);

  const esEntrada = modo === 'entrada';
  const producto = productos.find((p) => p.id === productoId);

  async function alLeer(c) {
    setCodigo(c);
    setFase('buscando');
    setError('');
    try {
      const r = await despensa.codigo(c);
      setNombre(r.nombre);
      setProductoId(r.productoId);
      setDesconocido(false);
    } catch (e) {
      if (e.estado !== 404) setError(e.message);
      setNombre('');
      setProductoId(null);
      setDesconocido(true);
    }
    setCant(1);
    setFase('confirmar');
  }

  function otraVez() {
    setFase('escaneando');
    setNombre('');
    setProductoId(null);
    setError('');
  }

  async function confirmar(e) {
    e.preventDefault();
    const n = Number(cant);
    if (!nombre.trim() || !(n > 0)) return;
    setEnviando(true);
    setError('');
    try {
      const actualizados = esEntrada
        ? await despensa.entrada([{ nombre: nombre.trim(), cantidad: n, codigoBarras: codigo }], 'CODIGO')
        : await despensa.salida([{ productoId, nombre: nombre.trim(), cantidad: n }], 'CODIGO');
      const p = actualizados[0];
      onHecho(actualizados);
      setContador((x) => x + 1);
      avisar(`${p.nombre}: ${esEntrada ? '+' : '−'}${conUnidad(n, p.unidad)} · quedan ${conUnidad(p.cantidad, p.unidad)}`);
      otraVez();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  const sinStock = !esEntrada && (!productoId || (producto && Number(producto.cantidad) <= 0));

  return (
    <Hoja
      abierta
      onCerrar={onCerrar}
      titulo={esEntrada ? 'Escanear entrada' : 'Escanear salida'}
      subtitulo={contador > 0 ? `${contador} ${contador === 1 ? 'producto registrado' : 'productos registrados'}` : (esEntrada ? 'Lo que acabas de comprar o te han traído.' : 'Lo que se ha gastado o has tirado.')}
      pie={fase === 'confirmar' ? (
        <>
          <button type="button" className="btn btn--ghost" onClick={otraVez}><RotateCcw /> Otro código</button>
          <button type="submit" form="form-escaner" className="btn btn--primary" disabled={enviando || !nombre.trim() || sinStock}>
            {enviando ? <span className="spinner" /> : esEntrada ? 'Añadir a la despensa' : 'Sacar de la despensa'}
          </button>
        </>
      ) : (
        <button type="button" className="btn btn--secondary" onClick={onCerrar}>{contador > 0 ? 'Terminar' : 'Cancelar'}</button>
      )}
    >
      {fase === 'escaneando' && (
        <Suspense fallback={<div className="cargando-bloque"><span className="spinner" /> Abriendo la cámara…</div>}>
          <Escaner onCodigo={alLeer} />
        </Suspense>
      )}

      {fase === 'buscando' && (
        <div className="cargando-bloque"><span className="spinner" /> Buscando el producto…</div>
      )}

      {fase === 'confirmar' && (
        <form id="form-escaner" onSubmit={confirmar} className="form-escaner">
          <p className="codigo-leido num">{codigo}</p>
          {desconocido && esEntrada && (
            <p className="aviso-linea">No conocemos este código. Ponle nombre y la próxima vez lo reconoceremos.</p>
          )}
          {!esEntrada && !productoId && (
            <p className="aviso-linea">Este código no está asociado a nada de tu despensa. Sácalo a mano desde la lista.</p>
          )}
          {esEntrada || productoId ? (
            <>
              <div className="field">
                <label className="label" htmlFor="esc-nombre">Producto</label>
                <input
                  id="esc-nombre"
                  className="input"
                  list="nombres-despensa"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  readOnly={!esEntrada}
                  autoFocus={desconocido}
                  maxLength={255}
                />
                <datalist id="nombres-despensa">
                  {productos.map((p) => <option key={p.id} value={p.nombre} />)}
                </datalist>
                {producto && (
                  <span className="hint">En la despensa: {conUnidad(producto.cantidad, producto.unidad)}</span>
                )}
              </div>
              <div className="field">
                <span className="label">Cantidad</span>
                <Cantidad valor={cant} onCambio={setCant} min={1} />
              </div>
            </>
          ) : null}
          {error && <p className="error-text">{error}</p>}
        </form>
      )}
    </Hoja>
  );
}
