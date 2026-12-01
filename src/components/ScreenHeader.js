import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT, FONT_SIZE, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

// Encabezado de las pestañas principales: título grande, subtítulo y acción opcional
export default function ScreenHeader({ title, subtitle, right }) {
  return (
    <View style={styles.header}>
      <View style={[styles.inner, contentWidth]}>
        <View style={styles.texts}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {!!subtitle && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  texts: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.display,
    fontFamily: FONT.bold,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
  },
});
