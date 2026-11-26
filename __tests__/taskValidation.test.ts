import { getTitleError, isValidTaskTitle } from '../src/utils/taskValidation';

describe('validación de título', () => {
  it('rechaza vacío y solo espacios', () => {
    expect(isValidTaskTitle('')).toBe(false);
    expect(isValidTaskTitle('     ')).toBe(false);
  });
  it('acepta un título normal', () => {
    expect(isValidTaskTitle('  Estudiar  ')).toBe(true);
  });
  it('mide bytes UTF-8 y no caracteres', () => {
    expect(isValidTaskTitle('a'.repeat(200))).toBe(true);
    expect(isValidTaskTitle('a'.repeat(201))).toBe(false);
    expect(getTitleError('é'.repeat(101))).not.toBeNull(); // 101 caracteres = 202 bytes
  });
});
