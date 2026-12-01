import { api } from './client';
import type { Page, Ticket, TicketDetailData, TicketStats } from '../types';
import { rangeParams } from './stats';
import type { StatsRange } from './stats';

export interface TicketOptions {
  categories: string[];
  priorities: number[];
  statuses: string[];
}

export async function getTicketOptions(): Promise<TicketOptions> {
  return api.get('/tickets/options');
}

const DELETED_USER = { _id: '', name: 'Usuario eliminado' };

function cleanTicket(t: Ticket): Ticket {
  return { ...t, priority: Number(t.priority) || 2, customer: t.customer || DELETED_USER, agent: t.agent || null };
}

function cleanTicketDetail(d: TicketDetailData): TicketDetailData {
  return {
    ticket: cleanTicket(d.ticket),
    messages: (d.messages || []).map((m) => ({ ...m, author: m.author || DELETED_USER })),
    history: (d.history || []).map((h) => ({ ...h, changedBy: h.changedBy || DELETED_USER })),
  };
}

export interface TicketFilters {
  status?: string;
  priority?: number;
  category?: string;
  customerName?: string;
  agentName?: string;
  unassigned?: boolean;
  reopenRequested?: boolean;
  sortBy?: 'prioridad';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export async function getTicketsPage(filters: TicketFilters = {}): Promise<Page<Ticket>> {
  const res: Page<Ticket> = await api.get('/tickets', {
    ...filters,
    unassigned: filters.unassigned ? 'true' : undefined,
    reopenRequested: filters.reopenRequested ? 'true' : undefined,
  });
  return { ...res, data: res.data.map(cleanTicket) };
}

export async function getTicket(id: string): Promise<TicketDetailData> {
  return cleanTicketDetail(await api.get('/tickets/' + id));
}

export async function addMessage(ticket: Ticket, body: string) {
  await api.post('/ticket-messages', { ticketId: ticket._id, body });
}

export async function createTicket(data: { subject: string; description: string; category: string }): Promise<Ticket> {
  return api.post('/tickets', data);
}

export async function assignTicket(id: string, agentId: string) {
  await api.put('/tickets/' + id + '/assign', { agentId });
}

export async function updatePriority(id: string, priority: number) {
  await api.put('/tickets/' + id + '/priority', { priority });
}

export async function updateStatus(id: string, status: string) {
  await api.put('/tickets/' + id + '/status', { newStatus: status });
}

export async function reopenTicket(id: string) {
  await api.post('/tickets/' + id + '/reopen');
}

export async function denyReopen(id: string) {
  await api.put('/tickets/' + id + '/reopen-request/deny');
}

export async function getTicketStats(options: StatsRange & { agentId?: string } = {}): Promise<TicketStats> {
  return api.get('/stats/tickets', { ...rangeParams(options), agentId: options.agentId });
}
