import { createContext, useContext, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const STORAGE_KEY = 'blyp_auth';

const AuthContext = createContext(null);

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
    // No guardamos sesión — el usuario debe verificar su email primero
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

  // session = { token, nombre, email, isPro } | null
  const user   = session ? { name: session.nombre, email: session.email, isPro: session.isPro } : null;
  const token  = session?.token ?? null;
  const isAuth = !!session;

  return (
    <AuthContext.Provider value={{ user, token, isAuth, login, register, verificarEmail, reenviarCodigo, verificar2fa, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
