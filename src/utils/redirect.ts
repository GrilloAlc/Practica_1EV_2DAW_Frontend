export function homeForRole(role: string) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'AGENTE') return '/agente/tickets';
  return '/mis-tickets';
}

const TICKETS_BY_ROLE: Record<string, string> = {
  CLIENTE: '/mis-tickets',
  AGENTE: '/agente/tickets',
  ADMIN: '/admin/tickets',
};

const AREA_BY_ROLE: Record<string, string> = {
  CLIENTE: '/mis-tickets',
  AGENTE: '/agente',
  ADMIN: '/admin',
};

function isInsidePath(path: string, base: string) {
  return path === base || path.startsWith(base + '/');
}

export function pageAfterLogin(from: string | undefined, role: string) {
  const home = homeForRole(role);
  if (!from || from === '/' || isInsidePath(from, '/acceso')) return home;

  const path = from.split('?')[0];

  const ticket = path.match(/^\/(?:mis-tickets|agente\/tickets|admin\/tickets)\/([^/]+)$/);
  if (ticket && ticket[1] !== 'nuevo') {
    return `${TICKETS_BY_ROLE[role] || '/mis-tickets'}/${ticket[1]}`;
  }

  const privateAreas = Object.entries(AREA_BY_ROLE);
  const area = privateAreas.find(([, base]) => isInsidePath(path, base));
  if (area) return area[0] === role ? from : home;

  return from;
}
