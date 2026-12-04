// Utilidades de la capa de datos

// Ordena ascendente con null al final; [campo, true] pone los null primero
export const by = (...keys) => (a, b) => {
  for (const k of keys) {
    const [key, nullsFirst] = Array.isArray(k) ? k : [k, false];
    const x = a[key];
    const y = b[key];
    if (x === y) continue;
    if (x == null) return nullsFirst ? -1 : 1;
    if (y == null) return nullsFirst ? 1 : -1;
    return x < y ? -1 : 1;
  }
  return 0;
};

export const pick = (values, allowed) =>
  Object.fromEntries(Object.entries(values).filter(([k]) => allowed.includes(k)));

export const TASK_FIELDS = [
  'project_id',
  'section_id',
  'status_id',
  'title',
  'description',
  'priority',
  'due_date',
  'position',
];

// Agrega task.status y task.project como hacía el join de SQL
export function withRelations(task, statuses, projects) {
  const s = statuses.find((x) => x.id === task.status_id);
  const p = projects.find((x) => x.id === task.project_id);
  return {
    ...task,
    status: s ? { id: s.id, name: s.name, color: s.color, is_done: s.is_done, position: s.position } : null,
    project: p ? { id: p.id, name: p.name, color: p.color } : null,
  };
}

// Proyectos: avanza al siguiente estado (y vuelve al primero tras Finalizado).
// Generales: alterna entre "primer estado no finalizado" y "estado finalizado".
export function nextToggleStatus(task, statuses) {
  if (task.project_id) {
    const idx = statuses.findIndex((s) => s.id === task.status_id);
    return statuses[(idx + 1) % statuses.length]?.id ?? null;
  }
  const done = statuses.find((s) => s.is_done);
  const notStarted = statuses.find((s) => !s.is_done);
  return (task.status?.is_done ? notStarted : done)?.id ?? null;
}

export const DEFAULT_STATUSES = [
  { id: 'sin-iniciar', name: 'Sin iniciar', color: '#8A91A3', position: 0, is_done: false },
  { id: 'en-proceso', name: 'En proceso', color: '#F5B544', position: 1, is_done: false },
  { id: 'finalizado', name: 'Finalizado', color: '#3DD68C', position: 2, is_done: true },
];
