import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';

/*
 * Demo viva de la portada: la despensa y la lista de la compra de verdad, en pequeño.
 * Sola, un «dedo» gasta cosas; lo que baja de su mínimo salta a la lista, se marca y,
 * al terminar la compra, vuelve a la despensa. Si el visitante toca, juega él (y la demo
 * se para hasta que lleva un rato sin tocar). Con «reducir movimiento» no hay demo sola.
 */

const PRODUCTOS = [
  { id: 'leche', nombre: 'Leche', ud: 'l', cant: 2, min: 2, ideal: 6 },
  { id: 'huevos', nombre: 'Huevos', ud: '', cant: 4, min: 6, ideal: 12 },
  { id: 'yogur', nombre: 'Yogur natural', ud: '', cant: 4, min: 2, ideal: 8 },
  { id: 'tomate', nombre: 'Tomate', ud: '', cant: 2, min: 2, ideal: 6 },
];
const MANUAL = { id: 'papel', nombre: 'Papel de horno', meta: 'Añadido por ti', cant: '1' };
const REANUDAR_MS = 12000;

const conUd = (n, ud) => (ud ? `${n} ${ud}` : `${n}`);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const inicial = () => ({
  prods: PRODUCTOS.map((p) => ({ ...p })),
  orden: PRODUCTOS.filter((p) => p.cant <= p.min).map((p) => p.id),
  hechos: ['leche', 'huevos'],
  manual: true,
  ultimo: null,
});

function reducir(s, a) {
  switch (a.tipo) {
    case 'menos': {
      const p = s.prods.find((x) => x.id === a.id);
      if (!p || p.cant <= 0) return s;
      const cant = p.cant - 1;
      const entra = cant <= p.min && !s.orden.includes(p.id);
      return {
        ...s,
        prods: s.prods.map((x) => (x.id === a.id ? { ...x, cant } : x)),
        orden: entra ? [...s.orden, p.id] : s.orden,
        ultimo: entra ? { tipo: 'entra', id: p.id, n: Date.now() } : s.ultimo,
      };
    }
    case 'mas': {
      const p = s.prods.find((x) => x.id === a.id);
      if (!p || p.cant >= 99) return s;
      const cant = p.cant + 1;
      const sale = cant > p.min;
      return {
        ...s,
        prods: s.prods.map((x) => (x.id === a.id ? { ...x, cant } : x)),
        orden: sale ? s.orden.filter((id) => id !== p.id) : s.orden,
        hechos: sale ? s.hechos.filter((id) => id !== p.id) : s.hechos,
      };
    }
    case 'marcar':
      return { ...s, hechos: s.hechos.includes(a.id) ? s.hechos.filter((id) => id !== a.id) : [...s.hechos, a.id] };
    case 'terminar': {
      const comprados = s.hechos;
      return {
        ...s,
        prods: s.prods.map((x) => (comprados.includes(x.id) ? { ...x, cant: x.ideal } : x)),
        orden: s.orden.filter((id) => !comprados.includes(id)),
        hechos: [],
        manual: s.manual && !comprados.includes(MANUAL.id),
      };
    }
    default:
      return s;
  }
}

