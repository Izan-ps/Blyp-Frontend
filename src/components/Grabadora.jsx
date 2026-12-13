import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { tipoAudio } from '../lib/audio';

/** Tope de una grabación: de sobra para decir lo que hay en una nevera y en los armarios. */
const MAX_SEG = 120;

const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Botón de micrófono: un toque para empezar y otro para terminar (o se corta solo a los 2 minutos).
 * Al terminar llama a onAudio(blob). El anillo del botón se mueve con la voz para que se vea que escucha.
 */
export default function Grabadora({ onAudio, onError, disabled }) {
  const [grabando, setGrabando] = useState(false);
  const [seg, setSeg] = useState(0);
  const boton = useRef(null);
  const rec = useRef(null);
  const stream = useRef(null);
  const audioCtx = useRef(null);
  const intervalo = useRef(null);
  const animacion = useRef(null);

  function soltar() {
    clearInterval(intervalo.current);
    cancelAnimationFrame(animacion.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    audioCtx.current?.close?.().catch(() => {});
    stream.current = null;
    audioCtx.current = null;
    boton.current?.style.setProperty('--nivel', '0');
  }

  // Si se cierra la hoja grabando, se apaga el micrófono sin enviar nada
  useEffect(() => () => {
    if (rec.current?.state === 'recording') {
      rec.current.onstop = null;
      rec.current.stop();
    }
    soltar();
  }, []);

  function parar() {
    if (rec.current?.state === 'recording') rec.current.stop();
  }

  async function empezar() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      stream.current = s;
      const tipo = tipoAudio();
      const r = new MediaRecorder(s, tipo ? { mimeType: tipo, audioBitsPerSecond: 32000 } : undefined);
      const trozos = [];
      r.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
      r.onstop = () => {
        soltar();
        setGrabando(false);
        onAudio(new Blob(trozos, { type: r.mimeType || tipo || 'audio/webm' }));
      };
      r.start(1000);
      rec.current = r;
      setSeg(0);
      setGrabando(true);
      const inicio = Date.now();
      intervalo.current = setInterval(() => {
        const s2 = Math.floor((Date.now() - inicio) / 1000);
        setSeg(s2);
        if (s2 >= MAX_SEG) parar();
      }, 250);
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        audioCtx.current = ctx;
        const analizador = ctx.createAnalyser();
        analizador.fftSize = 256;
        ctx.createMediaStreamSource(s).connect(analizador);
        const muestras = new Uint8Array(analizador.fftSize);
        const pintar = () => {
          analizador.getByteTimeDomainData(muestras);
          let pico = 0;
          for (const v of muestras) pico = Math.max(pico, Math.abs(v - 128));
          boton.current?.style.setProperty('--nivel', String(Math.min(1, pico / 48)));
          animacion.current = requestAnimationFrame(pintar);
        };
        pintar();
      } catch { /* sin medidor de volumen: se graba igual */ }
    } catch (e) {
      soltar();
      setGrabando(false);
      onError(e?.name === 'NotAllowedError' || e?.name === 'SecurityError'
        ? 'Blyp no tiene permiso para usar el micrófono. Actívalo en los ajustes del navegador o escríbelo abajo.'
        : 'No hemos podido usar el micrófono. Puedes escribirlo abajo.');
    }
  }

  return (
    <div className="grabadora">
      <button
        ref={boton}
        type="button"
        className={`grabadora__boton ${grabando ? 'is-grabando' : ''}`}
        onClick={grabando ? parar : empezar}
        disabled={disabled}
        aria-label={grabando ? 'Terminar de grabar' : 'Empezar a grabar'}
      >
        {grabando ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}
      </button>
      <p className="grabadora__estado" aria-live="polite">
        {grabando
          ? <><strong className="num">{reloj(seg)}</strong> Te escuchamos. Pulsa otra vez cuando acabes.</>
          : 'Pulsa el micrófono y di lo que tienes.'}
      </p>
    </div>
  );
}
