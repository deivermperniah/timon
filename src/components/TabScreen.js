import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from './ScreenHeader';
import { Fab, Loading } from '@/components/ui';
import { COLORS, REFRESH_CONTROL_THEME, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

// Estructura común de las pestañas: encabezado, contenido desplazable y botón de crear
export default function TabScreen({ title, subtitle, headerRight, loading, refreshing, onRefresh, onCreate, createLabel, children }) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScreenHeader title={title} subtitle={subtitle} right={headerRight} />
      {loading ? (
        <Loading />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, onCreate && styles.withFab]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh && <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} {...REFRESH_CONTROL_THEME} />
          }
        >
          <View style={contentWidth}>{children}</View>
        </ScrollView>
      )}
      {onCreate && !loading && <Fab onPress={onCreate} label={createLabel} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  withFab: {
    paddingBottom: 96,
  },
});
