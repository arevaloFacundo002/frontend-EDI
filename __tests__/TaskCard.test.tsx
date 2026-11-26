import { fireEvent, render } from '@testing-library/react-native';
import { TaskCard } from '../src/components/TaskCard';

const base = { id: 1, title: 'Probar navegación', description: 'Abrir un detalle.', createdAt: '2026-01-01T10:00:00Z', completed: false };

describe('TaskCard', () => {
  it('permite completar una tarea', () => {
    const onToggle = jest.fn();
    const { getByTestId } = render(<TaskCard task={base} onToggle={onToggle} onDelete={() => undefined} />);
    fireEvent.press(getByTestId('toggle-1'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('muestra el detalle al expandir una tarjeta', () => {
    const { getByTestId, getByText } = render(<TaskCard task={{ ...base, id: 2 }} onToggle={() => undefined} onDelete={() => undefined} />);
    fireEvent.press(getByTestId('expand-2'));
    expect(getByTestId('details-2')).toBeTruthy();
    expect(getByText('Abrir un detalle.')).toBeTruthy();
  });

  it('no dispara onToggle mientras está ocupada', () => {
    const onToggle = jest.fn();
    const { getByTestId } = render(<TaskCard task={base} busy onToggle={onToggle} onDelete={() => undefined} />);
    fireEvent.press(getByTestId('toggle-1'));
    expect(onToggle).not.toHaveBeenCalled();
  });
});
