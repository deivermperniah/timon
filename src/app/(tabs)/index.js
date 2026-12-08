import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAllTasks, getProjects, getStatuses } from '@/lib/api';
import { useData } from '@/lib/useData';
import { toggleTaskNow } from '@/features/tasks/taskActions';
import { localDate, today, ymd } from '@/lib/dates';
import { formatLongDate } from '@/lib/format';
import TabScreen from '@/components/TabScreen';
import { DashboardSkeleton } from '@/components/Skeletons';
import { GroupTitle } from '@/components/ui';
import { TaskGroup } from '@/features/tasks/components/TaskItem';
import ProjectCard from '@/features/projects/components/ProjectCard';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING, alpha } from '@/constants/theme';

function StatCard({ icon, label, value, color }) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: alpha(color, 0.14) }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}

export default function Inicio() {
  const { data, setData, loading, refreshing, refresh, reload } = useData(async () => {
    const [tasks, projects, statuses] = await Promise.all([getAllTasks(), getProjects(), getStatuses()]);
    return { tasks, projects, statuses };
  });

  const onToggle = (task) => toggleTaskNow(task, { data, setData, reload });

  const t0 = today();
  const nextWeek = localDate(7);
  const tasks = data?.tasks ?? [];
  const projects = data?.projects ?? [];
  const pending = tasks.filter((t) => !t.completed_at);
  const overdue = pending.filter((t) => t.due_date && t.due_date < t0);
  const dueToday = pending.filter((t) => t.due_date === t0);
  const upcoming = pending.filter((t) => t.due_date > t0 && t.due_date <= nextWeek);
  const doneToday = tasks.filter((t) => t.completed_at && ymd(new Date(t.completed_at)) === t0);

  return (
    <TabScreen
      title="Inicio"
      subtitle={formatLongDate()}
      loading={loading}
      skeleton={<DashboardSkeleton />}
      refreshing={refreshing}
      onRefresh={refresh}
      onCreate={() => router.push('/tarea/nueva')}
      createLabel="Nueva tarea"
    >
      <View style={styles.stats}>
        <StatCard icon="list-outline" label="Pendientes" value={pending.length} color={COLORS.primary} />
        <StatCard icon="alert-circle-outline" label="Vencidas" value={overdue.length} color={COLORS.danger} />
        <StatCard icon="today-outline" label="Para hoy" value={dueToday.length} color={COLORS.warning} />
        <StatCard icon="checkmark-done-outline" label="Completadas hoy" value={doneToday.length} color={COLORS.success} />
      </View>

      <TaskGroup
        title="Para hoy"
        tasks={[...overdue, ...dueToday]}
        emptyText="Nada pendiente para hoy."
        showProject
        onToggle={onToggle}
        onChanged={reload}
      />

      <TaskGroup
        title="Próximos 7 días"
        tasks={upcoming}
        emptyText="Sin tareas en los próximos días."
        showProject
        onToggle={onToggle}
        onChanged={reload}
      />

      {projects.length > 0 && (
        <View>
          <GroupTitle title="Proyectos" count={projects.length} />
          <View style={styles.projects}>
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </View>
        </View>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.heading,
    fontFamily: FONT.bold,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.medium,
  },
  projects: {
    gap: SPACING.sm,
  },
});
