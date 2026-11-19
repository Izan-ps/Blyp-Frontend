import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, FileUp, RotateCcw } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import { despensa, tickets } from '../lib/api';
import { precio } from '../lib/formato';
import { useAvisos } from './Avisos';

/** Reduce la foto antes de enviarla: los tickets se leen igual de bien y la subida es mucho más rápida. */
function comprimir(dataUrl, maxPx = 1600) {
  if (!dataUrl.startsWith('data:image/')) return Promise.resolve(dataUrl);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, maxPx / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * r);
      c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function leerArchivo(archivo) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(archivo);
  });
}

/** Foto o PDF del ticket → revisar lo detectado → entra en la despensa. */
export default function LectorTicket({ productos, onCerrar, onHecho }) {
  const avisar = useAvisos();
  const inputFoto = useRef(null);
  const inputArchivo = useRef(null);
  const [fase, setFase] = useState('elegir'); // elegir | leyendo | revisar
  const [vista, setVista] = useState(null);
  const [lineas, setLineas] = useState([]);
  const [tienda, setTienda] = useState('');
  const [uso, setUso] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    tickets.uso().then(setUso).catch(() => {});
  }, []);

  const agotado = uso && uso.usados >= uso.limite;

  async function alElegir(archivo) {
    if (!archivo) return;
    setError('');
    if (archivo.size > 12 * 1024 * 1024) {
      setError('El archivo pesa demasiado. Prueba con una foto más ligera.');
      return;
    }
    try {
      const dataUrl = await leerArchivo(archivo);
      setVista(archivo.type === 'application/pdf' ? 'pdf' : dataUrl);
      setFase('leyendo');
      const r = await tickets.analizar(await comprimir(dataUrl));
      const items = (r.items ?? []).map((p, i) => ({
        id: i,
        incluir: true,
        nombre: p.nombre ?? '',
        cantidad: Math.max(1, Number(p.cantidad) || 1),
        precioUnidad: p.precio_unidad ?? null,
        categoria: p.categoria ?? null,
      }));
      setLineas(items);
      setTienda(r.tienda ?? '');
      setFase('revisar');
      if (items.length === 0) setError('No hemos encontrado alimentos en el ticket. Prueba con una foto más nítida.');
    } catch (e) {
      setError(e.message);
      setFase('elegir');
    }
  }

  const cambiar = (id, campos) => setLineas((ls) => ls.map((l) => (l.id === id ? { ...l, ...campos } : l)));
  const elegidas = lineas.filter((l) => l.incluir && l.nombre.trim() && Number(l.cantidad) > 0);
  const total = elegidas.reduce((s, l) => s + (Number(l.precioUnidad) || 0) * Number(l.cantidad), 0);

  async function confirmar() {
    setEnviando(true);
    setError('');
    try {
      const actualizados = await despensa.entrada(
        elegidas.map((l) => ({
          nombre: l.nombre.trim(),
          cantidad: Number(l.cantidad),
          categoria: l.categoria || undefined,
          precioUnidad: l.precioUnidad ?? undefined,
        })),
        'TICKET',
        tienda.trim() || undefined,
      );
      onHecho(actualizados);
      avisar(`${elegidas.length} ${elegidas.length === 1 ? 'producto añadido' : 'productos añadidos'} desde el ticket`);
      onCerrar();
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <Hoja
      abierta
      onCerrar={onCerrar}
      ancho={560}
      titulo="Leer un ticket"
      subtitulo={fase === 'revisar' ? 'Revisa lo que hemos leído antes de guardarlo.' : 'Haz una foto al ticket de la compra y añadimos los alimentos de golpe.'}
      pie={fase === 'revisar' ? (
        <>
          <button type="button" className="btn btn--ghost" onClick={() => { setFase('elegir'); setLineas([]); setError(''); }}>
            <RotateCcw /> Otro ticket
          </button>
          <button type="button" className="btn btn--primary" onClick={confirmar} disabled={enviando || elegidas.length === 0}>
            {enviando ? <span className="spinner" /> : `Añadir ${elegidas.length} a la despensa`}
          </button>
        </>
      ) : null}
    >
      <datalist id="nombres-ticket">
        {productos.map((p) => <option key={p.id} value={p.nombre} />)}
      </datalist>

      {fase === 'elegir' && (
        <div className="ticket-elegir">
          <input ref={inputFoto} type="file" accept="image/*" capture="environment" hidden onChange={(e) => alElegir(e.target.files?.[0])} />
          <input ref={inputArchivo} type="file" accept="image/*,application/pdf" hidden onChange={(e) => alElegir(e.target.files?.[0])} />
          <button type="button" className="opcion" onClick={() => inputFoto.current?.click()} disabled={agotado}>
            <Camera aria-hidden="true" />
            <span><strong>Hacer una foto</strong><small>Con el ticket estirado y buena luz.</small></span>
          </button>
          <button type="button" className="opcion" onClick={() => inputArchivo.current?.click()} disabled={agotado}>
            <FileUp aria-hidden="true" />
            <span><strong>Subir foto o PDF</strong><small>Sirve el ticket digital del súper.</small></span>
          </button>
          {uso && (
            <p className={`hint ${agotado ? 'error-text' : ''}`}>
              {agotado
                ? `Has usado los ${uso.limite} tickets de este mes. El día 1 vuelves a tenerlos.`
                : `Te quedan ${uso.limite - uso.usados} de ${uso.limite} tickets este mes.`}
            </p>
          )}
          {uso && !uso.pro && (
            <p className="hint">Con <Link to="/pro">Blyp Pro</Link> tienes más tickets al mes, gastos y recetas.</p>
          )}
          <p className="hint">
            Solo cuenta si lo guardas: si la lectura sale mal, no gastas ningún ticket.
            La foto la lee una IA (Groq, en EE. UU.) y no se guarda; si salen los números de tu tarjeta, tápalos.
            Más en la <Link to="/privacidad">política de privacidad</Link>.
          </p>
          {error && <p className="error-text">{error}</p>}
        </div>
      )}

      {fase === 'leyendo' && (
        <div className="ticket-leyendo">
          {vista && vista !== 'pdf' ? <img src={vista} alt="" /> : <div className="ticket-leyendo__pdf">PDF</div>}
          <div className="ticket-leyendo__estado"><span className="spinner" /> Leyendo el ticket… suele tardar unos segundos.</div>
        </div>
      )}

      {fase === 'revisar' && (
        <div className="ticket-revisar">
          <div className="field">
            <label className="label" htmlFor="ticket-tienda">Tienda</label>
            <input id="ticket-tienda" className="input" value={tienda} onChange={(e) => setTienda(e.target.value)} placeholder="Opcional" maxLength={100} />
          </div>
          <ul className="lineas-ticket">
            {lineas.map((l) => (
              <li key={l.id} className={l.incluir ? '' : 'is-fuera'}>
                <input
                  type="checkbox"
                  className="check"
                  checked={l.incluir}
                  onChange={(e) => cambiar(l.id, { incluir: e.target.checked })}
                  aria-label={`Incluir ${l.nombre}`}
                />
                <div className="lineas-ticket__nombre">
                  <input
                    className="input input--plano"
                    value={l.nombre}
                    list="nombres-ticket"
                    onChange={(e) => cambiar(l.id, { nombre: e.target.value })}
                    aria-label="Nombre"
                    maxLength={255}
                  />
                  {l.precioUnidad != null && <span className="hint num">{precio(l.precioUnidad)} / ud</span>}
                </div>
                <Cantidad compacto valor={l.cantidad} min={1} onCambio={(v) => cambiar(l.id, { cantidad: v })} />
              </li>
            ))}
          </ul>
          {total > 0 && (
            <p className="ticket-total"><span>Total de lo seleccionado</span><strong className="num">{precio(total)}</strong></p>
          )}
          {error && <p className="error-text">{error}</p>}
        </div>
      )}
    </Hoja>
  );
}
