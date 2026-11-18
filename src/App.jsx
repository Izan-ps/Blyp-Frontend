import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SesionProvider, useSesion } from './lib/sesion';
import { AvisosProvider } from './components/Avisos';
import Marco from './components/Marco';
import { onServidorLento } from './lib/api';

const Inicio = lazy(() => import('./pages/Inicio'));
const Entrar = lazy(() => import('./pages/Entrar'));
const Registro = lazy(() => import('./pages/Registro'));
const Verificar = lazy(() => import('./pages/Verificar'));
const Legal = lazy(() => import('./pages/Legal'));
const NoEncontrada = lazy(() => import('./pages/NoEncontrada'));
const Despensa = lazy(() => import('./pages/Despensa'));
const Compra = lazy(() => import('./pages/Compra'));
const Movimientos = lazy(() => import('./pages/Movimientos'));
const Cuenta = lazy(() => import('./pages/Cuenta'));
const Pro = lazy(() => import('./pages/Pro'));
const Gastos = lazy(() => import('./pages/Gastos'));
const Recetas = lazy(() => import('./pages/Recetas'));

const TITULOS = {
  '/despensa': 'Despensa', '/compra': 'Lista de la compra', '/movimientos': 'Movimientos', '/cuenta': 'Cuenta', '/pro': 'Blyp Pro', '/gastos': 'Gastos', '/recetas': 'Recetas',
  '/entrar': 'Entrar', '/registro': 'Crear cuenta', '/verificar': 'Verifica tu correo', '/verificar-2fa': 'Verificación',
};

function Titulo() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (TITULOS[pathname]) document.title = `${TITULOS[pathname]} · Blyp`;
  }, [pathname]);
  return null;
}

function Privada({ children }) {
  const { sesion } = useSesion();
  return sesion ? children : <Navigate to="/entrar" replace />;
}

function SoloPro({ children }) {
  const { sesion } = useSesion();
  return sesion?.isPro ? children : <Navigate to="/pro" replace />;
}

function SoloInvitado({ children }) {
  const { sesion } = useSesion();
  return sesion ? <Navigate to="/despensa" replace /> : children;
}

function AvisoServidorLento() {
  const [lento, setLento] = useState(false);
  useEffect(() => onServidorLento(setLento), []);
  return lento ? <div className="servidor-lento" role="status">Despertando el servidor… La primera vez puede tardar hasta un minuto.</div> : null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SesionProvider>
        <AvisosProvider>
          <Titulo />
          <AvisoServidorLento />
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/entrar" element={<SoloInvitado><Entrar /></SoloInvitado>} />
              <Route path="/registro" element={<SoloInvitado><Registro /></SoloInvitado>} />
              <Route path="/verificar" element={<Verificar modo="email" />} />
              <Route path="/verificar-2fa" element={<Verificar modo="2fa" />} />
              <Route path="/privacidad" element={<Legal documento="privacidad" />} />
              <Route path="/terminos" element={<Legal documento="terminos" />} />
              <Route path="/cookies" element={<Legal documento="cookies" />} />
              <Route path="/aviso-legal" element={<Legal documento="aviso-legal" />} />

              <Route element={<Privada><Marco /></Privada>}>
                <Route path="/despensa" element={<Despensa />} />
                <Route path="/compra" element={<Compra />} />
                <Route path="/movimientos" element={<Movimientos />} />
                <Route path="/cuenta" element={<Cuenta />} />
                <Route path="/pro" element={<Pro />} />
                <Route path="/gastos" element={<SoloPro><Gastos /></SoloPro>} />
                <Route path="/recetas" element={<SoloPro><Recetas /></SoloPro>} />
              </Route>

              {/* Rutas de la versión anterior */}
              <Route path="/login" element={<Navigate to="/entrar" replace />} />
              <Route path="/register" element={<Navigate to="/registro" replace />} />
              <Route path="/verify-email" element={<Navigate to="/verificar" replace />} />
              <Route path="/dashboard" element={<Navigate to="/despensa" replace />} />
              <Route path="/fridge" element={<Navigate to="/despensa" replace />} />
              <Route path="/lists" element={<Navigate to="/compra" replace />} />
              <Route path="/account" element={<Navigate to="/cuenta" replace />} />
              <Route path="/upgrade" element={<Navigate to="/pro" replace />} />
              <Route path="/expenses" element={<Navigate to="/gastos" replace />} />
              <Route path="/recipes" element={<Navigate to="/recetas" replace />} />
              <Route path="/settings" element={<Navigate to="/cuenta" replace />} />
              <Route path="/privacy" element={<Navigate to="/privacidad" replace />} />
              <Route path="/terms" element={<Navigate to="/terminos" replace />} />

              <Route path="*" element={<NoEncontrada />} />
            </Routes>
          </Suspense>
        </AvisosProvider>
      </SesionProvider>
    </BrowserRouter>
  );
}
