import { filterTasks } from '../src/utils/taskFilters';
import type { Task } from '../src/types/task';

const mk = (id: number, title: string, completed: boolean, description = ''): Task => ({ id, title, description, createdAt: '2026-01-01T00:00:00Z', completed });
const tasks = [mk(1, 'Validar Login', false), mk(2, 'Reporte', true, 'documentar fallos')];

describe('filterTasks', () => {
  it('ignora mayúsculas y espacios', () => {
    expect(filterTasks(tasks, '  LOGIN ', 'todas')).toHaveLength(1);
  });
  it('busca también en la descripción', () => {
    expect(filterTasks(tasks, 'fallos', 'todas')).toHaveLength(1);
  });
  it('filtra por estado', () => {
    expect(filterTasks(tasks, '', 'completadas').map((t) => t.id)).toEqual([2]);
    expect(filterTasks(tasks, '', 'pendientes').map((t) => t.id)).toEqual([1]);
  });
});
