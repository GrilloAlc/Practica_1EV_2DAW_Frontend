import { api } from './client';
import type { Page, User } from '../types';

interface UserFilters {
  role?: string;
  isActive?: boolean;
  name?: string;
  email?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getUsersPage(params: UserFilters = {}): Promise<Page<User>> {
  const limit = params.limit || 50;
  const name = params.name ? escapeRegex(params.name) : undefined;
  const email = params.email ? escapeRegex(params.email) : undefined;
  return api.get('/users', { ...params, name, email, limit });
}

export async function getUser(id: string): Promise<User> {
  return api.get('/users/' + id);
}

export async function searchUsers(role: string, text: string, limit = 5): Promise<Pick<User, '_id' | 'name' | 'email' | 'role'>[]> {
  if (!text.trim()) return [];
  return api.get('/users/search', { role, q: escapeRegex(text.trim()), limit });
}

interface NewUser {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
}

export async function createUser(data: NewUser): Promise<void> {
  await api.post('/users', { ...data, isActive: true });
}

export async function updateUser(id: string, data: { name: string; phone: string }): Promise<User> {
  return api.put('/users/' + id, data);
}

export async function setUserPassword(id: string, password: string): Promise<void> {
  await api.put('/users/' + id + '/password', { password });
}

export async function getAllUsers(params: Omit<UserFilters, 'page' | 'limit'> = {}): Promise<User[]> {
  const first = await getUsersPage({ ...params, page: 1, limit: 50 });
  const pages = Math.min(first.pagesData.totalPages || 1, 20);
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => getUsersPage({ ...params, page: i + 2, limit: 50 }).then((p) => p.data)));
  return [...first.data, ...rest.flat()];
}

export async function updateMe(data: { name: string; phone: string }): Promise<User> {
  return api.put('/users/me', data);
}

export async function changeMyPassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.put('/users/me/password', { currentPassword, newPassword });
}

export function passwordProblem(password: string, repeat: string) {
  if (password.length < 8) return 'La contraseña tiene que tener al menos 8 caracteres.';
  if (password !== repeat) return 'Las dos contraseñas no coinciden.';
  return '';
}

export async function changeRole(id: string, role: string): Promise<User> {
  return api.put('/users/' + id + '/role', { role });
}

export async function setUserActive(id: string, active: boolean): Promise<User> {
  return api.put('/users/' + id + (active ? '/activate' : '/deactivate'));
}
