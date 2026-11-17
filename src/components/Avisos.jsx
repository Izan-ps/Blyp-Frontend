import { createContext, useCallback, useContext, useRef, useState } from 'react';

const AvisosContext = createContext(() => {});

/** Avisos breves en la parte inferior. Opcionalmente con una acción ("Deshacer"). */
export function AvisosProvider({ children }) {
  const [aviso, setAviso] = useState(null);
  const temporizador = useRef(null);

  const avisar = useCallback((texto, { accion, alPulsar, tipo = 'info', duracion = 4500 } = {}) => {
    clearTimeout(temporizador.current);
    const id = Date.now();
    setAviso({ id, texto, accion, alPulsar, tipo });
    temporizador.current = setTimeout(() => setAviso((a) => (a?.id === id ? null : a)), duracion);
  }, []);

  return (
    <AvisosContext.Provider value={avisar}>
      {children}
      <div className="avisos" role="status" aria-live="polite">
        {aviso && (
          <div key={aviso.id} className={`aviso aviso--${aviso.tipo}`}>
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
        )}
      </div>
    </AvisosContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAvisos() {
  return useContext(AvisosContext);
}
