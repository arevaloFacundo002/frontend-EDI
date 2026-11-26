import type { CreateTaskInput, Task, TaskFilters, TaskStatus } from '../types/task';

// Base de la API. EXPO_PUBLIC_ es el prefijo que Expo expone al código del cliente.
const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api/v1'
).replace(/\/+$/, '');

// Traducción interfaz (español) -> API (inglés).
const STATUS_TO_API: Record<TaskStatus, string> = {
  todas: 'all',
  pendientes: 'pending',
  completadas: 'completed',
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isAbortError(error: unknown): boolean {
  return (error as { name?: string } | null)?.name === 'AbortError';
}

function defaultMessage(status: number): string {
  if (status === 400) return 'Los datos enviados no son válidos.';
  if (status === 404) return 'La tarea no existe (quizás ya fue eliminada).';
  if (status >= 500) return 'El servidor tuvo un problema. Probá de nuevo en un momento.';
  return `Error inesperado (HTTP ${status}).`;
}

function extractMessage(data: unknown): string | null {
  if (data && typeof data === 'object') {
    const body = data as { error?: unknown; message?: unknown };
    if (typeof body.error === 'string') return body.error;
    if (typeof body.message === 'string') return body.message;
  }
  return null;
}

// Función central: TODAS las peticiones pasan por acá.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch (error) {
    if (isAbortError(error)) throw error; // cancelación intencional: no es un fallo
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisá tu conexión.');
  }

  // Se lee como texto: un 204 (DELETE) no tiene cuerpo y response.json() fallaría.
  const text = await response.text();
  let data: unknown;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = undefined;
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, extractMessage(data) ?? defaultMessage(response.status));
  }
  return data as T;
}

export const tasksService = {
  async list(filters: TaskFilters = {}, signal?: AbortSignal): Promise<Task[]> {
    const params = new URLSearchParams();
    const search = (filters.search ?? '').trim();
    if (search) params.append('search', search);
    params.append('status', STATUS_TO_API[filters.status ?? 'todas']);
    const data = await request<Task[]>(`/tasks?${params.toString()}`, { signal });
    // TypeScript no valida el JSON real: comprobamos que sea un array.
    if (!Array.isArray(data)) throw new ApiError(500, 'Respuesta inesperada del servidor.');
    return data;
  },

  get(id: number, signal?: AbortSignal): Promise<Task> {
    return request<Task>(`/tasks/${id}`, { signal });
  },

  create(input: CreateTaskInput): Promise<Task> {
    return request<Task>('/tasks', { method: 'POST', body: JSON.stringify(input) });
  },

  setCompleted(id: number, completed: boolean): Promise<Task> {
    return request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ completed }) });
  },

  remove(id: number): Promise<void> {
    return request<void>(`/tasks/${id}`, { method: 'DELETE' });
  },
};
