import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getProjects } from '@/lib/api';
import { useData } from '@/lib/useData';
import TabScreen from '@/components/TabScreen';
import { ProjectListSkeleton } from '@/components/Skeletons';
import StateMessage from '@/components/ui/StateMessage';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING, alpha } from '@/constants/theme';

function ProjectCard({ project }) {
  const { task_count: total, done_count: done, color } = project;
  const progress = total ? done / total : 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/proyecto/${project.id}`)}
      accessibilityRole="button"
      accessibilityLabel={project.name}
    >
      <View style={styles.cardTop}>
        <View style={[styles.icon, { backgroundColor: alpha(color, 0.14) }]}>
          <Ionicons name="folder" size={20} color={color} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.name} numberOfLines={1}>
            {project.name}
          </Text>
          {!!project.description && (
            <Text style={styles.desc} numberOfLines={1}>
              {project.description}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
      </View>

      <View style={styles.progressRow}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: color }]} />
        </View>
        <Text style={styles.count}>{total ? `${done}/${total}` : 'Sin tareas'}</Text>
      </View>
    </Pressable>
  );
}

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
  card: {
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  pressed: {
    backgroundColor: COLORS.surfaceAlt,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.semibold,
  },
  desc: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  count: {
    minWidth: 40,
    textAlign: 'right',
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.medium,
    fontVariant: ['tabular-nums'],
  },
});
