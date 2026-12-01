import type { Property } from '../types';

export const ROLES = ['CLIENTE', 'AGENTE', 'ADMIN'];
export const PROPERTY_TYPES = ['Casa', 'Piso', 'Terreno', 'Local'];
export const PROPERTY_STATUSES = ['En venta', 'Disponible para alquilar', 'Reservada', 'Vendida', 'Alquilada'];
export const TICKET_STATUSES = ['ABIERTO', 'EN_CURSO', 'PENDIENTE_CLIENTE', 'RESUELTO', 'CERRADO'];
export const TICKET_PRIORITIES = [1, 2, 3];
export const TICKET_CATEGORIES = ['CONSULTA_PROPIEDAD', 'SOLICITUD_VISITA', 'INCIDENCIA_ALQUILER', 'DOCUMENTACION', 'RECLAMACION', 'CUENTA'];

export const roleLabels: Record<string, string> = {
  CLIENTE: 'Cliente',
  AGENTE: 'Agente',
  ADMIN: 'Administrador',
};

export const statusLabels: Record<string, string> = {
  ABIERTO: 'Abierto',
  EN_CURSO: 'En curso',
  PENDIENTE_CLIENTE: 'Pendiente del cliente',
  RESUELTO: 'Resuelto',
  CERRADO: 'Cerrado',
};

const customerStatusLabels: Record<string, string> = {
  ABIERTO: 'Abierta',
  EN_CURSO: 'En curso',
  PENDIENTE_CLIENTE: 'Pendiente de tu respuesta',
  RESUELTO: 'Resuelta',
  CERRADO: 'Cerrada',
};

export function statusLabel(status: string, isCustomer = false) {
  return (isCustomer ? customerStatusLabels[status] : statusLabels[status]) || status;
}

export const priorityLabels: Record<number, string> = {
  1: 'Baja',
  2: 'Media',
  3: 'Alta',
};

export function priorityClass(priority: number) {
  const names: Record<number, string> = { 1: 'baja', 2: 'media', 3: 'alta' };
  return 'priority priority-' + (names[Number(priority)] || 'media');
}

export const categoryLabels: Record<string, string> = {
  CONSULTA_PROPIEDAD: 'Consulta de propiedad',
  SOLICITUD_VISITA: 'Solicitud de visita',
  INCIDENCIA_ALQUILER: 'Incidencia de alquiler',
  DOCUMENTACION: 'Documentación',
  RECLAMACION: 'Reclamación',
  CUENTA: 'Cuenta',
};

const numberFormat = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 });

export function formatNumber(value: number) {
  return numberFormat.format(value);
}

export function isRentStatus(status: string) {
  return status === 'Disponible para alquilar' || status === 'Alquilada';
}

export function formatPrice(property: Property) {
  let text = formatNumber(property.price) + ' €';
  if (isRentStatus(property.status)) {
    text += '/mes';
  }
  return text;
}

function toDate(date?: string | null) {
  if (!date) return null;
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(date?: string | null) {
  const d = toDate(date);
  return d ? d.toLocaleDateString('es-ES') : '—';
}

export function formatDateTime(date?: string | null) {
  const d = toDate(date);
  return d ? d.toLocaleString('es-ES', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
}

export function operationLabel(status: string) {
  if (status === 'En venta') return 'Venta';
  if (status === 'Disponible para alquilar') return 'Alquiler';
  return status;
}

export const typePlurals: Record<string, string> = {
  Casa: 'Casas',
  Piso: 'Pisos',
  Local: 'Locales',
  Terreno: 'Terrenos',
};
