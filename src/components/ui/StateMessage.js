import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING, alpha } from '@/constants/theme';

// Estado vacío / error con icono, título y mensaje
export default function StateMessage({ icon, title, message }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={30} color={COLORS.primary} />
      </View>
      {!!title && <Text style={styles.title}>{title}</Text>}
      {!!message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 48,
  },
  iconCircle: {
    width: 64,
    height: 64,
    marginBottom: 4,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(COLORS.primary, 0.12),
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontFamily: FONT.semibold,
    textAlign: 'center',
  },
  message: {
    maxWidth: 320,
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
    textAlign: 'center',
    lineHeight: 20,
  },
});
