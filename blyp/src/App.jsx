import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';


// Páginas públicas
import HomePage from './pages/HomePage';

// Páginas privadas
import DashboardPage from './pages/DashboardPage';
import NeveraPage    from './pages/NeveraPage';
import ListasPage    from './pages/ListasPage';
import MensajesPage  from './pages/MensajesPage';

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
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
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

          {/* ── Fallback: ruta desconocida → inicio ── */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}