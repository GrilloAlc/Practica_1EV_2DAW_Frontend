// Todas las peticiones al backend pasan por aquí (api.get, api.post, api.put, api.delete).
// Las funciones de cada endpoint están en api/auth.ts, api/properties.ts, api/tickets.ts, api/users.ts y api/stats.ts

// Dirección de la API. Es /api: en local Vite la reenvía al backend de Render (vite.config.ts)
// y en Vercel lo hace vercel.json. VITE_API_URL solo hace falta para llamar a otro servidor directamente
const API_URL = import.meta.env.VITE_API_URL || '/api';

const DEFAULT_ERROR = 'Ha ocurrido un error, inténtalo de nuevo.';

// Marca para que la página de acceso explique que la sesión ha caducado. Guarda la página en la que se estaba,
// para volver a ella después de entrar
export const SESSION_EXPIRED_FLAG = 'sesion-caducada';

// Error de la API con su código HTTP (403, 404…), para que cada página pueda explicar qué ha pasado.
// status 0: no se llegó a hablar con el servidor (sin conexión)
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Código HTTP de un error, si lo tiene
export function getErrorStatus(error: unknown) {
  return error instanceof ApiError ? error.status : null;
}

// Texto del error para enseñarlo en pantalla
export function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  return DEFAULT_ERROR;
}

// Hace una petición al backend con fetch y añade el token si hay sesión iniciada.
// El backend responde unas veces JSON y otras texto, así que se lee como texto y se intenta convertir a JSON
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function request(method: string, url: string, body?: unknown): Promise<any> {
  const headers: Record<string, string> = {};
  const token = localStorage.getItem('token');
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const options: RequestInit = { method: method, headers: headers };
  if (body) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(API_URL + url, options);
  } catch {
    throw new ApiError('No hay conexión con el servidor. Comprueba tu conexión e inténtalo de nuevo.', 0);
  }

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  if (!res.ok) {
    // Token caducado o no válido (dura 2 horas): se borra la sesión y se va a la página de acceso para entrar
    // otra vez y tener un token nuevo. Al entrar se vuelve a la página en la que se estaba.
    // (salvo al cambiar la propia contraseña: ahí un 401 solo quiere decir que la actual no es correcta)
    if (res.status === 401 && token && url !== '/users/me/password') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.setItem(SESSION_EXPIRED_FLAG, window.location.pathname + window.location.search);
      window.location.assign('/acceso');
    }
    let message = DEFAULT_ERROR;
    if (data && typeof data === 'object' && data.message) {
      message = data.message;
    } else if (typeof data === 'string' && data && !data.trim().startsWith('<')) {
      // (si empieza por "<" es una página HTML de error del servidor: no se enseña)
      message = data;
    }
    throw new ApiError(message, res.status);
  }
  return data;
}

// Convierte { page: 1, city: 'Madrid' } en "?page=1&city=Madrid"
function toQuery(params?: Record<string, unknown>) {
  if (!params) return '';
  const parts: string[] = [];
  for (const key in params) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      parts.push(key + '=' + encodeURIComponent(String(value)));
    }
  }
  if (parts.length === 0) return '';
  return '?' + parts.join('&');
}

// Los listados (casas, tickets, usuarios, actividad) llegan paginados del backend
// como { data: [...], pagesData: { page, limit, total, totalPages } }
export const api = {
  get: (url: string, params?: Record<string, unknown>) => request('GET', url + toQuery(params)),
  post: (url: string, body?: unknown) => request('POST', url, body),
  put: (url: string, body?: unknown) => request('PUT', url, body),
  delete: (url: string) => request('DELETE', url),
};
