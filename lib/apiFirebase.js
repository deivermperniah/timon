// Todas las consultas a Firestore en un solo lugar.
// Cada usuario guarda sus datos en users/{uid}/{statuses|projects|sections|tasks};
// las reglas (firestore.rules) impiden leer o escribir datos de otro usuario.
// Los ordenamientos se hacen en el cliente para no necesitar índices compuestos.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { today } from './dates';
import { DEFAULT_STATUSES, TASK_FIELDS, by, nextToggleStatus, pick, withRelations } from './util';

const now = () => new Date().toISOString();

function uid() {
  const u = auth.currentUser;
  if (!u) throw new Error('No has iniciado sesión');
  return u.uid;
}
const col = (name) => collection(db, 'users', uid(), name);
const ref = (name, id) => doc(db, 'users', uid(), name, id);
const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

async function getRow(name, id) {
  const snap = await getDoc(ref(name, id));
  if (!snap.exists()) throw new Error('No se encontró el registro');
  return { id: snap.id, ...snap.data() };
}

// Borra/actualiza en lotes de 450 (Firestore permite 500 operaciones por lote)
async function commitInChunks(ops) {
  for (let i = 0; i < ops.length; i += 450) {
    const batch = writeBatch(db);
    ops.slice(i, i + 450).forEach((op) => op(batch));
    await batch.commit();
  }
}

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

// ---------- Proyectos ----------
async function activeProjects() {
  return rows(await getDocs(query(col('projects'), where('archived', '==', false)))).sort(by('created_at'));
}

export async function getProjects() {
  // Una sola lectura de tareas para contar total y finalizadas por proyecto
  const [projects, tasks] = await Promise.all([activeProjects(), getDocs(col('tasks'))]);
  const all = rows(tasks);
  return projects.map((p) => {
    const own = all.filter((t) => t.project_id === p.id);
    return { ...p, task_count: own.length, done_count: own.filter((t) => t.completed_at).length };
  });
}

export const getProject = (id) => getRow('projects', id);

export async function createProject(values) {
  const data = { description: null, color: '#4F46E5', archived: false, ...values, created_at: now() };
  const r = await addDoc(col('projects'), data);
  return { id: r.id, ...data };
}

export async function updateProject(id, values) {
  await updateDoc(ref('projects', id), values);
  return getProject(id);
}

export async function deleteProject(id) {
  const [sections, tasks] = await Promise.all([
    getDocs(query(col('sections'), where('project_id', '==', id))),
    getDocs(query(col('tasks'), where('project_id', '==', id))),
  ]);
  await commitInChunks([
    ...sections.docs.map((d) => (b) => b.delete(d.ref)),
    ...tasks.docs.map((d) => (b) => b.delete(d.ref)),
    (b) => b.delete(ref('projects', id)),
  ]);
  return null;
}

// ---------- Secciones ----------
export async function getSections(projectId) {
  return rows(await getDocs(query(col('sections'), where('project_id', '==', projectId)))).sort(by('position'));
}

export async function createSection(projectId, name, position = 0) {
  const data = { project_id: projectId, name, position, created_at: now() };
  const r = await addDoc(col('sections'), data);
  return { id: r.id, ...data };
}

export async function updateSection(id, values) {
  await updateDoc(ref('sections', id), values);
  return getRow('sections', id);
}

export async function deleteSection(id) {
  // Sus tareas quedan sin sección
  const tasks = await getDocs(query(col('tasks'), where('section_id', '==', id)));
  await commitInChunks([
    ...tasks.docs.map((d) => (b) => b.update(d.ref, { section_id: null, updated_at: now() })),
    (b) => b.delete(ref('sections', id)),
  ]);
  return null;
}

// ---------- Tareas ----------
async function tasksWhere(field, value) {
  const [tasks, statuses, projects] = await Promise.all([
    getDocs(query(col('tasks'), where(field, '==', value))),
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
