import { localDate, parseYmd } from './dates';

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const parse = parseYmd;

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// "Domingo, 29 de noviembre"
export function longToday() {
  const d = new Date();
  return capitalize(`${DAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS_LONG[d.getMonth()]}`);
}

// Fecha límite relativa: Hoy, Mañana, Ayer, "Hace 3 días", "lun 2 dic"
export function formatDue(ymd) {
  if (!ymd) return null;
  if (ymd === localDate(0)) return 'Hoy';
  if (ymd === localDate(1)) return 'Mañana';
  if (ymd === localDate(-1)) return 'Ayer';
  const d = parse(ymd);
  const diff = Math.round((d - parse(localDate(0))) / 86400000);
  if (diff < 0 && diff > -7) return `Hace ${-diff} días`;
  const label = `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return d.getFullYear() === new Date().getFullYear() ? label : `${label} ${d.getFullYear()}`;
}

// "1 tarea" / "3 tareas"
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
