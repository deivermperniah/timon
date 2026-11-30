import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONT } from '../../lib/theme';
import { useIsWide } from '../../lib/layout';

const TAB_ICONS = {
  index: ['today', 'today-outline'],
  generales: ['file-tray', 'file-tray-outline'],
  proyectos: ['folder', 'folder-outline'],
  ajustes: ['settings', 'settings-outline'],
};

// Deja ~48 px por pestaña: icono (24) + etiqueta (16) + su padding interno, sin cortar letras
const TAB_BAR_HEIGHT = 64;
const TAB_BAR_PADDING = 8;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const isWide = useIsWide();
  const paddingBottom = insets.bottom > 0 ? insets.bottom + TAB_BAR_PADDING : TAB_BAR_PADDING;

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: COLORS.background },
        tabBarIcon: ({ focused, color }) => {
          const [active, inactive] = TAB_ICONS[route.name];
          return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarPosition: isWide ? 'left' : 'bottom',
        tabBarVariant: isWide ? 'material' : 'uikit',
        tabBarLabelPosition: isWide ? 'below-icon' : undefined,
        tabBarLabelStyle: { fontFamily: FONT.medium, fontSize: 11, lineHeight: 16 },
        tabBarStyle: isWide
          ? { backgroundColor: COLORS.surfaceDeep, borderRightColor: COLORS.border }
          : {
              backgroundColor: COLORS.surfaceDeep,
              borderTopColor: COLORS.border,
              height: TAB_BAR_HEIGHT + paddingBottom,
              paddingTop: 6,
              paddingBottom,
            },
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoy' }} />
      <Tabs.Screen name="generales" options={{ title: 'Generales' }} />
      <Tabs.Screen name="proyectos" options={{ title: 'Proyectos' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
