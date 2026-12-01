// Date → "AAAA-MM-DD" en hora local (no UTC, para que "hoy" sea tu hoy)
export function ymd(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "AAAA-MM-DD" → Date local (sin desfase de zona horaria)
export function parseYmd(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Fecha local de hoy desplazada N días
export function localDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return ymd(d);
}
export const today = () => localDate(0);
