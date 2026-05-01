/** Format simulated seconds as HH:MM:SS */
export function formatSimTime(seconds: number): string {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, '0')).join(':');
}

/** Format a wall-clock Date as ISO-8601 string */
export function toISOString(date: Date): string {
  return date.toISOString();
}
