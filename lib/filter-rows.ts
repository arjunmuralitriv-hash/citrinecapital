const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Rows whose given keys contain the query, ignoring case and accents. An empty query keeps every row. */
export function filterRows<T extends Record<string, unknown>>(rows: T[], query: string, keys: (keyof T)[]): T[] {
  const q = fold(query.trim());
  if (!q) return rows;
  return rows.filter((r) => keys.some((k) => fold(String(r[k] ?? "")).includes(q)));
}
