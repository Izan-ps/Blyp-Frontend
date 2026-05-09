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

  async function login(email, password) {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Error al iniciar sesión');
    guardarSesion(data);
  }

  async function register(nombre, email, password) {
    const res = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Error al registrarse');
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
    <AuthContext.Provider value={{ user, token, isAuth, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
