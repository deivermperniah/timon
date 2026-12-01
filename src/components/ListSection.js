import { Children, cloneElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';

export function ListRow({ icon, iconColor = COLORS.primary, label, value, onPress, destructive, isLast }) {
  const color = destructive ? COLORS.danger : COLORS.text;
  return (
    <Pressable
      style={({ pressed }) => [styles.row, !isLast && listStyles.divider, pressed && onPress && styles.rowPressed]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <Ionicons name={icon} size={20} color={destructive ? COLORS.danger : iconColor} />
      <Text style={[styles.rowLabel, { color }]}>{label}</Text>
      {value != null && (
        <Text style={styles.rowValue} numberOfLines={1}>
          {value}
        </Text>
      )}
      {onPress && !destructive && <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />}
    </Pressable>
  );
}

// Grupo de filas con título, en una tarjeta con separadores finos
export function ListSection({ title, children }) {
  const rows = Children.toArray(children);
  return (
    <View style={styles.section}>
      {title && <Text style={styles.sectionTitle}>{title}</Text>}
      <View style={styles.sectionCard}>
        {rows.map((row, i) => cloneElement(row, { isLast: i === rows.length - 1 }))}
      </View>
    </View>
  );
}

export const listStyles = StyleSheet.create({
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
});

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.semibold,
    paddingHorizontal: SPACING.xs,
  },
  sectionCard: listStyles.card,
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
  },
  rowPressed: {
    backgroundColor: COLORS.surfaceAlt,
  },
  rowLabel: {
    flex: 1,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.regular,
  },
  rowValue: {
    flexShrink: 1,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
  },
});
