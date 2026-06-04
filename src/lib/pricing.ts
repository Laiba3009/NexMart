export function discountInfo(selling: number, compare: number | null | undefined) {
  const c = Number(compare ?? 0);
  const s = Number(selling ?? 0);
  if (!c || c <= s) return null;
  const save = c - s;
  const pct = Math.round((save / c) * 100);
  return { compare: c, selling: s, save, pct };
}
