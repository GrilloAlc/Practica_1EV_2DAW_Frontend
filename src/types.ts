export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  isActive: boolean;
}

export interface Property {
  _id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  price: number;
  area?: number;
  image?: string;
  images?: string[];
  isActive: boolean;
  createdAt?: string;
  address: {
    street: string;
    number?: string;
    city: string;
    province: string;
    postalCode: string;
    coordinates?: { lat: number; lng: number };
  };
}

export interface Ticket {
  _id: string;
  code: string;
  subject: string;
  description: string;
  category: string;
  priority: number;
  status: string;
  customer: { _id: string; name: string; email?: string };
  agent: { _id: string; name: string; email?: string } | null;
  reopenRequested: boolean;
  closedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface TicketDetailData {
  ticket: Ticket;
  messages: Message[];
  history: StatusChange[];
}

export interface StatusChange {
  _id: string;
  oldStatus: string | null;
  newStatus: string;
  changedAt: string;
  changedBy: { _id: string; name: string; email?: string; role?: string };
}

export interface Message {
  _id: string;
  body: string;
  createdAt: string;
  author: { _id: string; name: string; email?: string; role?: string };
}

export interface TicketStats {
  total: number;
  abiertos: number;
  enCurso: number;
  pendienteCliente: number;
  resueltos: number;
  cerrados: number;
  sinAsignar: number;
}

export interface Page<T> {
  data: T[];
  pagesData: { page: number; limit: number; total: number; totalPages: number };
}
