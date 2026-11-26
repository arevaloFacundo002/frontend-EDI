// Estados de la interfaz (en español). El servicio los traduce a all/pending/completed.
export type TaskStatus = 'todas' | 'pendientes' | 'completadas';

// Forma de una tarea tal como la devuelve el backend.
export type Task = {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  completed: boolean;
};

export type TaskFilters = { search?: string; status?: TaskStatus };
export type CreateTaskInput = { title: string; description?: string };
