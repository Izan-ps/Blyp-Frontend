import { useCallback, useEffect, useMemo, useState } from 'react';
import { Cabecera } from '../components/Marco';
import Vacio from '../components/Vacio';
import { movimientos } from '../lib/api';
import { cantidad, horaDe, nombreDia } from '../lib/formato';

const TIPOS = [
  { id: '', texto: 'Todo' },
  { id: 'ENTRADA', texto: 'Entradas' },
  { id: 'SALIDA', texto: 'Salidas' },
  { id: 'AJUSTE', texto: 'Correcciones' },
];

const PERIODOS = [
  { dias: 7, texto: '7 días' },
  { dias: 30, texto: '30 días' },
  { dias: 90, texto: '3 meses' },
];

const ORIGEN = {
  MANUAL: 'Apuntado a mano',
  CODIGO: 'Escaneado',
  TICKET: 'Desde un ticket',
  COMPRA: 'Lista de la compra',
  AJUSTE: 'Corrección de stock',
};

function signo(m) {
  const n = Number(m.cantidad);
  if (m.tipo === 'ENTRADA') return `+${cantidad(n)}`;
  if (m.tipo === 'SALIDA') return `−${cantidad(n)}`;
  return n >= 0 ? `+${cantidad(n)}` : `−${cantidad(-n)}`;
}

export default function Movimientos() {
  const [tipo, setTipo] = useState('');
  const [dias, setDias] = useState(30);
  const [cargado, setCargado] = useState({ clave: null, datos: null });
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  const clave = `${dias}-${tipo}`;
  const lista = cargado.clave === clave ? cargado.datos : null;

  const cargar = useCallback(() => {
    movimientos.listar(dias, tipo || undefined)
      .then((datos) => { setCargado({ clave: `${dias}-${tipo}`, datos }); setError(''); })
      .catch((e) => setError(e.message));
  }, [dias, tipo]);

  useEffect(() => { cargar(); }, [cargar]);
  useEffect(() => { movimientos.resumen().then(setResumen).catch(() => {}); }, []);

  const porDia = useMemo(() => {
    const g = new Map();
    (lista ?? []).forEach((m) => {
      const clave = m.fecha.slice(0, 10);
      if (!g.has(clave)) g.set(clave, []);
      g.get(clave).push(m);
    });
    return [...g.entries()];
  }, [lista]);

  const maxConsumo = Math.max(1, ...(resumen?.masConsumidos ?? []).map((c) => Number(c.cantidad)));

  return (
    <>
      <Cabecera titulo="Movimientos" descripcion="Todo lo que ha entrado y salido de casa." />

      <div className="mov-layout">
        <div>
          <div className="herramientas">
            <div className="segmentos" role="group" aria-label="Tipo">
              {TIPOS.map((t) => (
                <button key={t.id} type="button" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>{t.texto}</button>
              ))}
            </div>
            <label className="sr-only" htmlFor="periodo">Periodo</label>
            <select id="periodo" className="select" style={{ width: 'auto', height: 38 }} value={dias} onChange={(e) => setDias(Number(e.target.value))}>
              {PERIODOS.map((p) => <option key={p.dias} value={p.dias}>Últimos {p.texto}</option>)}
            </select>
          </div>

          {error && (
            <div className="error-bloque">
              <span>{error}</span>
              <button type="button" className="btn btn--secondary btn--sm" onClick={cargar}>Reintentar</button>
            </div>
          )}

          {!lista && !error && (
            <div className="tabla">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="mov"><div className="skeleton" style={{ height: 14, width: 40 }} /><div className="skeleton" style={{ height: 14, width: '60%' }} /><div className="skeleton" style={{ height: 12, width: 36 }} /></div>
              ))}
            </div>
          )}

          {lista && lista.length === 0 && (
            <Vacio titulo="Sin movimientos">
              {tipo ? 'No hay movimientos de este tipo en el periodo elegido.' : 'Cuando entre o salga algo de tu despensa lo verás aquí, día a día.'}
            </Vacio>
          )}

          {porDia.map(([dia, ms]) => {
            const entradas = ms.filter((m) => m.tipo === 'ENTRADA').length;
            const salidas = ms.filter((m) => m.tipo === 'SALIDA').length;
            return (
              <section key={dia} className="dia">
                <h2 className="dia__titulo">
                  <span>{nombreDia(ms[0].fecha)}</span>
                  <span>
                    {[entradas && `${entradas} ${entradas === 1 ? 'entrada' : 'entradas'}`, salidas && `${salidas} ${salidas === 1 ? 'salida' : 'salidas'}`].filter(Boolean).join(' · ')}
                  </span>
                </h2>
                <div className="tabla">
                  {ms.map((m) => (
                    <div key={m.id} className="mov">
                      <span className={`signo signo--${m.tipo.toLowerCase()}`}>{signo(m)}</span>
                      <div style={{ minWidth: 0 }}>
                        <div className="mov__nombre">{m.nombre}</div>
                        <div className="mov__origen">{ORIGEN[m.origen]}</div>
                      </div>
                      <span className="mov__hora">{horaDe(m.fecha)}</span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="mov-lateral">
          {resumen && (
            <div className="panel">
              <h2 className="panel__titulo">Últimos 7 días</h2>
              <div className="semana">
                <div><strong className="num">{resumen.entradasSemana}</strong><span>entradas</span></div>
                <div><strong className="num">{resumen.salidasSemana}</strong><span>salidas</span></div>
              </div>
            </div>
          )}
          {resumen?.masConsumidos?.length > 0 && (
            <div className="panel">
              <h2 className="panel__titulo">Lo que más gastas · 30 días</h2>
              <ol className="ranking">
                {resumen.masConsumidos.map((c) => (
                  <li key={c.nombre}>
                    <span>{c.nombre}</span>
                    <span className="num" style={{ color: 'var(--ink-2)' }}>{cantidad(c.cantidad)}</span>
                    <span className="ranking__barra"><span style={{ width: `${(Number(c.cantidad) / maxConsumo) * 100}%` }} /></span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
