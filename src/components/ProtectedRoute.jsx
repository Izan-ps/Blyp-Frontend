import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute — Protege rutas privadas
 *
 * Si el usuario NO está logueado → redirige a /login
 * Si el usuario SÍ está logueado → muestra el contenido normalmente
 *
 * Uso:
 *   <Route path="/minevera" element={<ProtectedRoute><MiNevera /></ProtectedRoute>} />
 */
export default function ProtectedRoute({ children }) {
  const { isAuth } = useAuth();

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
