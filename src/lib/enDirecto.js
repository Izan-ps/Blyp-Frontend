import { useEffect, useRef } from 'react';
import { BASE, ID_CLIENTE, leerSesion } from './api';

/**
 * Lista de la compra en directo: mantiene abierta una conexión con el servidor (SSE) y, cuando
 * alguien de la casa cambia la lista o la despensa, vuelve a cargarla al momento.
 * Se usa fetch (y no EventSource) para mandar el token en la cabecera y no en la dirección.
 * Si la conexión se corta, se reintenta sola; y el repaso cada 30 s de useAlVolver queda de respaldo.
 */
export function useCompraEnDirecto(cargar) {
  const cargarRef = useRef(cargar);
  useEffect(() => { cargarRef.current = cargar; }, [cargar]);

  useEffect(() => {
    let control = null;
    let reintento = null;
    let espera = 2000;
    let cerrado = false;

    async function conectar() {
      if (cerrado || document.visibilityState !== 'visible') return;
      const token = leerSesion()?.token;
      if (!token) return;
      const actual = new AbortController();
      control = actual;
      try {
        const res = await fetch(`${BASE}/api/compra/eventos`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream' },
          signal: actual.signal,
          cache: 'no-store',
        });
        if (!res.ok || !res.body) throw new Error('sin conexión en directo');
        espera = 2000;
        const lector = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let pendiente = '';
        for (;;) {
          const { value, done } = await lector.read();
          if (done) break;
          pendiente += value.replace(/\r\n/g, '\n');
          let fin;
          while ((fin = pendiente.indexOf('\n\n')) >= 0) {
            const bloque = pendiente.slice(0, fin);
            pendiente = pendiente.slice(fin + 2);
            if (!/^event: ?compra$/m.test(bloque)) continue; // latidos y comentarios
            const origen = bloque.match(/^data: ?(.*)$/m)?.[1] ?? '';
            if (origen !== ID_CLIENTE) cargarRef.current(); // el cambio lo hizo otra persona (u otra pestaña)
          }
        }
      } catch {
        if (actual.signal.aborted) return; // la cerramos nosotros (pantalla oculta o salir de la lista)
      }
      if (cerrado || control !== actual) return;
      control = null;
      reintento = setTimeout(conectar, espera);
      espera = Math.min(espera * 2, 30000);
    }

    // Con la app en segundo plano no hace falta la conexión: se cierra y se abre al volver
    function alCambiarVisibilidad() {
      if (document.visibilityState === 'visible') {
        if (!control) { clearTimeout(reintento); espera = 2000; conectar(); }
      } else {
        clearTimeout(reintento);
        control?.abort();
        control = null;
      }
    }

    conectar();
    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    return () => {
      cerrado = true;
      clearTimeout(reintento);
      control?.abort();
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, []);
}
