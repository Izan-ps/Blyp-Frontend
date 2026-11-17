import { Minus, Plus } from 'lucide-react';

/** Selector de cantidad con botones y campo editable (admite decimales con coma). */
export default function Cantidad({ valor, onCambio, min = 0, paso = 1, etiqueta = 'Cantidad', compacto = false }) {
  const n = Number(valor) || 0;
  const fijar = (v) => onCambio(Math.max(min, Math.round(v * 1000) / 1000));

  return (
    <div className={`cantidad${compacto ? ' cantidad--compacta' : ''}`}>
      <button type="button" className="cantidad__btn" onClick={() => fijar(n - paso)} disabled={n - paso < min} aria-label="Menos">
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
        onBlur={() => fijar(parseFloat(String(valor).replace(',', '.')) || min)}
      />
      <button type="button" className="cantidad__btn" onClick={() => fijar(n + paso)} aria-label="Más">
        <Plus />
      </button>
    </div>
  );
}
