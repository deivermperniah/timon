import { deleteTask, toggleTaskDone } from './api';
import { confirmAction, showMessage } from '@/lib/dialogs';
import { nextToggleStatus } from '@/lib/util';

// Cambia el estado en pantalla al instante y lo guarda en segundo plano (data: { tasks, statuses })
export async function toggleTaskNow(task, { data, setData, reload }) {
  const status = data.statuses.find((s) => s.id === nextToggleStatus(task, data.statuses)) ?? null;
  const completed_at = status?.is_done ? task.completed_at ?? new Date().toISOString() : null;
  setData((d) => ({
    ...d,
    tasks: d.tasks.map((t) => (t.id === task.id ? { ...t, status_id: status?.id ?? null, status, completed_at } : t)),
  }));
  try {
    await toggleTaskDone(task, data.statuses);
  } catch (e) {
    showMessage('No se pudo actualizar la tarea', e.message);
  }
  reload();
}

// Pide confirmación y borra la tarea. Devuelve true si se borró.
export async function confirmDeleteTask(task) {
  const ok = await confirmAction('¿Eliminar tarea?', `"${task.title}" se borrará. No se puede deshacer.`, 'Eliminar', {
    icon: 'trash-outline',
  });
  if (!ok) return false;
  try {
    await deleteTask(task.id);
    return true;
  } catch (e) {
    showMessage('No se pudo eliminar', e.message);
    return false;
  }
}
