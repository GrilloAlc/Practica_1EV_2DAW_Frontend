import { useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './useAuth';
import * as authApi from '../api/auth';
import type { User } from '../types';

function getSavedUser(): User | null {
  const saved = localStorage.getItem('user');
  if (saved && localStorage.getItem('token')) {
    try {
      const user = JSON.parse(saved);
      if (user && typeof user.name === 'string' && typeof user.role === 'string') return user;
    } catch {
      return clearSavedSession();
    }
    return clearSavedSession();
  }
  return null;
}

function clearSavedSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getSavedUser());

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
