import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';


// Páginas públicas
import HomePage from './pages/HomePage';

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

function RequirePro({ children }) {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const isPro     = user?.isPro ?? false;

  useEffect(() => {
    if (!isPro) {
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isPro, navigate]);

  if (!isPro) return null;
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

          {/* Descomenta cuando tengas las páginas creadas: */}
          {/* <Route path="/login"    element={<LoginPage />} /> */}
          {/* <Route path="/register" element={<RegisterPage />} /> */}

          {/* ── Rutas privadas ── */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/nevera"    element={<NeveraPage />} />
          <Route path="/listas"    element={<ListasPage />} />
          <Route path="/mensajes"  element={<MensajesPage />} />
          <Route path="/cuenta"          element={<CuentaPage />} />
          <Route path="/configuracion"   element={<CuentaPage />} />
          <Route path="/gastos"    element={<RequirePro><GastosPage /></RequirePro>} />
          <Route path="/recetas"   element={<RequirePro><RecetasPage /></RequirePro>} />

          {/* ── Fallback: ruta desconocida → inicio ── */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}