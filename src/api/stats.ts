import { api } from './client';
import type { Page } from '../types';

export interface Dashboard {
  users: { active: number; inactive: number };
  properties: { active: number; inactive: number };
  sinAsignar: number;
  recentActivity: {
    messages: {
      _id: string;
      body: string;
      createdAt: string;
      author: { _id: string; name: string; role?: string } | null;
      ticket: { _id: string; code: string; subject: string } | null;
    }[];
  };
}

export interface AgentLoad {
  agentId: string;
  name: string;
  email: string;
  total: number;
  abiertos: number;
  resueltos: number;
  cerrados: number;
}

export interface StatsRange {
  from?: string;
  to?: string;
}

export function rangeParams(range: StatsRange = {}) {
  return {
    from: range.from ? new Date(range.from + 'T00:00:00').toISOString() : undefined,
    to: range.to ? new Date(range.to + 'T23:59:59.999').toISOString() : undefined,
  };
}

export interface PropertyStats {
  active: number;
  inactive: number;
  vendidas: number;
  alquiladas: number;
  reservadas: number;
}

export interface UserStats {
  roles: { _id: string; total: number }[];
  active: number;
  inactive: number;
}

export async function getPropertyStats(range: StatsRange = {}): Promise<PropertyStats> {
  return api.get('/stats/properties', rangeParams(range));
}

export async function getUserStats(): Promise<UserStats> {
  return api.get('/stats/users');
}

export interface ActivityEntry {
  _id: string;
  oldStatus: string | null;
  newStatus: string;
  changedAt?: string;
  createdAt?: string;
  ticket: { _id: string; code: string; subject: string } | null;
  changedBy: { _id: string; name: string; role?: string } | null;
}

export async function getActivityPage(page = 1, limit = 25): Promise<Page<ActivityEntry>> {
  return api.get('/ticket-history', { page, limit });
}

export async function getDashboard(range: StatsRange = {}): Promise<Dashboard> {
  return api.get('/stats/dashboard', rangeParams(range));
}

export async function getTicketsByAgent(range: StatsRange = {}): Promise<AgentLoad[]> {
  return api.get('/stats/tickets/by-agent', rangeParams(range));
}
