import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { GroupTitle } from '@/components/ui';
import { listStyles } from '@/components/ListSection';
import { COLORS, FONT, FONT_SIZE, PRIORITIES, RADIUS, SPACING, alpha } from '@/constants/theme';
import { today } from '@/lib/dates';
import { formatDue } from '@/lib/format';
import { confirmDeleteTask } from '@/features/tasks/taskActions';

function Meta({ icon, color = COLORS.textMuted, dot, children }) {
  return (
    <View style={styles.metaItem}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : <Ionicons name={icon} size={13} color={color} />}
      <Text style={[styles.metaText, { color }]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

// Fondo que aparece detrás de la fila al deslizar (Editar a la izquierda, Eliminar a la derecha)
function SwipePanel({ icon, label, color }) {
  return (
    <View style={[styles.panel, { backgroundColor: color }]}>
      <Ionicons name={icon} size={20} color={COLORS.text} />
      <Text style={styles.panelText}>{label}</Text>
    </View>
  );
}

const SWIPE_DISTANCE = 96;

// Fila de tarea. Dentro de un TaskGroup (con separador) o suelta como tarjeta (card).
// En listas: deslizar a la derecha edita y a la izquierda elimina; onChanged recarga la lista.
export default function TaskItem({
  task,
  onToggle,
  onLongPress,
  onChanged,
  showProject = false,
  showDue = true,
  card = false,
  isLast,
}) {
  const swipeRef = useRef(null);
  const done = !!task.status?.is_done;
  // Tarea de proyecto en un estado intermedio (En proceso): círculo a medio llenar
  const inProgress = !!task.project_id && !!task.status && !done && task.status.position > 0;
  const t0 = today();
  const overdue = !done && task.due_date && task.due_date < t0;
  const dueColor = overdue ? COLORS.danger : task.due_date === t0 && !done ? COLORS.primary : COLORS.textMuted;
  const priority = PRIORITIES[task.priority] ?? PRIORITIES[2];

  const edit = () => router.push(`/tarea/${task.id}`);

  const row = (
    <Pressable
      style={({ pressed }) => [styles.row, card && styles.card, pressed && styles.pressed]}
      onPress={edit}
      onLongPress={onLongPress ? () => onLongPress(task) : undefined}
      accessibilityRole="button"
      accessibilityLabel={task.title}
    >
      <Pressable
        hitSlop={10}
        onPress={() => onToggle?.(task)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done ? true : inProgress ? 'mixed' : false }}
        accessibilityLabel={
          task.project_id
            ? `Cambiar estado: ${task.status?.name ?? ''}`
            : done
              ? 'Marcar como pendiente'
              : 'Marcar como finalizada'
        }
        style={[
          styles.check,
          { borderColor: priority.color, backgroundColor: alpha(priority.color, 0.1) },
          done && styles.checkDone,
        ]}
      >
        {inProgress && <View style={[styles.checkHalf, { backgroundColor: priority.color }]} />}
        {done && <Ionicons name="checkmark" size={14} color={COLORS.onPrimary} />}
      </Pressable>

      <View style={styles.body}>
        <Text style={[styles.title, done && styles.titleDone]} numberOfLines={2}>
          {task.title}
        </Text>
        <View style={styles.meta}>
          {/* Las tareas generales no usan estados: solo pendiente / hecha */}
          {task.status && !done && task.project_id && <Meta dot={task.status.color}>{task.status.name}</Meta>}
          {showDue && (
            <Meta icon="calendar-clear-outline" color={dueColor}>
              {task.due_date ? formatDue(task.due_date) : 'Sin fecha'}
            </Meta>
          )}
          {showProject && task.project && (
            <Meta icon="folder-outline" color={task.project.color}>
              {task.project.name}
            </Meta>
          )}
          {!!task.description && <Ionicons name="reorder-three-outline" size={15} color={COLORS.textSubtle} />}
        </View>
      </View>
    </Pressable>
  );

  // En Kanban (card) no hay deslizamiento: chocaría con el scroll horizontal del tablero
  if (card) return row;

  // La acción se ejecuta al completar el deslizamiento; la fila vuelve a su sitio
  const onSwipe = async (direction) => {
    swipeRef.current?.close();
    if (direction === 'right') edit();
    else if (await confirmDeleteTask(task)) onChanged?.();
  };

  return (
    <Swipeable
      ref={swipeRef}
      friction={1.5}
      dragOffsetFromLeft={30}
      dragOffsetFromRight={-30}
      leftThreshold={SWIPE_DISTANCE * 0.6}
      rightThreshold={SWIPE_DISTANCE * 0.6}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={() => <SwipePanel icon="create-outline" label="Editar" color={COLORS.primaryStrong} />}
      renderRightActions={() => <SwipePanel icon="trash-outline" label="Eliminar" color={COLORS.dangerStrong} />}
      onSwipeableOpen={onSwipe}
      containerStyle={!isLast && listStyles.divider}
    >
      {row}
    </Swipeable>
  );
}

// Grupo de tareas con título y contador (Atrasadas, Frontend, Pendientes…)
// header reemplaza al título (p. ej. para renombrar la sección en el sitio)
export function TaskGroup({ title, color, tasks, count = tasks.length, right, header, emptyText, ...itemProps }) {
  return (
    <View style={styles.group}>
      {header || (title && <GroupTitle title={title} count={count} color={color} right={right} />)}
      {tasks.length > 0 ? (
        <View style={listStyles.card}>
          {tasks.map((t, i) => (
            <TaskItem key={t.id} task={t} isLast={i === tasks.length - 1} {...itemProps} />
          ))}
        </View>
      ) : (
        emptyText && <Text style={styles.empty}>{emptyText}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
  },
  card: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pressed: {
    backgroundColor: COLORS.surfaceAlt,
  },
  check: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  checkHalf: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '50%',
  },
  checkDone: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success,
  },
  body: {
    flex: 1,
    gap: 6,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.medium,
    lineHeight: 22,
  },
  titleDone: {
    color: COLORS.textSubtle,
    textDecorationLine: 'line-through',
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 12,
    rowGap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '100%',
  },
  metaText: {
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.medium,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  panel: {
    width: SWIPE_DISTANCE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  panelText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.semibold,
  },
  group: {
    marginBottom: SPACING.lg,
  },
  empty: {
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
    paddingHorizontal: SPACING.xs,
  },
});
