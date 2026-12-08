import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING, alpha } from '@/constants/theme';

export default function ProjectCard({ project }) {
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

const styles = StyleSheet.create({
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
    backgroundColor: COLORS.border,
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
