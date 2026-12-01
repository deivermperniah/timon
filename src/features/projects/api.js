import { addDoc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { col, commitInChunks, getRow, now, ref, rows } from '@/lib/firestore';
import { by } from '@/lib/util';

// ---------- Proyectos ----------
export async function activeProjects() {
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
