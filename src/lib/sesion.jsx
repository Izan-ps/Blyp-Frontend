import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CLAVE_SESION, cuenta, leerSesion, onSesionCaducada } from './api';

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  const guardar = useCallback((datos) => {
    const s = { token: datos.token, nombre: datos.nombre, email: datos.email, isPro: !!datos.isPro };
    try { localStorage.setItem(CLAVE_SESION, JSON.stringify(s)); } catch { /* modo privado */ }
    setSesion(s);
  }, []);

  /** Vuelve a pedir el perfil (p. ej. al volver de pagar en Stripe) y actualiza el plan. */
  const aplicarPerfil = useCallback((perfil) => {
    const actual = leerSesion();
    if (!actual?.token) return null;
    const s = { ...actual, nombre: perfil.nombre, isPro: !!perfil.isPro };
    try { localStorage.setItem(CLAVE_SESION, JSON.stringify(s)); } catch { /* modo privado */ }
    setSesion(s);
    return s;
  }, []);

  const refrescar = useCallback(async () => aplicarPerfil(await cuenta.perfil()), [aplicarPerfil]);

  const salir = useCallback(() => {
    try {
      localStorage.removeItem(CLAVE_SESION);
      localStorage.removeItem('blyp_compra_marcados');
    } catch { /* nada */ }
    setSesion(null);
  }, []);

  useEffect(() => { onSesionCaducada(salir); }, [salir]);

  // Al abrir la app se comprueba el plan por si cambió (pago o cancelación en otro dispositivo)
  useEffect(() => {
    if (leerSesion()?.token) cuenta.perfil().then(aplicarPerfil).catch(() => {});
  }, [aplicarPerfil]);

  const valor = useMemo(() => ({ sesion, guardar, salir, refrescar }), [sesion, guardar, salir, refrescar]);
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSesion() {
  return useContext(SesionContext);
}
