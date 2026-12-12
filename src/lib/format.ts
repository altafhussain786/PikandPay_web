export const fmt = (n: number) => "TZS " + Math.round(n).toLocaleString("en-US");
export const num = (n: number) => (Math.round(n * 1000) / 1000).toLocaleString("en-US");
export const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
export const pct = (price: number, old: number) => Math.round(((old - price) / old) * 100);

const DAYK = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** Open or closed right now, by Dar es Salaam time (UTC+3), from the branch's weekly opening hours. */
export function openState(h: Record<string, [string, string] | null> | null | undefined, now = new Date()): { open: boolean | null; text: string } {
  if (!h) return { open: null, text: "Hours not set" };
  const t = new Date(now.getTime() + 3 * 3600_000);
  const mins = t.getUTCHours() * 60 + t.getUTCMinutes();
  const m = (x: string) => { const [a, b] = x.split(":").map(Number); return a * 60 + (b || 0); };
  const today = h[DAYK[t.getUTCDay()]];
  if (Array.isArray(today) && mins >= m(today[0]) && mins < m(today[1])) return { open: true, text: `Open until ${today[1]}` };
  if (Array.isArray(today) && mins < m(today[0])) return { open: false, text: `Closed · opens ${today[0]}` };
  for (let i = 1; i <= 7; i++) {
    const v = h[DAYK[(t.getUTCDay() + i) % 7]];
    if (Array.isArray(v)) return { open: false, text: `Closed · opens ${i === 1 ? "tomorrow" : DAYK[(t.getUTCDay() + i) % 7].toUpperCase()} ${v[0]}` };
  }
  return { open: false, text: "Closed" };
}
