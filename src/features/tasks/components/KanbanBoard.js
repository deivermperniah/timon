import { useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import TaskItem from './TaskItem';
import { showMessage } from '@/lib/dialogs';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';

const COLUMN_WIDTH = 290;
const CARD_WIDTH = COLUMN_WIDTH - SPACING.sm * 2 - 2;
// Junto a los bordes del tablero, el arrastre lo desplaza horizontalmente
const EDGE = 48;
const SCROLL_STEP = 12;

function DraggableCard({ task, onToggle, dragging, handlers }) {
  const config = useMemo(
    () => ({
      // Con mouse se arrastra al moverlo; en táctil hay que mantener presionado para no chocar con el scroll
      ...(Platform.OS === 'web' ? { minDistance: 5 } : { activateAfterLongPress: 250 }),
      runOnJS: true,
      onActivate: (e) => handlers.current.start(task, e),
      onUpdate: (e) => handlers.current.move(e),
      onDeactivate: (e) => handlers.current.end(e),
    }),
    [task, handlers]
  );
  const gesture = usePanGesture(config);

  return (
    <GestureDetector gesture={gesture} touchAction="pan-x pan-y">
      <View style={dragging && styles.placeholder}>
        <TaskItem task={task} card onToggle={onToggle} />
      </View>
    </GestureDetector>
  );
}

// Tablero por estados: mantener presionada una tarjeta y soltarla en otra columna cambia su estado
export default function KanbanBoard({ statuses, tasks, onToggle, onMove }) {
  const containerRef = useRef(null);
  const boardRef = useRef(null);
  const rect = useRef({ x: 0, y: 0, width: 0 });
  const scrollX = useRef(0);
  const contentWidth = useRef(0);
  const drag = useRef(null);
  const timer = useRef(null);
  const handlers = useRef({});
  const [dragTask, setDragTask] = useState(null);
  const [hover, setHover] = useState(null);
  // Estado elegido al soltar, mientras se guarda (evita que la tarjeta vuelva a su columna un instante)
  const [moved, setMoved] = useState({});

  const left = useSharedValue(0);
  const top = useSharedValue(0);
  const overlayStyle = useAnimatedStyle(
    () => ({ transform: [{ translateX: left.value }, { translateY: top.value }, { rotate: '2deg' }] }),
    Platform.OS === 'web' ? [left, top] : undefined
  );

  const measure = () =>
    containerRef.current?.measureInWindow((x, y, width) => {
      rect.current = { x, y, width };
    });

  const columnAt = (absX) => {
    const pos = absX - rect.current.x + scrollX.current - SPACING.md;
    const idx = Math.floor(pos / (COLUMN_WIDTH + SPACING.sm));
    return statuses[Math.max(0, Math.min(statuses.length - 1, idx))].id;
  };

  const follow = (absX, absY) => {
    const d = drag.current;
    d.absX = absX;
    left.value = absX - rect.current.x - d.dx;
    top.value = absY - rect.current.y - d.dy;
    setHover(columnAt(absX));
  };

  const stopScroll = () => {
    clearInterval(timer.current);
    timer.current = null;
  };

  const autoScroll = () => {
    if (!drag.current?.dir) return stopScroll();
    if (timer.current) return;
    timer.current = setInterval(() => {
      const d = drag.current;
      if (!d?.dir) return stopScroll();
      const max = Math.max(0, contentWidth.current - rect.current.width);
      const next = Math.max(0, Math.min(max, scrollX.current + d.dir * SCROLL_STEP));
      if (next === scrollX.current) return;
      scrollX.current = next;
      boardRef.current?.scrollTo({ x: next, animated: false });
      setHover(columnAt(d.absX));
    }, 16);
  };

  handlers.current = {
    start: (task, e) => {
      measure();
      drag.current = { task, dx: e.x, dy: e.y, absX: e.absoluteX, dir: 0 };
      setDragTask(task);
      follow(e.absoluteX, e.absoluteY);
    },
    move: (e) => {
      if (!drag.current) return;
      follow(e.absoluteX, e.absoluteY);
      const { x, width } = rect.current;
      drag.current.dir = e.absoluteX < x + EDGE ? -1 : e.absoluteX > x + width - EDGE ? 1 : 0;
      autoScroll();
    },
    end: async (e) => {
      const d = drag.current;
      if (!d) return;
      stopScroll();
      drag.current = null;
      setDragTask(null);
      setHover(null);
      const target = columnAt(d.absX);
      if (e.canceled || target === d.task.status_id) return;
      setMoved((m) => ({ ...m, [d.task.id]: target }));
      try {
        await onMove(d.task, target);
      } catch (err) {
        showMessage('No se pudo mover la tarea', err.message);
      } finally {
        setMoved(({ [d.task.id]: _, ...rest }) => rest);
      }
    },
  };

  return (
    <View ref={containerRef} style={styles.container} onLayout={measure}>
      <ScrollView
        ref={boardRef}
        horizontal
        scrollEnabled={!dragTask}
        contentContainerStyle={styles.board}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          scrollX.current = e.nativeEvent.contentOffset.x;
        }}
        onContentSizeChange={(w) => {
          contentWidth.current = w;
        }}
      >
        {statuses.map((status) => {
          const list = tasks.filter((t) => (moved[t.id] ?? t.status_id) === status.id);
          return (
            <View key={status.id} style={[styles.column, !!dragTask && hover === status.id && styles.columnActive]}>
              <View style={styles.columnHeader}>
                <View style={[styles.dot, { backgroundColor: status.color }]} />
                <Text style={styles.columnTitle}>{status.name}</Text>
                <Text style={styles.columnCount}>{list.length}</Text>
              </View>
              <ScrollView
                scrollEnabled={!dragTask}
                contentContainerStyle={styles.columnBody}
                showsVerticalScrollIndicator={false}
              >
                {list.map((t) => (
                  <DraggableCard
                    key={t.id}
                    task={t}
                    onToggle={onToggle}
                    dragging={dragTask?.id === t.id}
                    handlers={handlers}
                  />
                ))}
                {list.length === 0 && <Text style={styles.columnEmpty}>Sin tareas</Text>}
              </ScrollView>
            </View>
          );
        })}
      </ScrollView>

      {dragTask && (
        <Animated.View pointerEvents="none" style={[styles.overlay, overlayStyle]}>
          <TaskItem task={dragTask} card />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  board: {
    gap: SPACING.sm,
    padding: SPACING.md,
    paddingBottom: 96,
  },
  column: {
    width: COLUMN_WIDTH,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceDeep,
  },
  columnActive: {
    borderColor: COLORS.primary,
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  columnTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.semibold,
  },
  columnCount: {
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
    fontVariant: ['tabular-nums'],
  },
  columnBody: {
    gap: 8,
  },
  columnEmpty: {
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
    textAlign: 'center',
    paddingVertical: SPACING.lg,
  },
  placeholder: {
    opacity: 0.35,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: CARD_WIDTH,
  },
});
