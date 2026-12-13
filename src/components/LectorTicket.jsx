import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, FileUp, Mic, RotateCcw } from 'lucide-react';
import Hoja from './Hoja';
import Cantidad from './Cantidad';
import Grabadora from './Grabadora';
import { puedeGrabar } from '../lib/audio';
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

/** Pasa un archivo o una grabación a data URL. */
function aDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(blob);
  });
}

/**
 * Leer → revisar lo detectado → entra en la despensa.
 * modo 'ticket': foto o PDF del ticket (cupo mensual, con precios y tienda).
 * modo 'dictado': la persona dice (o escribe) lo que tiene en casa (cupo anual, solo cantidades).
 */
export default function LectorTicket({ productos, onCerrar, onHecho, modo = 'ticket' }) {
  const esDictado = modo === 'dictado';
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
  const [escrito, setEscrito] = useState('');
  const [dicho, setDicho] = useState('');
  // «Seguir dictando»: lo nuevo se suma a la lista que ya se está revisando
  const [anadiendo, setAnadiendo] = useState(false);
  const conMicro = esDictado && puedeGrabar();

  useEffect(() => {
    tickets.uso().then(setUso).catch(() => {});
  }, []);

  const cupo = esDictado ? uso?.dictados : uso;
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
      const dataUrl = await aDataUrl(archivo);
      setVista(archivo.type === 'application/pdf' ? 'pdf' : dataUrl);
      setFase('leyendo');
      const imagen = await comprimir(dataUrl);
      const r = await tickets.analizar(imagen);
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

  /** Dictado: audio (Blob) o texto escrito → lista para revisar. */
  async function alDictar({ audio, texto }) {
    setError('');
    setFase('leyendo');
    try {
      const r = await tickets.analizarDictado(audio ? { audioBase64: await aDataUrl(audio) } : { texto });
      const nuevas = (r.items ?? []).map((p) => ({
        nombre: p.nombre ?? '',
        cantidad: Math.max(1, Number(p.cantidad) || 1),
      }));
      const previas = anadiendo ? lineas : [];
      const juntas = previas.map((l) => ({ ...l }));
      let siguiente = juntas.reduce((m, l) => Math.max(m, l.id + 1), 0);
      for (const n of nuevas) {
        const igual = juntas.find((l) => normal(l.nombre) === normal(n.nombre));
        if (igual) igual.cantidad = Number(igual.cantidad) + n.cantidad;
        else juntas.push({ id: siguiente++, incluir: true, nombre: n.nombre, cantidad: n.cantidad, precioUnidad: null, categoria: null });
      }
      setLineas(juntas);
      setDicho((d) => (anadiendo && d ? `${d} · ${r.texto ?? ''}` : (r.texto ?? '')));
      setEscrito('');
      setAnadiendo(false);
      setFase('revisar');
      if (nuevas.length === 0) {
        setError(r.texto
          ? 'No hemos entendido ningún alimento. Prueba a nombrarlos uno detrás de otro: «dos quesos, tres de leche, pan».'
          : 'No se ha oído nada. Habla cerca del móvil o escríbelo.');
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
        esDictado ? 'MANUAL' : 'TICKET',
        esDictado ? undefined : tienda.trim() || undefined,
        { dictado: esDictado },
      );
      onHecho(actualizados);
      avisar(`${elegidas.length} ${elegidas.length === 1 ? 'producto añadido' : 'productos añadidos'} ${esDictado ? 'desde el dictado' : 'desde el ticket'}`);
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
      titulo={esDictado ? 'Dicta lo que tienes' : 'Leer un ticket'}
      subtitulo={fase === 'revisar'
        ? (esDictado ? 'Revisa lo que hemos entendido antes de guardarlo.' : 'Revisa lo que hemos leído antes de guardarlo.')
        : (esDictado
          ? (anadiendo ? 'Di lo que falta: se suma a la lista que estabas revisando.' : 'Di lo que hay en la nevera y en los armarios y lo apuntamos todo de golpe.')
          : 'Haz una foto al ticket de la compra y añadimos los alimentos de golpe.')}
      pie={fase === 'revisar' ? (
        <>
          {esDictado ? (
            <button type="button" className="btn btn--ghost" onClick={() => { setAnadiendo(true); setFase('elegir'); setError(''); }}>
              <Mic /> Seguir dictando
            </button>
          ) : (
            <button type="button" className="btn btn--ghost" onClick={() => { setFase('elegir'); setLineas([]); setError(''); }}>
              <RotateCcw /> Otro ticket
            </button>
          )}
          <button type="button" className="btn btn--primary" onClick={confirmar} disabled={enviando || elegidas.length === 0}>
            {enviando ? <span className="spinner" /> : `Añadir ${elegidas.length} a la despensa`}
          </button>
        </>
      ) : null}
    >
      <datalist id="nombres-ticket">
        {productos.map((p) => <option key={p.id} value={p.nombre} />)}
      </datalist>

      {fase === 'elegir' && esDictado && (
        <div className="ticket-elegir">
          {conMicro && <Grabadora disabled={agotado} onAudio={(audio) => alDictar({ audio })} onError={setError} />}
          <p className="hint dictado-ejemplo">
            Por ejemplo: «Tengo dos quesos, tres de leche, una docena de huevos, pan, medio kilo de arroz y cuatro yogures».
          </p>
          <form
            className="dictado-escrito"
            onSubmit={(e) => { e.preventDefault(); if (escrito.trim()) alDictar({ texto: escrito.trim() }); }}
          >
            <label className="label" htmlFor="dictado-texto">{conMicro ? 'O escríbelo' : 'Escribe lo que tienes'}</label>
            <textarea
              id="dictado-texto"
              className="input dictado-escrito__texto"
              rows={3}
              maxLength={3000}
              value={escrito}
              onChange={(e) => setEscrito(e.target.value)}
              placeholder="2 quesos, 3 de leche, pan…"
              disabled={agotado}
            />
            <button type="submit" className="btn btn--secondary" disabled={agotado || !escrito.trim()}>Apuntar</button>
          </form>
          {cupo && !anadiendo && (
            <p className={`hint ${agotado ? 'error-text' : ''}`}>
              {agotado
                ? `Has usado los ${cupo.limite} dictados de este año.${cupo.proxima ? ` El ${fechaLarga(cupo.proxima)} vuelves a tener uno.` : ''}`
                : `Te quedan ${cupo.limite - cupo.usados} de ${cupo.limite} dictados este año.`}
            </p>
          )}
          {!anadiendo && (
            <p className="hint">
              Sirve para empezar o para ponerte al día. Después, lo que compras entra con el ticket o el escáner,
              y cada cosa suma a lo que ya tienes.
            </p>
          )}
          {uso && !uso.pro && !anadiendo && (
            <p className="hint">Con <Link to="/pro">Blyp Pro</Link> tienes más dictados, tickets, gastos y recetas.</p>
          )}
          <p className="hint">
            Solo cuenta si lo guardas: si sale mal, no gastas ningún dictado. Lo que dices lo transcribe una IA
            (Groq, en EE. UU.) y la grabación no se guarda. Más en la <Link to="/privacidad">política de privacidad</Link>.
          </p>
          {anadiendo && (
            <button type="button" className="btn btn--ghost" onClick={() => { setAnadiendo(false); setFase('revisar'); setError(''); }}>
              Volver a la lista
            </button>
          )}
          {error && <p className="error-text">{error}</p>}
        </div>
      )}

      {fase === 'elegir' && !esDictado && (
        <div className="ticket-elegir">
          <input ref={inputFoto} type="file" accept="image/*" capture="environment" hidden onChange={(e) => alElegir(e.target.files?.[0])} />
          <input ref={inputArchivo} type="file" accept="image/*,application/pdf" hidden onChange={(e) => alElegir(e.target.files?.[0])} />
          <button type="button" className="opcion" onClick={() => inputFoto.current?.click()} disabled={agotado}>
            <Camera aria-hidden="true" />
            <span><strong>Hacer una foto</strong><small>Con el ticket estirado y buena luz.</small></span>
          </button>
          <button type="button" className="opcion" onClick={() => inputArchivo.current?.click()} disabled={agotado}>
            <FileUp aria-hidden="true" />
            <span>
              <strong>Subir foto o PDF</strong>
              <small>Sirve el ticket digital del súper.</small>
            </span>
          </button>
          {cupo && (
            <p className={`hint ${agotado ? 'error-text' : ''}`}>
              {agotado
                ? `Has usado los ${cupo.limite} tickets de este mes. El día 1 vuelves a tenerlos.`
                : `Te quedan ${cupo.limite - cupo.usados} de ${cupo.limite} tickets este mes.`}
            </p>
          )}
          {uso && !uso.pro && (
            <p className="hint">Con <Link to="/pro">Blyp Pro</Link> tienes más tickets, gastos y recetas.</p>
          )}
          <p className="hint">
            Solo cuenta si lo guardas: si la lectura sale mal, no gastas ningún ticket.
            {' '}La foto la lee una IA (Groq, en EE. UU.) y no se guarda; si salen los números de tu tarjeta, tápalos.
            {' '}Más en la <Link to="/privacidad">política de privacidad</Link>.
          </p>
          {error && <p className="error-text">{error}</p>}
        </div>
      )}

      {fase === 'leyendo' && (
        <div className="ticket-leyendo">
          {!esDictado && (vista && vista !== 'pdf' ? <img src={vista} alt="" /> : <div className="ticket-leyendo__pdf">PDF</div>)}
          <div className="ticket-leyendo__estado"><span className="spinner" /> {esDictado ? 'Escuchando…' : 'Leyendo el ticket…'} suele tardar unos segundos.</div>
        </div>
      )}

      {fase === 'revisar' && (
        <div className="ticket-revisar">
          {esDictado ? (
            <>
              {dicho && <p className="hint dictado-dicho">Hemos entendido: «{dicho}»</p>}
              <p className="hint">Son envases o piezas (bricks, paquetes, quesos…). Corrige lo que no cuadre y desmarca lo que no quieras apuntar.</p>
            </>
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
