// Sorterer efter tallet foran filnavnet, så 10-… kommer efter 9-….
export function byFileOrder<T extends { filePath?: string }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => (a.filePath ?? '').localeCompare(b.filePath ?? '', 'da', { numeric: true }));
}
