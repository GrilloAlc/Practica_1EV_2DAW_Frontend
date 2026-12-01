import { api } from './client';
import type { Page, Property } from '../types';

export interface PropertyFilters {
  status?: string;
  type?: string;
  priceMin?: string;
  priceMax?: string;
  city?: string;
  areaMin?: string;
  areaMax?: string;
  province?: string;
  postalCode?: string;
  isActive?: 'true' | 'false' | '';
  orderBy?: 'createdAt' | 'price' | 'area';
  orden?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

const PROPERTIES_PER_PAGE = 50;

export async function getPropertiesPage(filters: PropertyFilters = {}): Promise<Page<Property>> {
  const limit = filters.limit || PROPERTIES_PER_PAGE;
  const isActive = filters.isActive ?? 'true';
  return api.get('/properties', { ...filters, isActive, limit });
}

export async function getProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  return (await getPropertiesPage(filters)).data;
}

export async function getProperty(id: string): Promise<Property> {
  return api.get('/properties/' + encodeURIComponent(id));
}

export async function createProperty(data: Partial<Property>): Promise<Property> {
  return api.post('/properties', data);
}

export async function updateProperty(id: string, data: Partial<Property>): Promise<Property> {
  return api.put('/properties/' + id, data);
}

export async function deactivateProperty(id: string) {
  await api.delete('/properties/' + id);
}

export async function updatePropertyStatus(id: string, status: string): Promise<Property> {
  return api.put('/properties/' + id + '/status', { status });
}

export async function reactivateProperty(id: string) {
  await api.put('/properties/' + id + '/reactivate');
}
