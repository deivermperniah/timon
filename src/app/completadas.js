import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getGeneralTasks, getStatuses } from '@/lib/api';
import { useData } from '@/lib/useData';
import { toggleTaskNow } from '@/features/tasks/taskActions';
import DetailHeader from '@/components/DetailHeader';
import { CompletedTasksSkeleton } from '@/components/Skeletons';
import StateMessage from '@/components/ui/StateMessage';
import { TaskGroup } from '@/features/tasks/components/TaskItem';
import { COLORS, REFRESH_CONTROL_THEME, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

export default function Completadas() {
  const { data, setData, loading, refreshing, refresh, reload } = useData(async () => {
    const [tasks, statuses] = await Promise.all([getGeneralTasks(), getStatuses()]);
    return { tasks, statuses };
  });

  const onToggle = (task) => toggleTaskNow(task, { data, setData, reload });

  const done = (data?.tasks ?? []).filter((t) => t.completed_at);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <DetailHeader title="Completadas" />
      {loading ? (
        <CompletedTasksSkeleton />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} {...REFRESH_CONTROL_THEME} />}
        >
          <View style={contentWidth}>
            {done.length === 0 ? (
              <StateMessage
                icon="checkmark-done-outline"
                title="Nada completado aún"
                message="Las tareas generales que termines aparecerán aquí."
              />
            ) : (
              <TaskGroup tasks={done} onToggle={onToggle} onChanged={reload} />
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
