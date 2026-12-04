import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { AuthProvider, useAuth } from '@/features/auth/auth';
import DialogProvider from '@/components/DialogProvider';
import { COLORS } from '@/constants/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Guard({ ready }) {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const done = ready && !loading;

  useEffect(() => {
    if (!done) return;
    SplashScreen.hideAsync().catch(() => {});
    const inLogin = segments[0] === 'login';
    if (!user && !inLogin) router.replace('/login');
    if (user && inLogin) router.replace('/');
  }, [user, done, segments]);

  if (!done) return <View style={{ flex: 1, backgroundColor: COLORS.background }} />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" options={{ animation: 'fade' }} />
      <Stack.Screen name="proyecto/[id]" />
      <Stack.Screen name="proyecto/editar" options={{ presentation: 'modal' }} />
      <Stack.Screen name="tarea/[id]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="completadas" />
      <Stack.Screen name="finalizadas" />
      <Stack.Screen name="perfil" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    ...Ionicons.font,
    ...MaterialCommunityIcons.font,
  });

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar style="light" />
      <DialogProvider>
        <AuthProvider>
          <Guard ready={fontsLoaded || !!fontError} />
        </AuthProvider>
      </DialogProvider>
    </GestureHandlerRootView>
  );
}
