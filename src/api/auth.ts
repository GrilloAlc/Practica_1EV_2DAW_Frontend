import { api, ApiError, getErrorStatus } from './client';
import type { User } from '../types';

// POST /api/users/login → { token }. Si falla, el backend responde 401 "Usuario o contraseña incorrectos"
// (el mismo mensaje exista o no el correo) o 403 si la cuenta está desactivada
export async function login(email: string, password: string): Promise<string> {
  try {
    const data = await api.post('/users/login', { email, password });
    return data.token;
  } catch (err) {
    // El 403 del backend solo dice "Usuario inactivo": aquí se explica qué hacer
    if (getErrorStatus(err) === 403) throw new ApiError('Esta cuenta está desactivada. Escríbenos para volver a activarla.', 403);
    throw err;
  }
}

// POST /api/users/register: crea la cuenta (siempre CLIENTE). 400 si faltan datos, 409 si el correo o el
// nombre ya existen; el mensaje del backend dice cuál
export async function register(data: { name: string; email: string; password: string; phone?: string }): Promise<void> {
  await api.post('/users/register', data);
}

// GET /api/users/me → usuario del token
export async function getMe(): Promise<User> {
  return api.get('/users/me');
}
