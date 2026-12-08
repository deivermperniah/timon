import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createSection,
  deleteSection,
  getProject,
  getProjectTasks,
  getSections,
  getStatuses,
  updateSection,
  updateTask,
} from '@/lib/api';
import { useData } from '@/lib/useData';
import { toggleTaskNow } from '@/features/tasks/taskActions';
import { confirmAction } from '@/lib/dialogs';
import { plural } from '@/lib/format';
import ActionSheet from '@/components/ui/ActionSheet';
import DetailHeader from '@/components/DetailHeader';
import { HeaderTitleSkeleton, ProjectDetailSkeleton } from '@/components/Skeletons';
import { TaskGroup } from '@/features/tasks/components/TaskItem';
import KanbanBoard from '@/features/tasks/components/KanbanBoard';
import { Fab, IconButton, InlineEdit, Segmented } from '@/components/ui';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

const VIEWS = [
  { value: 'lista', label: 'Lista', icon: 'list-outline' },
  { value: 'kanban', label: 'Kanban', icon: 'albums-outline' },
];

export default function ProyectoDetalle() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState('lista');
  // Sección en edición: su id (renombrar), 'new' (crear) o null
  const [editing, setEditing] = useState(null);
  // Sección cuyo menú (⋯) está abierto
  const [menuSection, setMenuSection] = useState(null);

  const { data, setData, loading, reload } = useData(async () => {
    const [project, sections, tasks, statuses] = await Promise.all([
      getProject(id),
      getSections(id),
      getProjectTasks(id),
      getStatuses(),
    ]);
    return { project, sections, tasks, statuses };
  }, [id]);

  const newTask = () => router.push(`/tarea/nueva?projectId=${id}`);
  const editButton = (
    <IconButton icon="create-outline" label="Editar proyecto" onPress={() => router.push(`/proyecto/editar?id=${id}`)} />
  );

  if (loading || !data) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <DetailHeader title={<HeaderTitleSkeleton />} right={editButton} />
        <ProjectDetailSkeleton />
        <Fab onPress={newTask} label="Nueva tarea" bottom={insets.bottom + SPACING.lg} />
      </SafeAreaView>
    );
  }
  const { project, sections, tasks, statuses } = data;
  const doneCount = tasks.filter((t) => t.completed_at).length;

  const onToggle = (task) => toggleTaskNow(task, { data, setData, reload });

  // Kanban: soltar una tarjeta en otra columna cambia su estado
  const moveTask = async (task, statusId) => {
    await updateTask(task.id, { status_id: statusId });
    await reload();
  };

  const addSection = async (name) => {
    setEditing(null);
    await createSection(id, name, sections.length);
    reload();
  };

  const renameSection = async (section, name) => {
    setEditing(null);
    await updateSection(section.id, { name });
    reload();
  };

  const removeSection = async (section) => {
    const ok = await confirmAction(
      `¿Eliminar "${section.name}"?`,
      'Sus tareas no se borran: quedarán en "Sin sección".',
      'Eliminar',
      { icon: 'trash-outline' },
    );
    if (!ok) return;
    await deleteSection(section.id);
    reload();
  };

  const unsectioned = tasks.filter((t) => !t.section_id);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <DetailHeader title={project.name} right={editButton} />

      <View style={styles.toolbar}>
        <View style={[styles.toolbarInner, contentWidth]}>
          {!!project.description && <Text style={styles.description}>{project.description}</Text>}
          <View style={styles.toolbarRow}>
            <View style={styles.segmented}>
              <Segmented options={VIEWS} value={view} onChange={setView} />
            </View>
            <Text style={styles.summary}>
              {tasks.length ? `${doneCount}/${tasks.length}` : plural(0, 'tarea', 'tareas')}
            </Text>
          </View>
        </View>
      </View>

      {view === 'lista' ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <View style={contentWidth}>
            {sections.map((section) => (
              <TaskGroup
                key={section.id}
                title={section.name}
                tasks={tasks.filter((t) => t.section_id === section.id)}
                onToggle={onToggle}
                onChanged={reload}
                emptyText="Sin tareas en esta sección"
                header={
                  editing === section.id && (
                    <View style={styles.editingHeader}>
                      <InlineEdit
                        initialValue={section.name}
                        placeholder="Nombre de la sección"
                        onSubmit={(name) => renameSection(section, name)}
                        onCancel={() => setEditing(null)}
                      />
                    </View>
                  )
                }
                right={
                  <IconButton
                    icon="ellipsis-horizontal"
                    label={`Opciones de ${section.name}`}
                    color={COLORS.textMuted}
                    size={20}
                    onPress={() => setMenuSection(section)}
                  />
                }
              />
            ))}

            {(unsectioned.length > 0 || sections.length === 0) && (
              <TaskGroup
                title={sections.length ? 'Sin sección' : 'Tareas'}
                tasks={unsectioned}
                onToggle={onToggle}
                onChanged={reload}
                emptyText="Aún no hay tareas. Toca + para crear la primera."
              />
            )}

            {editing === 'new' ? (
              <InlineEdit
                placeholder="Nombre de la sección (ej. Frontend)"
                onSubmit={addSection}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <Pressable
                onPress={() => setEditing('new')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.addSection, pressed && styles.addSectionPressed]}
              >
                <Ionicons name="add" size={20} color={COLORS.primary} />
                <Text style={styles.addSectionText}>Nueva sección</Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      ) : (
        <KanbanBoard statuses={statuses} tasks={tasks} onToggle={onToggle} onMove={moveTask} />
      )}

      <Fab onPress={newTask} label="Nueva tarea" bottom={insets.bottom + SPACING.lg} />

      <ActionSheet
        visible={!!menuSection}
        title={menuSection?.name}
        onClose={() => setMenuSection(null)}
        options={[
          { icon: 'create-outline', label: 'Renombrar', onPress: () => setEditing(menuSection.id) },
          {
            icon: 'trash-outline',
            label: 'Eliminar sección',
            destructive: true,
            onPress: () => removeSection(menuSection),
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  toolbar: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  toolbarInner: {
    gap: SPACING.sm,
  },
  description: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
    lineHeight: 20,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  segmented: {
    flex: 1,
    maxWidth: 280,
  },
  summary: {
    marginLeft: 'auto',
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
    fontVariant: ['tabular-nums'],
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 110,
  },
  editingHeader: {
    marginBottom: 8,
  },
  addSection: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
  },
  addSectionPressed: {
    backgroundColor: COLORS.surface,
  },
  addSectionText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.medium,
  },
});
