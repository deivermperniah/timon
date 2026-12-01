import { deleteTask } from './api';
import { confirmAction, showMessage } from '@/lib/dialogs';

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
