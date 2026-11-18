import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Ventana modal sobre <dialog>: hoja inferior en móvil, diálogo centrado en escritorio.
 * El navegador se encarga del foco y de cerrar con Escape.
 */
export default function Hoja({ abierta, onCerrar, titulo, subtitulo, children, pie, ancho = 480 }) {
  const ref = useRef(null);

  const origen = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) {
      origen.current = document.activeElement;
      d.showModal();
      // En formularios, el foco va al primer campo y no al botón «Cerrar»
      d.querySelector('.hoja__cuerpo input:not([type=hidden]):not([type=checkbox]), .hoja__cuerpo textarea')?.focus();
    }
    if (!abierta && d.open) d.close();
  }, [abierta]);

  // Al cerrarse (también al desmontarse), el foco vuelve a donde estaba. Si ese botón ya no existe
  // (p. ej. «A mano» de la despensa vacía), va al título de la pantalla en vez de perderse.
  useEffect(() => () => {
    const volver = origen.current;
    requestAnimationFrame(() => {
      if (volver && volver.isConnected) volver.focus();
      else {
        const h1 = document.querySelector('main h1');
        if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); }
      }
    });
  }, []);

  return (
    <dialog
      ref={ref}
      className="hoja"
      style={{ '--hoja-ancho': `${ancho}px` }}
      onCancel={(e) => { e.preventDefault(); onCerrar(); }}
      onClick={(e) => { if (e.target === ref.current) onCerrar(); }}
      aria-labelledby="hoja-titulo"
    >
      {abierta && (
        <div className="hoja__panel">
          <header className="hoja__cabecera">
            <div>
              <h2 id="hoja-titulo" className="hoja__titulo">{titulo}</h2>
              {subtitulo && <p className="hoja__subtitulo">{subtitulo}</p>}
            </div>
            <button type="button" className="icon-btn" onClick={onCerrar} aria-label="Cerrar">
              <X />
            </button>
          </header>
          <div className="hoja__cuerpo">{children}</div>
          {pie && <footer className="hoja__pie">{pie}</footer>}
        </div>
      )}
    </dialog>
  );
}
