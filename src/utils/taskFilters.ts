import type { Task, TaskStatus } from '../types/task';

// Filtro local (la pantalla usa el filtro del servidor, pero queda corregido y testeado).
export function filterTasks(tasks: Task[], query: string, status: TaskStatus): Task[] {
  const text = query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (status === 'pendientes' && task.completed) return false;
    if (status === 'completadas' && !task.completed) return false;
    if (!text) return true;
    return (
      task.title.toLowerCase().includes(text) ||
      task.description.toLowerCase().includes(text)
    );
  });
}
