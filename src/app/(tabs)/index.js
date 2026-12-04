import { router } from 'expo-router';
import { getStatuses, getTodayTasks, toggleTaskDone, today } from '@/lib/api';
import { useData } from '@/lib/useData';
import { longToday } from '@/lib/format';
import TabScreen from '@/components/TabScreen';
import { TaskListSkeleton } from '@/components/Skeletons';
import StateMessage from '@/components/ui/StateMessage';
import { IconButton } from '@/components/ui';
import { TaskGroup } from '@/features/tasks/components/TaskItem';
import { COLORS } from '@/constants/theme';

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
  const todayGeneral = dueToday.filter((t) => !t.project_id);
  const todayProjects = dueToday.filter((t) => t.project_id);

  return (
    <TabScreen
      title="Hoy"
      subtitle={longToday()}
      headerRight={
        <IconButton icon="checkmark-done-outline" label="Finalizadas hoy" onPress={() => router.push('/finalizadas')} />
      }
      loading={loading}
      skeleton={<TaskListSkeleton />}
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
          {todayGeneral.length > 0 && (
            <TaskGroup
              title="Generales"
              tasks={todayGeneral}
              onToggle={onToggle}
              onChanged={reload}
              showDue={false}
            />
          )}
          {todayProjects.length > 0 && (
            <TaskGroup
              title="Proyectos"
              tasks={todayProjects}
              onToggle={onToggle}
              onChanged={reload}
              showProject
              showDue={false}
            />
          )}
        </>
      )}
    </TabScreen>
  );
}
