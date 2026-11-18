import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Botón con menú desplegable.
 * opciones: [{ Icono, titulo, detalle, alElegir }]
 */
export default function Menu({ texto, Icono, opciones, variante = 'secondary', derecha = false }) {
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e) => { if (!raiz.current?.contains(e.target)) setAbierto(false); };
    const tecla = (e) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  return (
    <div className={`menu${derecha ? ' menu--derecha' : ''}`} ref={raiz}>
      <button
        type="button"
        className={`btn btn--${variante}`}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((a) => !a)}
      >
        {Icono && <Icono />}
        {texto}
        <ChevronDown style={{ width: 15, height: 15, marginRight: -4, opacity: 0.7 }} />
      </button>
      {abierto && (
        <div className="menu__lista" role="menu" id={id}>
          {opciones.map(({ Icono: I, titulo, detalle, alElegir }) => (
            <button
              key={titulo}
              type="button"
              role="menuitem"
              className="menu__item"
              onClick={() => { setAbierto(false); alElegir(); }}
            >
              {I && <I aria-hidden="true" />}
              <span><strong>{titulo}</strong>{detalle && <small>{detalle}</small>}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
