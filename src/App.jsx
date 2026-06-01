import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Páginas públicas — accesibles sin sesión
const HomePage           = lazy(() => import('./pages/HomePage'));
const LoginPage          = lazy(() => import('./pages/LoginPage'));
const RegisterPage       = lazy(() => import('./pages/RegisterPage'));
const VerifyEmailPage    = lazy(() => import('./pages/VerifyEmailPage'));
const Verify2FAPage      = lazy(() => import('./pages/Verify2FAPage'));
const PrivacyPage        = lazy(() => import('./pages/PrivacyPage'));
const TermsPage          = lazy(() => import('./pages/TermsPage'));
const CookiesPage        = lazy(() => import('./pages/CookiesPage'));
const ContactPage        = lazy(() => import('./pages/ContactPage'));
const NotFoundPage       = lazy(() => import('./pages/NotFoundPage'));

// Páginas privadas — requieren sesión activa (JWT en sessionStorage)
const DashboardPage      = lazy(() => import('./pages/DashboardPage'));
const ChangePasswordPage = lazy(() => import('./pages/ChangePasswordPage'));
const FridgePage         = lazy(() => import('./pages/FridgePage'));
const ListsPage          = lazy(() => import('./pages/ListsPage'));
const MessagesPage       = lazy(() => import('./pages/MessagesPage'));
const ExpensesPage       = lazy(() => import('./pages/ExpensesPage'));
const RecipesPage        = lazy(() => import('./pages/RecipesPage'));
const AccountPage        = lazy(() => import('./pages/AccountPage'));
const UpgradePage        = lazy(() => import('./pages/UpgradePage'));
const AdminPage          = lazy(() => import('./pages/AdminPage'));

// FaviconSync: cambia el favicon dinámicamente según si el usuario tiene plan Pro o no.
// Se monta dentro de AuthProvider para tener acceso al contexto de sesión.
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

// Guards de navegación: componentes inline que envuelven rutas en el árbol de Routes.
// RequireAuth → redirige a "/" si no hay sesión activa.
// RequirePro  → redirige a "/upgrade" si el usuario no tiene plan Pro.
// RedirectIfAuth → redirige al dashboard si ya hay sesión (evita que un usuario logado acceda a login/register).
function RequireAuth({ children }) {
  const { isAuth } = useAuth();
  if (!isAuth) return <Navigate to="/" replace />;
  return children;
}

function RequirePro({ children }) {
  const { user } = useAuth();
  if (!user?.isPro) return <Navigate to="/upgrade" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { token, user } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (user && !user.isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function RedirectIfAuth({ children }) {
  const { isAuth } = useAuth();
  if (isAuth) return <Navigate to="/dashboard" replace />;
  return children;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <FaviconSync />
          <Suspense fallback={null}>
          <Routes>

          {/* ── Rutas públicas ── */}
          <Route path="/" element={<RedirectIfAuth><HomePage /></RedirectIfAuth>} />

          <Route path="/login"        element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
          <Route path="/register"     element={<RedirectIfAuth><RegisterPage /></RedirectIfAuth>} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/verify-2fa"   element={<Verify2FAPage />} />

          {/* ── Rutas privadas ── */}
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/fridge"    element={<RequireAuth><FridgePage /></RequireAuth>} />
          <Route path="/lists"     element={<RequireAuth><ListsPage /></RequireAuth>} />
          <Route path="/messages"  element={<RequireAuth><MessagesPage /></RequireAuth>} />
          <Route path="/account"                  element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="/settings"                 element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="/account/change-password"  element={<RequireAuth><ChangePasswordPage /></RequireAuth>} />
          <Route path="/upgrade"   element={<RequireAuth><UpgradePage /></RequireAuth>} />
          <Route path="/expenses"  element={<RequireAuth><RequirePro><ExpensesPage /></RequirePro></RequireAuth>} />
          <Route path="/recipes"   element={<RequireAuth><RequirePro><RecipesPage /></RequirePro></RequireAuth>} />

          {/* ── Panel de administración ── */}
          <Route path="/admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />

          {/* ── Rutas legales públicas ── */}
          <Route path="/privacy"  element={<PrivacyPage />} />
          <Route path="/terms"    element={<TermsPage />} />
          <Route path="/cookies"  element={<CookiesPage />} />
          <Route path="/contact"  element={<ContactPage />} />

          {/* ── Fallback: ruta desconocida ── */}
          <Route path="*" element={<NotFoundPage />} />

          </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}