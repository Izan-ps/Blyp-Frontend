import { createContext, useContext, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const STORAGE_KEY = 'blyp_auth';

const AuthContext = createContext(null);

// Lee la sesión guardada en sessionStorage. Se usa como valor inicial del estado
// para que el usuario siga logado al recargar la página dentro de la misma pestaña.
// sessionStorage se borra al cerrar la pestaña, a diferencia de localStorage.
function leerSesion() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(leerSesion);

  function guardarSesion(data) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSession(data);
  }

  function borrarSesion() {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  async function register(nombre, email, password) {
    const res = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Error al registrarse');
    // No se guarda sesión: el backend crea el usuario como no verificado y envía
    // un código por email. RegisterPage redirige a /verify-email para completar el proceso.
  }

  async function verificarEmail(email, codigo) {
    const res = await fetch(`${API}/api/auth/verificar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, codigo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Código incorrecto o caducado');
    guardarSesion(data);
  }

  async function reenviarCodigo(email) {
    const res = await fetch(`${API}/api/auth/reenviar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Error al reenviar el código');
  }

  async function login(email, password) {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Error al iniciar sesión');
    // Si el usuario tiene 2FA activo, el backend devuelve { pendiente2fa: true, email }.
    // En ese caso NO se guarda sesión todavía — LoginPage redirige a /verify-2fa
    // pasando el email por query param para que el usuario introduzca el código.
    if (data.pendiente2fa) return { pendiente2fa: true, email: data.email };
    guardarSesion(data);
    return { pendiente2fa: false };
  }

  async function verificar2fa(email, codigo) {
    const res = await fetch(`${API}/api/auth/verificar-2fa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, codigo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Código incorrecto o caducado');
    guardarSesion(data);
  }

  function logout() {
    borrarSesion();
  }

  // Actualiza isPro y nombre en la sesión activa sin cerrar sesión.
  // Se llama desde DashboardPage tras redirigir de Stripe (?upgraded=1)
  // para reflejar el cambio de rol sin forzar un nuevo login.
  async function refreshUser() {
    if (!session?.token) return;
    try {
      const res = await fetch(`${API}/api/cuenta/perfil`, {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (!res.ok) return;
      const perfil = await res.json();
      guardarSesion({ ...session, isPro: perfil.isPro, nombre: perfil.nombre });
    } catch { /* silently ignore */ }
  }

  // session = { token, nombre, email, isPro } | null
  const user   = session ? { name: session.nombre, email: session.email, isPro: session.isPro } : null;
  const token  = session?.token ?? null;
  const isAuth = !!session;

  return (
    <AuthContext.Provider value={{ user, token, isAuth, login, register, verificarEmail, reenviarCodigo, verificar2fa, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
