import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { IconButton } from '@/components/ui';
import { COLORS, FONT, FONT_SIZE, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

// Encabezado de pantallas secundarias: volver/cerrar, título y acción a la derecha
export default function DetailHeader({ title, onBack, close = false, right }) {
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={styles.header}>
      <View style={[styles.inner, contentWidth]}>
        <IconButton icon={close ? 'close' : 'arrow-back'} label={close ? 'Cerrar' : 'Volver'} onPress={back} />
        {typeof title === 'string' ? (
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        ) : (
          <View style={styles.titleSlot}>{title}</View>
        )}
        <View style={styles.side}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    minHeight: 44,
  },
  title: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontFamily: FONT.semibold,
  },
  titleSlot: {
    flex: 1,
  },
  side: {
    minWidth: 34,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.xs,
  },
});
