import { addDoc, deleteDoc, getDoc, getDocs, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { parseYmd, today } from '@/lib/dates';
import { DEFAULT_STATUSES, TASK_FIELDS, by, nextToggleStatus, pick, withRelations } from '@/lib/util';
import { col, getRow, now, ref, rows } from '@/lib/firestore';
import { activeProjects } from '@/features/projects/api';

// ---------- Estados ----------
export async function getStatuses() {
  let list = rows(await getDocs(col('statuses')));
  if (list.length === 0) {
    // Primer uso: crea los estados por defecto (ids fijos, así no se duplican)
    const batch = writeBatch(db);
    DEFAULT_STATUSES.forEach(({ id, ...s }) => batch.set(ref('statuses', id), { ...s, created_at: now() }));
    await batch.commit();
    list = DEFAULT_STATUSES.map((s) => ({ ...s }));
  }
  return list.sort(by('position'));
}

async function isDoneStatus(statusId) {
  if (!statusId) return false;
  const snap = await getDoc(ref('statuses', statusId));
  return !!snap.data()?.is_done;
}

// ---------- Tareas ----------
async function tasksWhere(field, value, op = '==') {
  const [tasks, statuses, projects] = await Promise.all([
    getDocs(query(col('tasks'), where(field, op, value))),
    getStatuses(),
    activeProjects(),
  ]);
  return rows(tasks).map((t) => withRelations(t, statuses, projects));
}

export async function getTodayTasks() {
  // Vencen hoy o están atrasadas y no están terminadas
  const t0 = today();
  return (await tasksWhere('completed_at', null))
    .filter((t) => t.due_date && t.due_date <= t0)
    .sort(by('due_date', 'priority'));
}

// Terminadas desde el inicio del día local (completed_at es ISO)
export async function getDoneTodayTasks() {
  return (await tasksWhere('completed_at', parseYmd(today()).toISOString(), '>=')).sort(by('completed_at'));
}

export async function getGeneralTasks() {
  return (await tasksWhere('project_id', null)).sort(by(['completed_at', true], 'priority', 'created_at'));
}

export async function getProjectTasks(projectId) {
  return (await tasksWhere('project_id', projectId)).sort(by('position', 'created_at'));
}

export async function getTask(id) {
  const [task, statuses, projects] = await Promise.all([getRow('tasks', id), getStatuses(), activeProjects()]);
  return withRelations(task, statuses, projects);
}

export async function createTask(values) {
  const data = {
    // Todos los campos con valor explícito (null incluido) para poder filtrarlos
    project_id: null,
    section_id: null,
    status_id: null,
    description: null,
    priority: 2,
    due_date: null,
    position: 0,
    ...pick(values, TASK_FIELDS),
    created_at: now(),
    updated_at: now(),
  };
  data.completed_at = (await isDoneStatus(data.status_id)) ? now() : null;
  const r = await addDoc(col('tasks'), data);
  return { id: r.id, ...data };
}

export async function updateTask(id, values) {
  const current = await getRow('tasks', id);
  const changes = { ...pick(values, TASK_FIELDS), updated_at: now() };
  // completed_at se marca al pasar a un estado finalizado y se limpia al salir de él
  const done = await isDoneStatus('status_id' in changes ? changes.status_id : current.status_id);
  changes.completed_at = done ? current.completed_at ?? now() : null;
  await updateDoc(ref('tasks', id), changes);
  return { ...current, ...changes };
}

export async function deleteTask(id) {
  await deleteDoc(ref('tasks', id));
  return null;
}

export const toggleTaskDone = (task, statuses) =>
  updateTask(task.id, { status_id: nextToggleStatus(task, statuses) });
