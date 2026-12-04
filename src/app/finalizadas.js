import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getDoneTodayTasks, getStatuses, toggleTaskDone } from '@/lib/api';
import { useData } from '@/lib/useData';
import DetailHeader from '@/components/DetailHeader';
import { DoneTodaySkeleton } from '@/components/Skeletons';
import StateMessage from '@/components/ui/StateMessage';
import { TaskGroup } from '@/features/tasks/components/TaskItem';
import { COLORS, REFRESH_CONTROL_THEME, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

export default function Finalizadas() {
  const { data, loading, refreshing, refresh, reload } = useData(async () => {
    const [tasks, statuses] = await Promise.all([getDoneTodayTasks(), getStatuses()]);
    return { tasks, statuses };
  });

  const onToggle = async (task) => {
    await toggleTaskDone(task, data.statuses);
    reload();
  };

  const tasks = data?.tasks ?? [];
  const general = tasks.filter((t) => !t.project_id);
  const inProjects = tasks.filter((t) => t.project_id);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <DetailHeader title="Finalizadas hoy" />
      {loading ? (
        <DoneTodaySkeleton />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} {...REFRESH_CONTROL_THEME} />}
        >
          <View style={contentWidth}>
            {tasks.length === 0 ? (
              <StateMessage
                icon="checkmark-done-outline"
                title="Nada finalizado hoy"
                message="Las tareas que termines hoy aparecerán aquí."
              />
            ) : (
              <>
                {general.length > 0 && (
                  <TaskGroup title="Generales" tasks={general} onToggle={onToggle} onChanged={reload} />
                )}
                {inProjects.length > 0 && (
                  <TaskGroup title="Proyectos" tasks={inProjects} onToggle={onToggle} onChanged={reload} showProject />
                )}
              </>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
});
