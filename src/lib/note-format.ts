import type { NoteItem } from "./notes";

const ISO = /^(\d{4})-(\d{2})-(\d{2})/;

/** "2026-12-06" -> "2026 · 12". Unknown formats come back unchanged. */
export function yearMonth(date: string): string {
  const m = ISO.exec(date);
  return m ? `${m[1]} · ${m[2]}` : date;
}

/** "2026-12-06" -> "2026년 12월 6일". Unknown formats come back unchanged. */
export function koreanDate(date: string): string {
  const m = ISO.exec(date);
  return m ? `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일` : date;
}

/** Tags used by at least `min` notes, most used first, ties in Korean order. */
export function topTags(notes: NoteItem[], min = 2, max = 14): string[] {
  const count = new Map<string, number>();
  for (const n of notes) for (const t of n.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count.entries()]
    .filter(([, c]) => c >= min)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"))
    .slice(0, max)
    .map(([t]) => t);
}

/** Lower-cased text a search box matches against. */
export function haystack(n: NoteItem): string {
  return [n.title, n.excerpt, n.kicker, ...n.tags, n.passwordRequired ? "[암호필요]" : ""].join(" ").toLowerCase();
}
