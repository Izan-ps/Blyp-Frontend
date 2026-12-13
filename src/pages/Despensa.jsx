import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Keyboard, Mic, Minus, Plus, ReceiptText, ScanBarcode, Search, X } from 'lucide-react';
import { Cabecera } from '../components/Marco';
import { useAlVolver } from '../lib/alVolver';
import Menu from '../components/Menu';
import Vacio from '../components/Vacio';
import EntradaManual from '../components/EntradaManual';
import SalidaManual from '../components/SalidaManual';
import FlujoEscaner from '../components/FlujoEscaner';
import LectorTicket from '../components/LectorTicket';
import DetalleProducto from '../components/DetalleProducto';
import { useAvisos } from '../components/Avisos';
import { despensa, movimientos } from '../lib/api';
import { conUnidad, normal } from '../lib/formato';

const FILTROS = [
  { id: 'todo', texto: 'Todo' },
  { id: 'reponer', texto: 'Por reponer' },
  { id: 'agotado', texto: 'Agotado' },
];

function Nivel({ p }) {
  const minimo = p.stockMinimo ?? 0;
  const ideal = p.stockIdeal && p.stockIdeal > minimo ? p.stockIdeal : Math.max(minimo + 1, 1);
  const tope = Math.max(ideal, Number(p.cantidad), 1);
  const pct = Math.min(100, (Number(p.cantidad) / tope) * 100);
  return (
    <div className={`nivel${p.bajoMinimo ? ' nivel--bajo' : ''}`} aria-hidden="true" title={`Mínimo ${minimo} · ideal ${ideal}`}>
      <div className="nivel__relleno" style={{ width: `${pct}%` }} />
      {p.autoCompra && minimo > 0 && <div className="nivel__minimo" style={{ left: `${(minimo / tope) * 100}%` }} />}
    </div>
  );
}

