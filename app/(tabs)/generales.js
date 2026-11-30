import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { getGeneralTasks, getStatuses, toggleTaskDone } from '../../lib/api';
import { useData } from '../../lib/useData';
import TabScreen from '../../components/TabScreen';
import StateMessage from '../../components/StateMessage';
import { TaskGroup } from '../../components/TaskItem';
import { COLORS, FONT, FONT_SIZE } from '../../lib/theme';

export default function Generales() {
  const [showDone, setShowDone] = useState(false);
  const { data, loading, refreshing, refresh, reload } = useData(async () => {
    const [tasks, statuses] = await Promise.all([getGeneralTasks(), getStatuses()]);
    return { tasks, statuses };
  });

  const create = () => router.push('/tarea/nueva');
  const onToggle = async (task) => {
    await toggleTaskDone(task, data.statuses);
    reload();
  };

  const tasks = data?.tasks ?? [];
  const pending = tasks.filter((t) => !t.completed_at);
  const done = tasks.filter((t) => t.completed_at);

  return (
    <TabScreen
      title="Generales"
      subtitle="Tus tareas del día a día"
      loading={loading}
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
      ) : (
        <>
          <TaskGroup
            title="Pendientes"
            tasks={pending}
            onToggle={onToggle}
            onChanged={reload}
            emptyText="Nada pendiente 🎉"
          />
          {done.length > 0 && (
            <TaskGroup
              title="Completadas"
              tasks={showDone ? done : []}
              count={done.length}
              onToggle={onToggle}
              onChanged={reload}
              right={
                <Pressable hitSlop={8} onPress={() => setShowDone((v) => !v)}>
                  <Text style={styles.toggle}>{showDone ? 'Ocultar' : 'Mostrar'}</Text>
                </Pressable>
              }
            />
          )}
        </>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
  },
});
