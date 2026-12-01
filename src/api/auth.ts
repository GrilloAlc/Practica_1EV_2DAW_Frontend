import { api, ApiError, getErrorStatus } from './client';
import type { User } from '../types';

export async function login(email: string, password: string): Promise<string> {
  try {
    const data = await api.post('/users/login', { email, password });
    return data.token;
  } catch (err) {
    if (getErrorStatus(err) === 403) throw new ApiError('Esta cuenta está desactivada. Escríbenos para volver a activarla.', 403);
    throw err;
  }
}

export async function register(data: { name: string; email: string; password: string; phone?: string }): Promise<void> {
  await api.post('/users/register', data);
}

export async function getMe(): Promise<User> {
  return api.get('/users/me');
}
