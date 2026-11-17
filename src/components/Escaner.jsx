import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, BrowserCodeReader } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import { Keyboard } from 'lucide-react';

const FORMATOS = [
  BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E,
];

/**
 * Visor de cámara que lee un código de barras y llama a `onCodigo` una sola vez.
 * Incluye la opción de teclear el código si la cámara no está disponible.
 */
export default function Escaner({ onCodigo }) {
  const video = useRef(null);
  const sinCamara = typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia;
  const [errorCamara, setError] = useState(null);
  const error = sinCamara ? 'Este navegador no permite usar la cámara.' : errorCamara;
  const [manual, setManual] = useState(false);
  const [codigo, setCodigo] = useState('');
  const alLeer = useRef(onCodigo);
  useEffect(() => { alLeer.current = onCodigo; }, [onCodigo]);

  useEffect(() => {
    if (manual || sinCamara) return;

    const lector = new BrowserMultiFormatReader(
      new Map([[DecodeHintType.POSSIBLE_FORMATS, FORMATOS], [DecodeHintType.TRY_HARDER, true]]),
      { delayBetweenScanAttempts: 120 },
    );
    let terminado = false;
    let controles = null;
    let stream = null;

    // Estira el contraste antes de decodificar: mejora mucho la lectura con poca luz
    const dibujoOriginal = BrowserCodeReader.drawImageOnCanvas;
    BrowserCodeReader.drawImageOnCanvas = function contraste(ctx, src) {
      ctx.drawImage(src, 0, 0);
      const { width, height } = ctx.canvas;
      if (!width || !height) return;
      const img = ctx.getImageData(0, 0, width, height);
      const d = img.data;
      let lo = 255, hi = 0;
      for (let i = 0; i < d.length; i += 4) {
        const v = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      const rango = hi - lo || 1;
      for (let i = 0; i < d.length; i += 4) {
        const v = ((((d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8) - lo) * 255) / rango;
        d[i] = d[i + 1] = d[i + 2] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
      ctx.putImageData(img, 0, 0);
    };

    const parar = () => {
      try { controles?.stop(); } catch { /* ya parado */ }
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      if (video.current) video.current.srcObject = null;
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      .then((s) => {
        if (terminado) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        video.current.srcObject = s;
        return lector.decodeFromVideoElement(video.current, (resultado, _err, c) => {
          controles = c;
          if (terminado || !resultado) return;
          terminado = true;
          navigator.vibrate?.(40);
          parar();
          alLeer.current(resultado.getText());
        });
      })
      .catch(() => {
        if (!terminado) setError('No hemos podido abrir la cámara. Revisa los permisos o escribe el código.');
      });

    return () => {
      terminado = true;
      parar();
      BrowserCodeReader.drawImageOnCanvas = dibujoOriginal;
    };
  }, [manual, sinCamara]);

  if (manual || error) {
    return (
      <form
        className="escaner-manual"
        onSubmit={(e) => {
          e.preventDefault();
          const limpio = codigo.replace(/\D/g, '');
          if (limpio.length >= 6) onCodigo(limpio);
        }}
      >
        {error && <p className="aviso-linea">{error}</p>}
        <div className="field">
          <label className="label" htmlFor="codigo-manual">Código de barras</label>
          <input
            id="codigo-manual"
            className="input num"
            inputMode="numeric"
            autoComplete="off"
            placeholder="8410000000000"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            autoFocus
          />
          <span className="hint">Son los números que hay debajo de las barras.</span>
        </div>
        <div className="fila-botones">
          {!error && <button type="button" className="btn btn--ghost" onClick={() => setManual(false)}>Usar la cámara</button>}
          <button type="submit" className="btn btn--primary" disabled={codigo.replace(/\D/g, '').length < 6}>Buscar</button>
        </div>
      </form>
    );
  }

  return (
    <div className="escaner">
      <div className="escaner__visor">
        <video ref={video} autoPlay playsInline muted />
        <div className="escaner__marco" aria-hidden="true"><span /></div>
      </div>
      <div className="escaner__pie">
        <p>Centra el código de barras en el recuadro.</p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setManual(true)}>
          <Keyboard /> Escribirlo
        </button>
      </div>
    </div>
  );
}
