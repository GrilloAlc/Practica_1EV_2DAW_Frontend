import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../utils/labels';

// GET /api/tickets/options: categorías, prioridades y estados válidos, tal y como los define el backend.
// Se pide una vez. Mientras llegan (o si falla) se usan las listas de utils/labels.ts
export interface TicketOptions {
  categories: string[];
  priorities: number[];
  statuses: string[];
}

const LOCAL_OPTIONS: TicketOptions = { categories: TICKET_CATEGORIES, priorities: TICKET_PRIORITIES, statuses: TICKET_STATUSES };
let optionsCache: Promise<TicketOptions> | null = null;

export function useTicketOptions() {
  const [options, setOptions] = useState(LOCAL_OPTIONS);
  useEffect(() => {
    optionsCache ??= api.get('/tickets/options').catch(() => {
      optionsCache = null;
      return LOCAL_OPTIONS;
    });
    let current = true;
    optionsCache.then((o) => {
      if (current) setOptions(o);
    });
    return () => {
      current = false;
    };
  }, []);
  return options;
}
