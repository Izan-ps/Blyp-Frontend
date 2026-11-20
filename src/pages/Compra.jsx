import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Share2, X } from 'lucide-react';
import { Cabecera } from '../components/Marco';
import { useAlVolver } from '../lib/alVolver';
import { useCompraEnDirecto } from '../lib/enDirecto';
import Cantidad from '../components/Cantidad';
import Hoja from '../components/Hoja';
import Vacio from '../components/Vacio';
import { useAvisos } from '../components/Avisos';
import { compra, movimientos } from '../lib/api';
import { conUnidad, haceCuanto } from '../lib/formato';

const CLAVE_MARCADOS = 'blyp_compra_marcados';

function leerMarcados() {
  try { return JSON.parse(localStorage.getItem(CLAVE_MARCADOS)) ?? {}; } catch { return {}; }
}
function guardarMarcados(m) {
  try { localStorage.setItem(CLAVE_MARCADOS, JSON.stringify(m)); } catch { /* modo privado */ }
}

/** Una línea de la lista. Marcarla = ya está en el carro. */
function Item({ item, cantidadCompra, marcado, onMarcar, onCantidad, onQuitar }) {
  return (
    <div className={`item${marcado ? ' is-marcado' : ''}`}>
      <input
        type="checkbox"
        className="check"
        checked={marcado}
        onChange={onMarcar}
        aria-label={`${item.nombre} en el carro`}
      />
      <div className="item__texto" onClick={onMarcar}>
        <span className="item__nombre">{item.nombre}</span>
        <span className="item__meta">
          {item.tipo === 'auto'
            ? Number(item.stockActual) <= 0 ? 'Se ha acabado' : <>Quedan {conUnidad(item.stockActual, item.unidad)}{item.stockMinimo ? <span className="solo-escritorio"> · mínimo {item.stockMinimo}</span> : null}</>
            : item.stockActual != null ? `En casa: ${conUnidad(item.stockActual, item.unidad)}` : 'Añadido por ti'}
        </span>
      </div>
      <Cantidad compacto valor={cantidadCompra} min={1} onCambio={onCantidad} etiqueta={`Cantidad de ${item.nombre}`} />
      {onQuitar ? (
        <button type="button" className="icon-btn" aria-label={`Quitar ${item.nombre}`} onClick={onQuitar}><X /></button>
      ) : <span style={{ width: 40 }} aria-hidden="true" />}
    </div>
  );
}

