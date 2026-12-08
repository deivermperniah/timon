import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { getProjects } from '@/lib/api';
import { useData } from '@/lib/useData';
import TabScreen from '@/components/TabScreen';
import { ProjectListSkeleton } from '@/components/Skeletons';
import StateMessage from '@/components/ui/StateMessage';
import ProjectCard from '@/features/projects/components/ProjectCard';
import { SPACING } from '@/constants/theme';

export default function Proyectos() {
  const { data, loading, refreshing, refresh } = useData(getProjects);
  const create = () => router.push('/proyecto/editar');
  const projects = data ?? [];

  return (
    <TabScreen
      title="Proyectos"
      subtitle="Organiza tu trabajo por proyectos"
      loading={loading}
      skeleton={<ProjectListSkeleton />}
      refreshing={refreshing}
      onRefresh={refresh}
      onCreate={create}
      createLabel="Nuevo proyecto"
    >
      {projects.length === 0 ? (
        <StateMessage
          icon="folder-open-outline"
          title="Sin proyectos"
          message="Agrupa tus tareas por proyecto y divídelas en secciones. Toca + para crear el primero."
        />
      ) : (
        <View style={styles.list}>
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </View>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING.sm,
  },
});
