import { router } from 'expo-router';
import { getGeneralTasks, getStatuses } from '@/lib/api';
import { useData } from '@/lib/useData';
import { toggleTaskNow } from '@/features/tasks/taskActions';
import TabScreen from '@/components/TabScreen';
import { GeneralTasksSkeleton } from '@/components/Skeletons';
import StateMessage from '@/components/ui/StateMessage';
import { IconButton } from '@/components/ui';
import { TaskGroup } from '@/features/tasks/components/TaskItem';

export default function Generales() {
  const { data, setData, loading, refreshing, refresh, reload } = useData(async () => {
    const [tasks, statuses] = await Promise.all([getGeneralTasks(), getStatuses()]);
    return { tasks, statuses };
  });

  const create = () => router.push('/tarea/nueva');
  const onToggle = (task) => toggleTaskNow(task, { data, setData, reload });

  const tasks = data?.tasks ?? [];
  const pending = tasks.filter((t) => !t.completed_at);

  return (
    <TabScreen
      title="Generales"
      subtitle="Tus tareas del día a día"
      headerRight={
        <IconButton icon="checkmark-done-outline" label="Completadas" onPress={() => router.push('/completadas')} />
      }
      loading={loading}
      skeleton={<GeneralTasksSkeleton />}
      refreshing={refreshing}
      onRefresh={refresh}
      onCreate={create}
      createLabel="Nueva tarea"
    >
      {tasks.length === 0 ? (
        <StateMessage
          icon="file-tray-outline"
          title="Bandeja vacía"
          message="Recados, pendientes e ideas del día a día. Toca + para agregar una."
        />
      ) : pending.length === 0 ? (
        <StateMessage
          icon="checkmark-done-outline"
          title="Todo al día"
        />
      ) : (
        <TaskGroup title="Pendientes" tasks={pending} onToggle={onToggle} onChanged={reload} />
      )}
    </TabScreen>
  );
}
