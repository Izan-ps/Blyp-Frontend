import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Páginas públicas
const HomePage       = lazy(() => import('./pages/HomePage'));
const LoginPage      = lazy(() => import('./pages/LoginPage'));
const RegisterPage   = lazy(() => import('./pages/RegisterPage'));
const PrivacidadPage = lazy(() => import('./pages/PrivacidadPage'));
const TerminosPage   = lazy(() => import('./pages/TerminosPage'));
const CookiesPage    = lazy(() => import('./pages/CookiesPage'));
const ContactoPage   = lazy(() => import('./pages/ContactoPage'));

// Páginas privadas
const DashboardPage       = lazy(() => import('./pages/DashboardPage'));
const CambiarPasswordPage = lazy(() => import('./pages/CambiarPasswordPage'));
const NeveraPage          = lazy(() => import('./pages/NeveraPage'));
const ListasPage          = lazy(() => import('./pages/ListasPage'));
const MensajesPage        = lazy(() => import('./pages/MensajesPage'));
const GastosPage          = lazy(() => import('./pages/GastosPage'));
const RecetasPage         = lazy(() => import('./pages/RecetasPage'));
const CuentaPage          = lazy(() => import('./pages/CuentaPage'));

/**
 * App — Define todas las rutas de la aplicación
 *
 * Rutas públicas (sin sesión):
 *   /           → HomePage
 *   /login      → LoginPage
 *   /register   → RegisterPage
 *
 * Rutas privadas (requieren sesión):
 *   /minevera   → MiNeveraPage  (y todas las páginas internas que vengan)
 *
 * Cualquier ruta desconocida redirige a /
 */
function FaviconSync() {
  const { user } = useAuth();
  const isPro = user?.isPro ?? false;

  useEffect(() => {
    const link = document.querySelector("link[rel~='icon']");
    if (link) {
      link.href = isPro ? '/Blyp-Pro-Icon.svg' : '/Blyp-Normal-Icon.svg';
    }
  }, [isPro]);

  return null;
}

function RequireAuth({ children }) {
  const { isAuth } = useAuth();
  if (!isAuth) return <Navigate to="/" replace />;
  return children;
}

function RequirePro({ children }) {
  const { user } = useAuth();
  if (!user?.isPro) return <Navigate to="/dashboard" replace />;
  return children;
}

function RedirectIfAuth({ children }) {
  const { isAuth } = useAuth();
  if (isAuth) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <FaviconSync />
          <Suspense fallback={null}>
          <Routes>

          {/* ── Rutas públicas ── */}
          <Route path="/" element={<HomePage />} />

          <Route path="/login"    element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
          <Route path="/register" element={<RedirectIfAuth><RegisterPage /></RedirectIfAuth>} />

          {/* ── Rutas privadas ── */}
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/nevera"    element={<RequireAuth><NeveraPage /></RequireAuth>} />
          <Route path="/listas"    element={<RequireAuth><ListasPage /></RequireAuth>} />
          <Route path="/mensajes"  element={<RequireAuth><MensajesPage /></RequireAuth>} />
          <Route path="/cuenta"                    element={<RequireAuth><CuentaPage /></RequireAuth>} />
          <Route path="/configuracion"             element={<RequireAuth><CuentaPage /></RequireAuth>} />
          <Route path="/cuenta/cambiar-password"   element={<RequireAuth><CambiarPasswordPage /></RequireAuth>} />
          <Route path="/gastos"  element={<RequireAuth><RequirePro><GastosPage /></RequirePro></RequireAuth>} />
          <Route path="/recetas" element={<RequireAuth><RequirePro><RecetasPage /></RequirePro></RequireAuth>} />

          {/* ── Rutas públicas adicionales ── */}
          <Route path="/privacidad" element={<PrivacidadPage />} />
          <Route path="/terminos"   element={<TerminosPage />} />
          <Route path="/cookies"    element={<CookiesPage />} />
          <Route path="/contacto"   element={<ContactoPage />} />

          {/* ── Fallback: ruta desconocida → inicio ── */}
          <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}