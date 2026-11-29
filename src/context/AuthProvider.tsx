import { useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './useAuth';
import * as authApi from '../api/auth';
import type { User } from '../types';

// Recupera la sesión guardada al recargar la página
function getSavedUser(): User | null {
  const saved = localStorage.getItem('user');
  if (saved && localStorage.getItem('token')) {
    // Si lo guardado está estropeado, se empieza sin sesión en vez de romper toda la web
    try {
      const user = JSON.parse(saved);
      if (user && typeof user.name === 'string' && typeof user.role === 'string') return user;
    } catch {
      // Sigue abajo: sesión borrada
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  return null;
}

// Sesión de toda la web (se pone alrededor de todas las rutas en App.tsx).
// Guarda el usuario con sesión y las funciones para entrar, registrarse, salir y actualizar el perfil.
// Cualquier componente lo lee con useAuth(): el menú, ProtectedRoute, el perfil, los tickets…
// El token y el usuario se guardan en localStorage para no perder la sesión al recargar
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getSavedUser());

  // El login solo devuelve el token. Los datos del usuario se piden después a /users/me
  async function login(email: string, password: string) {
    const token = await authApi.login(email, password);
    localStorage.setItem('token', token);
    try {
      const me = await authApi.getMe();
      localStorage.setItem('user', JSON.stringify(me));
      setUser(me);
      return me;
    } catch (err) {
      localStorage.removeItem('token');
      throw err;
    }
  }

  // El registro no devuelve token: se registra y luego se inicia sesión con los mismos datos
  async function register(form: { name: string; email: string; password: string; phone?: string }) {
    await authApi.register(form);
    return login(form.email, form.password);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  function updateUser(newUser: User) {
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
