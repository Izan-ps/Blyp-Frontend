import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const AvisosContext = createContext(() => {});

/** Avisos breves en la parte inferior. Opcionalmente con una acción ("Deshacer"). */
export function AvisosProvider({ children }) {
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef(null);

  const programar = useCallback((id, ms) => {
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso((a) => (a?.id === id ? null : a)), ms);
  }, []);

  const avisar = useCallback((texto, { accion, alPulsar, tipo = 'info', duracion } = {}) => {
    const id = Date.now();
    setAviso({ id, texto, accion, alPulsar, tipo });
    // Con «Deshacer» dura más, para que dé tiempo a llegar al botón
    programar(id, duracion ?? (accion ? 7000 : 4500));
  }, [programar]);

  // La zona de avisos es un popover: así se pinta por encima de cualquier ventana (<dialog>) abierta.
  // Sin esto, un error al guardar dentro de una ventana quedaba escondido detrás de ella.
  const zona = useRef(null);
  useEffect(() => {
    const el = zona.current;
    if (!el?.showPopover) return;
    try {
      if (el.matches(':popover-open')) el.hidePopover();
      if (aviso) el.showPopover();
    } catch { /* navegador sin popover: se ve como siempre */ }
  }, [aviso]);

  return (
    <AvisosContext.Provider value={avisar}>
      {children}
      <div ref={zona} popover="manual" className="avisos" role="status" aria-live="polite">
        {contenido()}
      </div>
    </AvisosContext.Provider>
  );

  function contenido() {
    if (!aviso) return null;
    return (
          <div key={aviso.id} className={`aviso aviso--${aviso.tipo}`}
            // Mientras el ratón o el foco están encima, no desaparece
            onMouseEnter={() => clearTimeout(temporizador.current)}
            onFocus={() => clearTimeout(temporizador.current)}
            onMouseLeave={() => programar(aviso.id, 3000)}
            onBlur={() => programar(aviso.id, 3000)}>
            <span>{aviso.texto}</span>
            {aviso.accion && (
              <button
                type="button"
                className="aviso__accion"
                onClick={() => { aviso.alPulsar?.(); setAviso(null); }}
              >
                {aviso.accion}
              </button>
            )}
          </div>
    );
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAvisos() {
  return useContext(AvisosContext);
}
