import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Ventana modal sobre <dialog>: hoja inferior en móvil, diálogo centrado en escritorio.
 * El navegador se encarga del foco y de cerrar con Escape.
 */
export default function Hoja({ abierta, onCerrar, titulo, subtitulo, children, pie, ancho = 480 }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);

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
