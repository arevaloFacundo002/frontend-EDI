import { ApiError, tasksService } from '../src/services/taskService';

function reply(status: number, body?: unknown) {
  return { ok: status >= 200 && status < 300, status, text: async () => (body === undefined ? '' : JSON.stringify(body)) };
}
const fetchMock = jest.fn();
beforeEach(() => { fetchMock.mockReset(); (globalThis as any).fetch = fetchMock; });

describe('tasksService', () => {
  it('list traduce el estado y codifica la búsqueda', async () => {
    fetchMock.mockResolvedValue(reply(200, []));
    await tasksService.list({ search: 'unidad 1', status: 'pendientes' });
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain('/tasks?');
    expect(url).toContain('status=pending');
    expect(url).toMatch(/search=unidad(\+|%20)1/);
  });
  it('create envía POST con JSON', async () => {
    fetchMock.mockResolvedValue(reply(201, { id: 1 }));
    await tasksService.create({ title: 'Hola' });
    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(options.body).toBe('{"title":"Hola"}');
    expect(options.headers['Content-Type']).toBe('application/json');
  });
  it('setCompleted envía PATCH con booleano real', async () => {
    fetchMock.mockResolvedValue(reply(200, { id: 1 }));
    await tasksService.setCompleted(1, true);
    expect(fetchMock.mock.calls[0][1].body).toBe('{"completed":true}');
  });
  it('remove resuelve un 204 sin cuerpo', async () => {
    fetchMock.mockResolvedValue(reply(204));
    await expect(tasksService.remove(1)).resolves.toBeUndefined();
  });
  it('lanza ApiError con el status en errores HTTP', async () => {
    fetchMock.mockResolvedValue(reply(404, { error: 'no existe' }));
    await expect(tasksService.get(9)).rejects.toMatchObject({ status: 404, message: 'no existe' });
  });
  it('convierte un fallo de red en ApiError', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(tasksService.list()).rejects.toBeInstanceOf(ApiError);
  });
});