export default function Despensa() {
  const avisar = useAvisos();
  const [productos, setProductos] = useState(null);
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todo');
  const [abierto, setAbierto] = useState(null); // { tipo, ... }

  const cargar = useCallback(() => {
    despensa.listar().then((ps) => { setProductos(ps); setError(''); }).catch((e) => setError(e.message));
    movimientos.resumen().then(setResumen).catch(() => {});
  }, []);

  useEffect(() => { cargar(); }, [cargar]);
  useAlVolver(cargar);

  /** Mezcla productos actualizados que devuelve la API en la lista local. */
  const fusionar = useCallback((actualizados) => {
    setProductos((ps) => {
      const mapa = new Map((ps ?? []).map((p) => [p.id, p]));
      actualizados.forEach((p) => mapa.set(p.id, p));
      return [...mapa.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    });
    movimientos.resumen().then(setResumen).catch(() => {});
  }, []);

  /** Botones rápidos − / +: se pinta al momento y se corrige si falla. */
  async function rapido(p, delta) {
    const nueva = Math.max(0, Number(p.cantidad) + delta);
    const previo = p;
    const ideal = p.stockIdeal && p.stockIdeal > (p.stockMinimo ?? 0) ? p.stockIdeal : (p.stockMinimo ?? 0) + 1;
    setProductos((ps) => ps.map((x) => (x.id === p.id
      ? { ...x, cantidad: nueva, bajoMinimo: x.autoCompra && nueva <= (x.stockMinimo ?? 0) }
      : x)));
    try {
      const [act] = delta > 0
        ? await despensa.entrada([{ nombre: p.nombre, cantidad: delta }])
        : await despensa.salida([{ productoId: p.id, cantidad: -delta }]);
      fusionar([act]);
      const texto = delta > 0 ? `+1 ${p.nombre}` : `−1 ${p.nombre}`;
      avisar(act.bajoMinimo && !previo.bajoMinimo && delta < 0
        ? `${texto} · pasa a la lista de la compra (${conUnidad(Math.max(1, Math.ceil(ideal - act.cantidad)), act.unidad)})`
        : `${texto} · quedan ${conUnidad(act.cantidad, act.unidad)}`, {
        accion: 'Deshacer',
        alPulsar: async () => {
          try {
            const [rev] = delta > 0
              ? await despensa.salida([{ productoId: p.id, cantidad: delta }])
              : await despensa.entrada([{ nombre: p.nombre, cantidad: -delta }]);
            fusionar([rev]);
          } catch (e) { avisar(e.message, { tipo: 'error' }); }
        },
      });
    } catch (e) {
      setProductos((ps) => ps.map((x) => (x.id === p.id ? previo : x)));
      avisar(e.message, { tipo: 'error' });
    }
  }

  const visibles = useMemo(() => {
    if (!productos) return [];
    const q = normal(busca);
    return productos.filter((p) => {
      if (q && !normal(p.nombre).includes(q) && !normal(p.categoria).includes(q)) return false;
      if (filtro === 'reponer') return p.bajoMinimo;
      if (filtro === 'agotado') return Number(p.cantidad) <= 0;
      return true;
    });
  }, [productos, busca, filtro]);

  const grupos = useMemo(() => {
    const g = new Map();
    visibles.forEach((p) => {
      const c = p.categoria?.trim() || 'Sin categoría';
      if (!g.has(c)) g.set(c, []);
      g.get(c).push(p);
    });
    return [...g.entries()].sort(([a], [b]) => (a === 'Sin categoría') - (b === 'Sin categoría') || a.localeCompare(b, 'es'));
  }, [visibles]);

  const cuenta = useMemo(() => ({
    todo: productos?.length ?? 0,
    reponer: productos?.filter((p) => p.bajoMinimo).length ?? 0,
    agotado: productos?.filter((p) => Number(p.cantidad) <= 0).length ?? 0,
  }), [productos]);

  const abrir = (tipo, extra = {}) => setAbierto({ tipo, ...extra });
  const cerrar = () => setAbierto(null);

  const opcionesEntrada = [
    { Icono: ScanBarcode, titulo: 'Escanear código', detalle: 'Uno detrás de otro, al vaciar las bolsas.', alElegir: () => abrir('escaner-entrada') },
    { Icono: ReceiptText, titulo: 'Leer un ticket', detalle: 'Foto o PDF del ticket del súper.', alElegir: () => abrir('ticket') },
    { Icono: Mic, titulo: 'Dictar lo que tienes', detalle: 'Di lo que hay en casa y lo apuntamos de golpe.', alElegir: () => abrir('dictado') },
    { Icono: Keyboard, titulo: 'Apuntar a mano', detalle: 'Escribe qué ha entrado y cuánto.', alElegir: () => abrir('entrada') },
  ];
  const opcionesSalida = [
    { Icono: Keyboard, titulo: 'Elegir de la lista', detalle: 'Marca lo que se ha gastado.', alElegir: () => abrir('salida') },
    { Icono: ScanBarcode, titulo: 'Escanear código', detalle: 'Escanea el envase vacío.', alElegir: () => abrir('escaner-salida') },
  ];

  const lista = productos ?? [];

  return (
    <>
      <Cabecera
        titulo="Despensa"
        descripcion={productos
          ? cuenta.todo === 0 ? 'Aquí verás todo lo que tienes en casa.' : `${cuenta.todo} ${cuenta.todo === 1 ? 'producto' : 'productos'} en casa${cuenta.reponer ? ` · ${cuenta.reponer} por reponer` : ''}`
          : 'Cargando…'}
        acciones={
          <>
            <Menu texto="Salida" Icono={ArrowUpFromLine} opciones={opcionesSalida} />
            <Menu texto="Entrada" Icono={ArrowDownToLine} opciones={opcionesEntrada} variante="primary" derecha />
          </>
        }
      />

      {resumen && resumen.productos > 0 && (
        <section className="resumen" aria-label="Resumen">
          <div className="resumen__dato">
            <div className="resumen__valor num">{resumen.productos}</div>
            <div className="resumen__etiqueta">productos</div>
          </div>
          <div className={`resumen__dato${resumen.enLista ? ' resumen__dato--alerta' : ''}`}>
            <div className="resumen__valor num">{resumen.enLista}</div>
            <div className="resumen__etiqueta">en la lista de la compra</div>
          </div>
          <div className="resumen__dato">
            <div className="resumen__valor num">{resumen.entradasSemana}</div>
            <div className="resumen__etiqueta">entradas en 7 días</div>
          </div>
          <div className="resumen__dato">
            <div className="resumen__valor num">{resumen.salidasSemana}</div>
            <div className="resumen__etiqueta">salidas en 7 días</div>
          </div>
        </section>
      )}

      {error && (
        <div className="error-bloque">
          <span>{error}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={cargar}>Reintentar</button>
        </div>
      )}

      {!productos && !error && (
        <div className="tabla" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="fila" style={{ cursor: 'default' }}>
              <div className="skeleton" style={{ height: 14, width: `${50 + (i * 13) % 40}%` }} />
              <div className="skeleton" style={{ height: 6 }} />
              <div className="skeleton" style={{ height: 14, width: 40, justifySelf: 'end' }} />
              <div style={{ width: 82 }} />
            </div>
          ))}
        </div>
      )}

      {productos && productos.length === 0 && (
        <Vacio
          titulo="Tu despensa está vacía"
          accion={
            <>
              <button type="button" className="btn btn--primary" onClick={() => abrir('dictado')}><Mic /> Dictar lo que tengo</button>
              <button type="button" className="btn btn--secondary" onClick={() => abrir('ticket')}><ReceiptText /> Leer un ticket</button>
              <button type="button" className="btn btn--secondary" onClick={() => abrir('escaner-entrada')}><ScanBarcode /> Escanear</button>
              <button type="button" className="btn btn--secondary" onClick={() => abrir('entrada')}><Keyboard /> A mano</button>
            </>
          }
        >
          Lo más rápido para empezar: di en voz alta lo que tienes («dos quesos, tres de leche, pan…») y lo apuntamos todo. También sirve el último ticket de la compra.
        </Vacio>
      )}

      {productos && productos.length > 0 && (
        <>
          <div className="herramientas">
            <div className="buscador">
              <Search aria-hidden="true" />
              <input className="input" placeholder="Buscar producto o categoría" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar" />
              {busca && <button type="button" className="icon-btn" onClick={() => setBusca('')} aria-label="Borrar búsqueda"><X /></button>}
            </div>
            <div className="segmentos" role="group" aria-label="Filtrar">
              {FILTROS.map((f) => (
                <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
                  {f.texto} <span className="contador">{cuenta[f.id]}</span>
                </button>
              ))}
            </div>
          </div>

          {grupos.length === 0 ? (
            <Vacio titulo="Nada por aquí">
              {busca ? `No hay ningún producto que coincida con «${busca}».` : filtro === 'reponer' ? 'No falta nada. Todo está por encima de su mínimo.' : 'No tienes nada agotado.'}
            </Vacio>
          ) : grupos.map(([categoria, ps]) => (
            <section key={categoria} className="grupo">
              <h2 className="grupo__titulo">{categoria} <span className="num">{ps.length}</span></h2>
              <div className="tabla">
                {ps.map((p) => {
                  const agotado = Number(p.cantidad) <= 0;
                  return (
                    <div
                      key={p.id}
                      className={`fila${agotado ? ' fila--agotado' : ''}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => abrir('detalle', { producto: p })}
                      onKeyDown={(e) => {
                        // Enter y Espacio abren la ficha. preventDefault evita que la misma pulsación
                        // llegue al botón «Cerrar» de la ficha recién abierta y la cierre al instante.
                        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                        e.preventDefault();
                        abrir('detalle', { producto: p });
                      }}
                      aria-label={`${p.nombre}, ${conUnidad(p.cantidad, p.unidad)}`}
                    >
                      <div className="fila__nombre">
                        <strong>{p.nombre}</strong>
                        {agotado ? <span className="tag tag--low">Agotado</span> : p.bajoMinimo ? <span className="tag tag--low">Se acaba</span> : null}
                      </div>
                      <Nivel p={p} />
                      <div className="fila__cantidad num">{conUnidad(p.cantidad, p.unidad)}</div>
                      <div className="fila__acciones" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                        <button type="button" className="icon-btn" aria-label={`Sacar uno de ${p.nombre}`} onClick={() => rapido(p, -1)} disabled={agotado}>
                          <Minus />
                        </button>
                        <button type="button" className="icon-btn" aria-label={`Añadir uno de ${p.nombre}`} onClick={() => rapido(p, 1)}>
                          <Plus />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </>
      )}

      {abierto?.tipo === 'entrada' && <EntradaManual productos={lista} onCerrar={cerrar} onHecho={fusionar} />}
      {abierto?.tipo === 'salida' && <SalidaManual productos={lista} onCerrar={cerrar} onHecho={fusionar} />}
      {abierto?.tipo === 'escaner-entrada' && <FlujoEscaner modo="entrada" productos={lista} onCerrar={cerrar} onHecho={fusionar} />}
      {abierto?.tipo === 'escaner-salida' && <FlujoEscaner modo="salida" productos={lista} onCerrar={cerrar} onHecho={fusionar} />}
      {abierto?.tipo === 'ticket' && <LectorTicket productos={lista} onCerrar={cerrar} onHecho={fusionar} />}
      {abierto?.tipo === 'dictado' && <LectorTicket modo="dictado" productos={lista} onCerrar={cerrar} onHecho={fusionar} />}
      {abierto?.tipo === 'detalle' && (
        <DetalleProducto
          producto={abierto.producto}
          onCerrar={cerrar}
          onGuardado={(p) => fusionar([p])}
          onEliminado={(id) => { setProductos((ps) => ps.filter((x) => x.id !== id)); movimientos.resumen().then(setResumen).catch(() => {}); }}
        />
      )}
    </>
  );
}
