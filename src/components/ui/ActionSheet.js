import { useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

// Menú de opciones que sube desde abajo.
// options: [{ icon, label, onPress, destructive }]
export default function ActionSheet({ visible, title, options = [], onClose }) {
  const insets = useSafeAreaInsets();
  // Conserva el contenido mientras el modal se cierra
  const last = useRef({ title, options });
  if (visible) last.current = { title, options };
  const shown = last.current;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, contentWidth, { paddingBottom: insets.bottom + SPACING.md }]}>
          <View style={styles.handle} />
          {!!shown.title && (
            <Text style={styles.title} numberOfLines={1}>
              {shown.title}
            </Text>
          )}
          <View style={styles.options}>
            {shown.options.map((o) => {
              const color = o.destructive ? COLORS.danger : COLORS.text;
              return (
                <Pressable
                  key={o.label}
                  onPress={() => {
                    onClose();
                    o.onPress();
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                >
                  <Ionicons name={o.icon} size={20} color={o.destructive ? COLORS.danger : COLORS.textSoft} />
                  <Text style={[styles.optionText, { color }]}>{o.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cancel, pressed && styles.optionPressed]}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  sheet: {
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    marginBottom: SPACING.xs,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.borderStrong,
  },
  title: {
    paddingHorizontal: SPACING.xs,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.semibold,
  },
  options: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceAlt,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.medium,
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
  },
  cancelText: {
    color: COLORS.textSoft,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.semibold,
  },
});
