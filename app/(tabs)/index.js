import { router } from 'expo-router';
import { getStatuses, getTodayTasks, toggleTaskDone, today } from '../../lib/api';
import { useData } from '../../lib/useData';
import { longToday } from '../../lib/format';
import TabScreen from '../../components/TabScreen';
import StateMessage from '../../components/StateMessage';
import { TaskGroup } from '../../components/TaskItem';
import { COLORS } from '../../lib/theme';

export default function Hoy() {
  const { data, loading, refreshing, refresh, reload } = useData(async () => {
    const [tasks, statuses] = await Promise.all([getTodayTasks(), getStatuses()]);
    return { tasks, statuses };
  });

  const create = () => router.push('/tarea/nueva?hoy=1');
  const onToggle = async (task) => {
    await toggleTaskDone(task, data.statuses);
    reload();
  };

  const tasks = data?.tasks ?? [];
  const t0 = today();
  const overdue = tasks.filter((t) => t.due_date < t0);
  const dueToday = tasks.filter((t) => t.due_date === t0);

  return (
    <TabScreen
      title="Hoy"
      subtitle={longToday()}
      loading={loading}
      refreshing={refreshing}
      onRefresh={refresh}
      onCreate={create}
      createLabel="Nueva tarea para hoy"
    >
      {tasks.length === 0 ? (
        <StateMessage
          icon="sunny-outline"
          title="Todo al día"
          message="No tienes tareas para hoy ni atrasadas. Toca + para agregar una."
        />
      ) : (
        <>
          {overdue.length > 0 && (
            <TaskGroup
              title="Atrasadas"
              color={COLORS.danger}
              tasks={overdue}
              onToggle={onToggle}
              onChanged={reload}
              showProject
            />
          )}
          {dueToday.length > 0 && (
            <TaskGroup
              title="Para hoy"
              color={COLORS.primary}
              tasks={dueToday}
              onToggle={onToggle}
              onChanged={reload}
              showProject
            />
          )}
        </>
      )}
    </TabScreen>
  );
}
