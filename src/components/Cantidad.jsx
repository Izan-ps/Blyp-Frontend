import { Minus, Plus } from 'lucide-react';

/** Selector de cantidad con botones y campo editable (admite decimales con coma). */
export default function Cantidad({ valor, onCambio, min = 0, max = 9999, paso = 1, etiqueta = 'Cantidad', compacto = false }) {
  const n = Number(valor) || 0;
  // «Cantidad de Leche» → los botones se anuncian «Uno menos de Leche» / «Uno más de Leche»
  const de = etiqueta.startsWith('Cantidad de ') ? etiqueta.slice(12) : null;
  const fijar = (v) => onCambio(Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)));

  return (
    <div className={`cantidad${compacto ? ' cantidad--compacta' : ''}`}>
      <button type="button" className="cantidad__btn" onClick={() => fijar(n - paso)} disabled={n - paso < min} aria-label={de ? `Uno menos de ${de}` : 'Menos'}>
        <Minus />
      </button>
      <input
        className="cantidad__valor num"
        inputMode="decimal"
        aria-label={etiqueta}
        value={String(valor).replace('.', ',')}
        onChange={(e) => {
          const limpio = e.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
          onCambio(limpio === '' ? '' : limpio);
        }}
        // Al tocar el campo se selecciona el número: escribir encima lo sustituye en vez de añadir cifras (1 → 112)
        onFocus={(e) => e.target.select()}
        onBlur={() => fijar(parseFloat(String(valor).replace(',', '.')) || min)}
      />
      <button type="button" className="cantidad__btn" onClick={() => fijar(n + paso)} disabled={n + paso > max} aria-label={de ? `Uno más de ${de}` : 'Más'}>
        <Plus />
      </button>
    </div>
  );
}
