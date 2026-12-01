const API_URL = '/api';

const DEFAULT_ERROR = 'Ha ocurrido un error, inténtalo de nuevo.';

export const SESSION_EXPIRED_FLAG = 'sesion-caducada';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getErrorStatus(error: unknown) {
  return error instanceof ApiError ? error.status : null;
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  return DEFAULT_ERROR;
}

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
      message = data;
    }
    throw new ApiError(message, res.status);
  }
  return data;
}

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

export const api = {
  get: (url: string, params?: Record<string, unknown>) => request('GET', url + toQuery(params)),
  post: (url: string, body?: unknown) => request('POST', url, body),
  put: (url: string, body?: unknown) => request('PUT', url, body),
  delete: (url: string) => request('DELETE', url),
};
