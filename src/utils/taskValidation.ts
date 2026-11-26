export const MAX_TITLE_BYTES = 200;
export const MAX_DESCRIPTION_BYTES = 10000;

// El backend mide BYTES UTF-8, no caracteres: una tilde o un emoji ocupan más de 1 byte.
export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function getTitleError(title: string): string | null {
  const clean = title.trim();
  if (clean.length === 0) return 'Ingresá un nombre válido para continuar.';
  if (byteLength(clean) > MAX_TITLE_BYTES) return 'El título admite hasta 200 bytes UTF-8.';
  return null;
}

export function getDescriptionError(description: string): string | null {
  if (byteLength(description.trim()) > MAX_DESCRIPTION_BYTES) {
    return 'La descripción admite hasta 10000 bytes UTF-8.';
  }
  return null;
}

export function isValidTaskTitle(title: string): boolean {
  return getTitleError(title) === null;
}
