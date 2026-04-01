import { createContext, useContext, useState } from 'react';

/**
 * AuthContext — Estado global de autenticación
 *
 * Provee:
 *   user        → objeto del usuario logueado (null si no hay sesión)
 *   login(user) → guarda el usuario en estado
 *   logout()    → limpia el usuario
 *   isAuth      → booleano rápido para saber si hay sesión
 *
 * Por ahora el estado vive en memoria. Cuando tengas el backend
 * con Spring, aquí llamarás a la API y guardarás el token JWT.
 */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({ name: 'Ana', isPro: false });

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuth: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
