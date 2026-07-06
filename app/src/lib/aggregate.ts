export function countBy<T>(rows: T[], keyFn: (row: T) => string): { name: string; value: number }[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map, ([name, value]) => ({ name, value }));
}

export function sumBy<T>(
  rows: T[],
  keyFn: (row: T) => string,
  valueFn: (row: T) => number,
): { name: string; value: number }[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row);
    map.set(key, (map.get(key) ?? 0) + valueFn(row));
  }
  return Array.from(map, ([name, value]) => ({ name, value }));
}

export function topN(rows: { name: string; value: number }[], n: number): { name: string; value: number }[] {
  return [...rows].sort((a, b) => b.value - a.value).slice(0, n);
}
