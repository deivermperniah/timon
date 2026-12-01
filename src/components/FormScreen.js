import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DetailHeader from './DetailHeader';
import { Loading } from '@/components/ui';
import { COLORS, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

// Estructura común de los formularios (modales): encabezado con cerrar y campos desplazables
export default function FormScreen({ title, loading, children }) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <DetailHeader title={title} close />
      {loading ? (
        <Loading />
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.fields, contentWidth]}>{children}</View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  fields: {
    gap: SPACING.lg,
  },
});