export default function Compra() {
  const avisar = useAvisos();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [nuevo, setNuevo] = useState('');
  const [nuevoCant, setNuevoCant] = useState(1);
  const [marcados, setMarcados] = useState(leerMarcados); // id → true
  const [cantidades, setCantidades] = useState({}); // id → cantidad a comprar (si se cambia)
  const [resumen, setResumen] = useState(null);
  const [terminando, setTerminando] = useState(false);
  const [tienda, setTienda] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(() => {
    compra.obtener().then((is) => { setItems(is); setError(''); }).catch((e) => setError(e.message));
    movimientos.resumen().then(setResumen).catch(() => {});
  }, []);
  useEffect(() => { cargar(); }, [cargar]);
  useAlVolver(cargar);
  useCompraEnDirecto(cargar);

  // Limpia marcas de líneas que ya no existen
  useEffect(() => {
    if (!items) return;
    const ids = new Set(items.map((i) => i.id));
    setMarcados((m) => {
      const limpio = Object.fromEntries(Object.entries(m).filter(([id]) => ids.has(id)));
      guardarMarcados(limpio);
      return limpio;
    });
  }, [items]);

  const marcar = (id) => setMarcados((m) => {
    const n = { ...m };
    if (n[id]) delete n[id]; else n[id] = true;
    guardarMarcados(n);
    return n;
  });

  const cant = (i) => cantidades[i.id] ?? Number(i.cantidad);

  async function anadir(e) {
    e.preventDefault();
    const nombre = nuevo.trim();
    if (!nombre) return;
    setNuevo('');
    setNuevoCant(1);
    try {
      const lista = await compra.anadir(nombre, Math.max(1, Math.round(Number(nuevoCant) || 1)));
      setItems(lista);
      const linea = lista.find((i) => i.tipo === 'manual' && i.nombre.toLowerCase() === nombre.toLowerCase());
      avisar(linea && Number(linea.cantidad) > Math.round(Number(nuevoCant) || 1)
        ? `${linea.nombre} ya estaba en la lista: ahora ${String(linea.cantidad).replace('.', ',')}`
        : `Añadido a la lista: ${linea?.nombre ?? nombre}`);
    } catch (err) {
      setNuevo(nombre);
      avisar(err.message, { tipo: 'error' });
    }
  }

  async function cambiarCantidad(item, v) {
    setCantidades((c) => ({ ...c, [item.id]: v }));
    // Las manuales se guardan; las automáticas solo cambian para esta compra
    if (item.tipo === 'manual' && typeof v === 'number' && v >= 1) {
      try { setItems(await compra.editar(item.id, item.nombre, Math.round(v))); } catch (err) { avisar(err.message, { tipo: 'error' }); }
    }
  }

  async function quitar(item) {
    const antes = items;
    setItems((is) => is.filter((i) => i.id !== item.id));
    try {
      setItems(await compra.quitar(item.id));
      avisar(`${item.nombre} quitado de la lista`, {
        accion: 'Deshacer',
        alPulsar: async () => { try { setItems(await compra.anadir(item.nombre, Number(item.cantidad))); } catch (e) { avisar(e.message, { tipo: 'error' }); } },
      });
    } catch (err) {
      setItems(antes);
      avisar(err.message, { tipo: 'error' });
    }
  }

  const automaticos = useMemo(() => items?.filter((i) => i.tipo === 'auto') ?? [], [items]);
  const manuales = useMemo(() => items?.filter((i) => i.tipo === 'manual') ?? [], [items]);
  const enCarro = useMemo(() => items?.filter((i) => marcados[i.id]) ?? [], [items, marcados]);

  async function finalizar() {
    setEnviando(true);
    try {
      const restantes = await compra.finalizar(
        enCarro.map((i) => ({ itemId: i.id, nombre: i.nombre, cantidad: Number(cant(i)) || 1 })),
        tienda.trim() || undefined,
      );
      const n = enCarro.length;
      setItems(restantes);
      setMarcados({});
      guardarMarcados({});
      setCantidades({});
      setTerminando(false);
      setTienda('');
      movimientos.resumen().then(setResumen).catch(() => {});
      avisar(`Compra guardada: ${n} ${n === 1 ? 'producto ha entrado' : 'productos han entrado'} en la despensa`);
    } catch (err) {
      avisar(err.message, { tipo: 'error' });
    } finally {
      setEnviando(false);
    }
  }

  async function compartir() {
    const texto = ['Lista de la compra', '', ...items.map((i) => `· ${i.nombre} — ${conUnidad(cant(i), i.unidad)}`)].join('\n');
    try {
      if (navigator.share) await navigator.share({ title: 'Lista de la compra', text: texto });
      else { await navigator.clipboard.writeText(texto); avisar('Lista copiada. Pégala donde quieras.'); }
    } catch { /* cancelado */ }
  }

  const total = items?.length ?? 0;
  const ultima = haceCuanto(resumen?.ultimaCompra);

  return (
    <>
      <Cabecera
        titulo="Lista de la compra"
        descripcion={items
          ? total === 0 ? 'No falta nada ahora mismo.' : `${total} ${total === 1 ? 'cosa' : 'cosas'} por comprar${ultima ? ` · última compra ${ultima}` : ''}`
          : 'Cargando…'}
        acciones={total > 0 && (
          <button type="button" className="btn btn--secondary" onClick={compartir}><Share2 /> Compartir</button>
        )}
      />

      <div className="compra-layout">
        <div>
          <form className="anadir" onSubmit={anadir}>
            <label className="sr-only" htmlFor="nuevo-item">Añadir a la lista</label>
            <input
              id="nuevo-item"
              className="input"
              placeholder="Añadir algo que no salga solo…"
              value={nuevo}
              maxLength={255}
              onChange={(e) => setNuevo(e.target.value)}
              autoComplete="off"
            />
            <Cantidad compacto valor={nuevoCant} min={1} onCambio={setNuevoCant} />
            <button type="submit" className="btn btn--primary" disabled={!nuevo.trim()}><Plus /> Añadir</button>
          </form>

          {error && (
            <div className="error-bloque">
              <span>{error}</span>
              <button type="button" className="btn btn--secondary btn--sm" onClick={cargar}>Reintentar</button>
            </div>
          )}

          {!items && !error && <div className="tabla"><div className="skeleton" style={{ height: 200, borderRadius: 0 }} /></div>}

          {items && total === 0 && (
            <Vacio titulo="Lista vacía" accion={<Link to="/despensa" className="btn btn--secondary">Ir a la despensa</Link>}>
              Cuando algo de tu despensa se acabe aparecerá aquí solo. Si quieres que avise antes, ponle un mínimo en su ficha. También puedes añadir cosas a mano arriba.
            </Vacio>
          )}

          {automaticos.length > 0 && (
            <section className="seccion-compra">
              <div className="seccion-compra__cabecera">
                <h2>Por reponer</h2>
                <p>Lo que se ha acabado o ha bajado de su mínimo</p>
              </div>
              <div className="tabla">
                {automaticos.map((i) => (
                  <Item key={i.id} item={i} cantidadCompra={cant(i)} marcado={!!marcados[i.id]}
                    onMarcar={() => marcar(i.id)} onCantidad={(v) => cambiarCantidad(i, v)} />
                ))}
              </div>
            </section>
          )}

          {manuales.length > 0 && (
            <section className="seccion-compra">
              <div className="seccion-compra__cabecera">
                <h2>Añadido a mano</h2>
                <p>{manuales.length} {manuales.length === 1 ? 'artículo' : 'artículos'}</p>
              </div>
              <div className="tabla">
                {manuales.map((i) => (
                  <Item key={i.id} item={i} cantidadCompra={cant(i)} marcado={!!marcados[i.id]}
                    onMarcar={() => marcar(i.id)} onCantidad={(v) => cambiarCantidad(i, v)} onQuitar={() => quitar(i)} />
                ))}
              </div>
            </section>
          )}

          {enCarro.length > 0 && (
            <div className="carro">
              <span className="carro__texto"><strong className="num">{enCarro.length}</strong> de {total} en el carro</span>
              <button type="button" className="btn" onClick={() => setTerminando(true)}>Terminar compra</button>
            </div>
          )}
        </div>

        <aside className="compra-lateral">
          <div className="panel">
            <h2 className="panel__titulo">Cómo funciona</h2>
            <p>Lo que baja de su mínimo en la despensa aparece aquí solo, con lo que falta para volver a tener suficiente.</p>
            <p>En el súper, marca lo que vas metiendo en el carro. Al terminar, todo lo marcado entra en tu despensa de una vez.</p>
            <p>¿Un producto no debería salir aquí? Ábrelo en la despensa y cambia su mínimo o desactiva la compra automática.</p>
          </div>
        </aside>
      </div>

      <Hoja
        abierta={terminando}
        onCerrar={() => setTerminando(false)}
        titulo="Terminar la compra"
        subtitulo="Esto entra ahora en tu despensa. Lo que no has marcado se queda en la lista."
        pie={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setTerminando(false)}>Seguir comprando</button>
            <button type="button" className="btn btn--primary" onClick={finalizar} disabled={enviando}>
              {enviando ? <span className="spinner" /> : `Guardar ${enCarro.length} en la despensa`}
            </button>
          </>
        }
      >
        <ul className="mini-historial" style={{ marginBottom: 18 }}>
          {enCarro.map((i) => (
            <li key={i.id} style={{ gridTemplateColumns: '1fr auto' }}>
              <span>{i.nombre}</span>
              <span className="signo signo--entrada">+{conUnidad(cant(i), i.unidad)}</span>
            </li>
          ))}
        </ul>
        <div className="field">
          <label className="label" htmlFor="tienda">¿Dónde has comprado?</label>
          <input id="tienda" className="input" placeholder="Opcional" value={tienda} maxLength={100} onChange={(e) => setTienda(e.target.value)} />
        </div>
      </Hoja>
    </>
  );
}
