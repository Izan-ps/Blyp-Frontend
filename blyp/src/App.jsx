import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';


// Páginas públicas
import HomePage       from './pages/HomePage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import PrivacidadPage from './pages/PrivacidadPage';
import TerminosPage   from './pages/TerminosPage';
import CookiesPage    from './pages/CookiesPage';
import ContactoPage   from './pages/ContactoPage';

// Páginas privadas
import DashboardPage from './pages/DashboardPage';
import NeveraPage    from './pages/NeveraPage';
import ListasPage    from './pages/ListasPage';
import MensajesPage  from './pages/MensajesPage';
import GastosPage    from './pages/GastosPage';
import RecetasPage   from './pages/RecetasPage';
import CuentaPage    from './pages/CuentaPage';

// Páginas que crearemos más adelante
// import LoginPage     from './pages/LoginPage';
// import RegisterPage  from './pages/RegisterPage';
// import MiNeveraPage  from './pages/MiNeveraPage';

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
    <BrowserRouter>
      <AuthProvider>
        <FaviconSync />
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
          <Route path="/cuenta"        element={<RequireAuth><CuentaPage /></RequireAuth>} />
          <Route path="/configuracion" element={<RequireAuth><CuentaPage /></RequireAuth>} />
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
      </AuthProvider>
    </BrowserRouter>
  );
}