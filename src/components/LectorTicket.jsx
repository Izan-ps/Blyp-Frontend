import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, FileUp, ImageUp, RotateCcw } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import { despensa, tickets } from '../lib/api';
import { conUnidad, fechaLarga, normal, precio } from '../lib/formato';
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

/**
 * Foto → revisar lo detectado → entra en la despensa.
 * modo 'ticket': foto o PDF del ticket (cupo mensual, con precios y tienda).
 * modo 'despensa': foto de la nevera, el congelador o un armario (cupo anual, solo cantidades).
 */
export default function LectorTicket({ productos, onCerrar, onHecho, modo = 'ticket' }) {
  const esFoto = modo === 'despensa';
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

  const cupo = esFoto ? uso?.fotos : uso;
  const agotado = cupo && cupo.usados >= cupo.limite;
  const porNombre = new Map(productos.map((p) => [normal(p.nombre), p]));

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
      const imagen = await comprimir(dataUrl);
      const r = esFoto ? await tickets.analizarDespensa(imagen) : await tickets.analizar(imagen);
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
      if (items.length === 0) {
        setError(esFoto
          ? 'No hemos visto alimentos en la foto. Prueba con más luz y la puerta bien abierta.'
          : 'No hemos encontrado alimentos en el ticket. Prueba con una foto más nítida.');
      }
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
        esFoto ? 'MANUAL' : 'TICKET',
        esFoto ? undefined : tienda.trim() || undefined,
        { foto: esFoto },
      );
      onHecho(actualizados);
      avisar(`${elegidas.length} ${elegidas.length === 1 ? 'producto añadido' : 'productos añadidos'} ${esFoto ? 'desde la foto' : 'desde el ticket'}`);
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
      titulo={esFoto ? 'Foto a la despensa' : 'Leer un ticket'}
      subtitulo={fase === 'revisar'
        ? (esFoto ? 'Revisa lo que hemos visto antes de guardarlo.' : 'Revisa lo que hemos leído antes de guardarlo.')
        : (esFoto ? 'Haz una foto a la nevera o a un armario y apuntamos lo que hay.' : 'Haz una foto al ticket de la compra y añadimos los alimentos de golpe.')}
      pie={fase === 'revisar' ? (
        <>
          <button type="button" className="btn btn--ghost" onClick={() => { setFase('elegir'); setLineas([]); setError(''); }}>
            <RotateCcw /> {esFoto ? 'Otra foto' : 'Otro ticket'}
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
          <input ref={inputArchivo} type="file" accept={esFoto ? 'image/*' : 'image/*,application/pdf'} hidden onChange={(e) => alElegir(e.target.files?.[0])} />
          <button type="button" className="opcion" onClick={() => inputFoto.current?.click()} disabled={agotado}>
            <Camera aria-hidden="true" />
            <span><strong>Hacer una foto</strong><small>{esFoto ? 'Puerta bien abierta y buena luz.' : 'Con el ticket estirado y buena luz.'}</small></span>
          </button>
          <button type="button" className="opcion" onClick={() => inputArchivo.current?.click()} disabled={agotado}>
            {esFoto ? <ImageUp aria-hidden="true" /> : <FileUp aria-hidden="true" />}
            <span>
              <strong>{esFoto ? 'Subir una foto' : 'Subir foto o PDF'}</strong>
              <small>{esFoto ? 'Una que ya tengas en la galería.' : 'Sirve el ticket digital del súper.'}</small>
            </span>
          </button>
          {cupo && (
            <p className={`hint ${agotado ? 'error-text' : ''}`}>
              {esFoto
                ? (agotado
                  ? `Has usado las ${cupo.limite} fotos de este año.${cupo.proxima ? ` El ${fechaLarga(cupo.proxima)} vuelves a tener una.` : ''}`
                  : `Te quedan ${cupo.limite - cupo.usados} de ${cupo.limite} fotos este año.`)
                : (agotado
                  ? `Has usado los ${cupo.limite} tickets de este mes. El día 1 vuelves a tenerlos.`
                  : `Te quedan ${cupo.limite - cupo.usados} de ${cupo.limite} tickets este mes.`)}
            </p>
          )}
          {esFoto && (
            <p className="hint">
              Sirve para empezar o para ponerte al día. Después, lo que compras entra con el ticket o el escáner,
              y cada cosa suma a lo que ya tienes: 3 bricks de una marca y 2 de otra son 5 de leche.
            </p>
          )}
          {uso && !uso.pro && (
            <p className="hint">Con <Link to="/pro">Blyp Pro</Link> tienes más {esFoto ? 'fotos' : 'tickets'}, gastos y recetas.</p>
          )}
          <p className="hint">
            Solo cuenta si {esFoto ? 'la' : 'lo'} guardas: si la lectura sale mal, no gastas {esFoto ? 'ninguna foto' : 'ningún ticket'}.
            {esFoto
              ? ' La foto la mira una IA (Groq, en EE. UU.) y no se guarda; procura que no salgan personas.'
              : ' La foto la lee una IA (Groq, en EE. UU.) y no se guarda; si salen los números de tu tarjeta, tápalos.'}
            {' '}Más en la <Link to="/privacidad">política de privacidad</Link>.
          </p>
          {error && <p className="error-text">{error}</p>}
        </div>
      )}

      {fase === 'leyendo' && (
        <div className="ticket-leyendo">
          {vista && vista !== 'pdf' ? <img src={vista} alt="" /> : <div className="ticket-leyendo__pdf">PDF</div>}
          <div className="ticket-leyendo__estado"><span className="spinner" /> {esFoto ? 'Mirando qué hay…' : 'Leyendo el ticket…'} suele tardar unos segundos.</div>
        </div>
      )}

      {fase === 'revisar' && (
        <div className="ticket-revisar">
          {esFoto ? (
            <p className="hint">Cuenta envases o piezas (bricks, botellas, paquetes…). Corrige lo que no cuadre y desmarca lo que no quieras apuntar.</p>
          ) : (
            <div className="field">
              <label className="label" htmlFor="ticket-tienda">Tienda</label>
              <input id="ticket-tienda" className="input" value={tienda} onChange={(e) => setTienda(e.target.value)} placeholder="Opcional" maxLength={100} />
            </div>
          )}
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
                  {porNombre.has(normal(l.nombre)) && (
                    <span className="hint">Se suma a lo que tienes ({conUnidad(porNombre.get(normal(l.nombre)).cantidad, porNombre.get(normal(l.nombre)).unidad)})</span>
                  )}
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