export default function PortadaViva() {
  const [s, enviar] = useReducer(reducir, undefined, inicial);
  const [aviso, setAviso] = useState('');
  const [dedo, setDedo] = useState({ visible: false, x: 0, y: 0, pulsa: false });
  const caja = useRef(null);
  const estado = useRef(s);
  const usuario = useRef(false);
  const visible = useRef(false);
  const ficha = useRef(null);
  const reanudar = useRef(null);
  const poco = useRef(false);
  const posDedo = useRef(null);
  useLayoutEffect(() => { estado.current = s; }, [s]);

  useEffect(() => {
    poco.current = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  /* ---------- posiciones y vuelos ---------- */
  const centro = useCallback((el) => {
    const c = caja.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
  }, []);

  const volar = useCallback((desde, hasta, texto, tono, retraso = 0) => {
    if (poco.current || !caja.current || !desde || !hasta) return Promise.resolve();
    const a = centro(desde);
    const b = centro(hasta);
    const el = document.createElement('span');
    el.className = `vuelo vuelo--${tono}`;
    el.textContent = texto;
    caja.current.appendChild(el);
    const w = el.offsetWidth / 2;
    const h = el.offsetHeight / 2;
    const alto = Math.min(a.y, b.y) - 46;
    const anim = el.animate(
      [
        { transform: `translate(${a.x - w}px, ${a.y - h}px) scale(.7)`, opacity: 0 },
        { transform: `translate(${a.x - w}px, ${a.y - h - 8}px) scale(1)`, opacity: 1, offset: 0.14 },
        { transform: `translate(${(a.x + b.x) / 2 - w}px, ${alto - h}px) scale(1.06)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${b.x - w}px, ${b.y - h}px) scale(.92)`, opacity: 1, offset: 0.9 },
        { transform: `translate(${b.x - w}px, ${b.y - h}px) scale(.8)`, opacity: 0 },
      ],
      { duration: 860, delay: retraso, easing: 'cubic-bezier(.35,.1,.25,1)', fill: 'both' },
    );
    return anim.finished.catch(() => {}).then(() => el.remove());
  }, [centro]);

  // Cuando algo baja de su mínimo, salta de la despensa a la lista
  useLayoutEffect(() => {
    const u = s.ultimo;
    if (!u || u.tipo !== 'entra' || !caja.current) return;
    const desde = caja.current.querySelector(`[data-desp="${u.id}"]`);
    const hasta = caja.current.querySelector(`[data-lista="${u.id}"]`);
    const p = s.prods.find((x) => x.id === u.id);
    if (!hasta || !p) return;
    if (poco.current) return;
    hasta.classList.add('is-llegando');
    volar(desde, hasta, `${p.nombre} · ${conUd(p.ideal - p.cant, p.ud)}`, 'falta').then(() => {
      hasta.classList.remove('is-llegando');
      hasta.classList.add('is-nuevo');
      setTimeout(() => hasta.classList.remove('is-nuevo'), 900);
    });
  }, [s.ultimo]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminar = useCallback(async () => {
    const st = estado.current;
    if (!st.hechos.length || !caja.current) return;
    if (!poco.current) {
      const vuelos = st.hechos.map((id, i) => {
        const fila = caja.current.querySelector(`[data-lista="${id}"]`);
        fila?.classList.add('is-saliendo');
        const p = st.prods.find((x) => x.id === id);
        const destino = caja.current.querySelector(`[data-desp="${id}"]`) || caja.current.querySelector('.ventana--mini .ventana__barra');
        const texto = p ? `+${conUd(p.ideal - p.cant, p.ud)} ${p.nombre}` : `+1 ${MANUAL.nombre}`;
        return volar(fila, destino, texto, 'entra', i * 110);
      });
      await Promise.race([Promise.all(vuelos), esperar(900 + st.hechos.length * 110)]);
    }
    enviar({ tipo: 'terminar' });
  }, [volar]);

  /* ---------- la demo sola ---------- */
  const pulsar = useCallback(async (selector, token) => {
    const el = caja.current?.querySelector(selector);
    if (!el || token.parar) return false;
    const { x, y } = centro(el);
    const antes = posDedo.current;
    const lejos = !antes || Math.hypot(antes.x - x, antes.y - y) > 4;
    posDedo.current = { x, y };
    setDedo({ visible: true, x, y, pulsa: false });
    await esperar(lejos ? 620 : 140);
    if (token.parar) return false;
    setDedo((d) => ({ ...d, pulsa: true }));
    el.classList.add('is-pulsado');
    await esperar(150);
    el.classList.remove('is-pulsado');
    setDedo((d) => ({ ...d, pulsa: false }));
    return !token.parar;
  }, [centro]);

  const demo = useCallback(async (token) => {
    await esperar(900);
    while (!token.parar) {
      // Gastar hasta que dos cosas bajen de su mínimo
      let nuevas = 0;
      while (nuevas < 2 && !token.parar) {
        const cand = estado.current.prods
          .filter((p) => p.cant > p.min)
          .sort((a, b) => (a.cant - a.min) - (b.cant - b.min));
        if (!cand.length) break;
        const p = cand[0];
        if (!(await pulsar(`[data-menos="${p.id}"]`, token))) return;
        enviar({ tipo: 'menos', id: p.id });
        if (p.cant - 1 <= p.min) { nuevas++; await esperar(1100); } else await esperar(260);
      }
      // Marcar en el súper
      for (const id of estado.current.orden) {
        if (token.parar) return;
        if (estado.current.hechos.includes(id)) continue;
        if (!(await pulsar(`[data-check="${id}"]`, token))) return;
        enviar({ tipo: 'marcar', id });
        await esperar(220);
      }
      if (!(await pulsar('[data-terminar]', token))) return;
      await terminar();
      await esperar(1800);
    }
  }, [terminar, pulsar]);

  const arrancar = useCallback(() => {
    if (poco.current || usuario.current || !visible.current || ficha.current) return;
    const token = { parar: false };
    ficha.current = token;
    demo(token).finally(() => {
      if (ficha.current === token) ficha.current = null;
    });
  }, [demo]);

  const parar = useCallback(() => {
    if (ficha.current) ficha.current.parar = true;
    ficha.current = null;
    posDedo.current = null;
    setDedo((d) => ({ ...d, visible: false }));
  }, []);

  useEffect(() => {
    const el = caja.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting && !document.hidden;
      if (visible.current) arrancar(); else parar();
    }, { threshold: 0.35 });
    io.observe(el);
    const alCambiar = () => {
      if (document.hidden) { visible.current = false; parar(); }
    };
    document.addEventListener('visibilitychange', alCambiar);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', alCambiar); parar(); clearTimeout(reanudar.current); };
  }, [arrancar, parar]);

  // El visitante toca: para la demo y la retoma tras un rato sin tocar
  const tocaUsuario = (e) => {
    if (!e.isTrusted) return;
    usuario.current = true;
    parar();
    clearTimeout(reanudar.current);
    reanudar.current = setTimeout(() => { usuario.current = false; arrancar(); }, REANUDAR_MS);
  };

  /* ---------- acciones del visitante ---------- */
  const decir = (t) => setAviso(t);
  const menos = (p) => {
    if (p.cant <= 0) return;
    enviar({ tipo: 'menos', id: p.id });
    if (p.cant - 1 <= p.min && !s.orden.includes(p.id)) decir(`${p.nombre} entra en la lista de la compra`);
    else decir(`${p.nombre}: quedan ${conUd(p.cant - 1, p.ud)}`);
  };
  const mas = (p) => {
    enviar({ tipo: 'mas', id: p.id });
    decir(p.cant + 1 > p.min && s.orden.includes(p.id) ? `${p.nombre} sale de la lista` : `${p.nombre}: quedan ${conUd(p.cant + 1, p.ud)}`);
  };
  const alTerminar = async () => {
    const n = s.hechos.length;
    await terminar();
    decir(`${n} ${n === 1 ? 'cosa entra' : 'cosas entran'} en la despensa`);
  };

  /* ---------- pintar ---------- */
  const lista = s.orden.map((id) => s.prods.find((p) => p.id === id)).filter(Boolean);
  const total = lista.length + (s.manual ? 1 : 0);
  const enCarro = s.hechos.filter((id) => id === MANUAL.id ? s.manual : s.orden.includes(id)).length;

  return (
    <div
      className="portada__vista viva"
      ref={caja}
      role="group"
      aria-label="Demostración de Blyp: despensa y lista de la compra"
      onPointerDown={tocaUsuario}
      onKeyDown={tocaUsuario}
    >
      <p className="viva__pista">
        <span className="viva__punto" aria-hidden="true" />
        Pruébalo: gasta algo con «−» y mira la lista
      </p>

      <div className="ventana">
        <div className="ventana__barra">
          <span>Lista de la compra</span>
          <span className="ventana__dato">
            {total} {total === 1 ? 'cosa' : 'cosas'} · {enCarro} en el carro
          </span>
        </div>
        {lista.length > 0 && <div className="ventana__grupo">Se está acabando</div>}
        {lista.length === 0 && <div className="ventana__vacia">Tienes de todo. Gasta algo en la despensa 👇</div>}
        {lista.map((p) => {
          const hecho = s.hechos.includes(p.id);
          return (
            <div key={p.id} data-lista={p.id} className={`ventana__item${hecho ? ' is-hecho' : ''}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={hecho}
                aria-label={`${p.nombre} en el carro`}
                data-check={p.id}
                className={`ventana__check${hecho ? ' is-on' : ''}`}
                onClick={() => enviar({ tipo: 'marcar', id: p.id })}
              />
              <span className="ventana__nombre">
                <strong>{p.nombre}</strong>
                <small>{p.cant === 0 ? 'Quedan 0' : `Quedan ${conUd(p.cant, p.ud)} · mínimo ${p.min}`}</small>
              </span>
              <span key={p.ideal - p.cant} className="ventana__cant num cambia">{conUd(p.ideal - p.cant, p.ud)}</span>
            </div>
          );
        })}
        {s.manual && (
          <>
            <div className="ventana__grupo">Añadido a mano</div>
            <div data-lista={MANUAL.id} className={`ventana__item${s.hechos.includes(MANUAL.id) ? ' is-hecho' : ''}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={s.hechos.includes(MANUAL.id)}
                aria-label={`${MANUAL.nombre} en el carro`}
                className={`ventana__check${s.hechos.includes(MANUAL.id) ? ' is-on' : ''}`}
                onClick={() => enviar({ tipo: 'marcar', id: MANUAL.id })}
              />
              <span className="ventana__nombre">
                <strong>{MANUAL.nombre}</strong>
                <small>{MANUAL.meta}</small>
              </span>
              <span className="ventana__cant num">{MANUAL.cant}</span>
            </div>
          </>
        )}
        <div className="ventana__carro">
          <span><strong key={enCarro} className="cambia">{enCarro}</strong> de {total} en el carro</span>
          <button type="button" className="ventana__boton" data-terminar disabled={!enCarro} onClick={alTerminar}>
            Terminar compra
          </button>
        </div>
      </div>

      <div className="ventana ventana--mini">
        <div className="ventana__barra"><span>Despensa</span></div>
        {s.prods.map((p) => {
          const pct = Math.max(4, Math.min(100, (p.cant / p.ideal) * 100));
          const bajo = p.cant <= p.min;
          return (
            <div key={p.id} data-desp={p.id} className="ventana__fila">
              <strong>{p.nombre}</strong>
              <span className={`ventana__nivel${bajo ? ' is-bajo' : ''}`}><span style={{ width: `${pct}%` }} /></span>
              <span key={p.cant} className="num cambia">{conUd(p.cant, p.ud)}</span>
              <span className="ventana__botones">
                <button type="button" data-menos={p.id} aria-label={`Gastar 1 de ${p.nombre}`} disabled={p.cant <= 0} onClick={() => menos(p)}>
                  <Minus aria-hidden="true" />
                </button>
                <button type="button" data-mas={p.id} aria-label={`Añadir 1 de ${p.nombre}`} onClick={() => mas(p)}>
                  <Plus aria-hidden="true" />
                </button>
              </span>
            </div>
          );
        })}
      </div>

      <span
        className={`viva__dedo${dedo.visible ? ' is-visible' : ''}${dedo.pulsa ? ' is-pulsa' : ''}`}
        style={{ transform: `translate(${dedo.x}px, ${dedo.y}px)` }}
        aria-hidden="true"
      />
      <p className="sr-only" aria-live="polite">{aviso}</p>
    </div>
  );
}
