import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/features/auth/auth';
import { signOut } from '@/features/auth/authClient';
import { confirmAction } from '@/lib/dialogs';
import TabScreen from '@/components/TabScreen';
import { ListRow, ListSection, listStyles } from '@/components/ListSection';
import { IconButton } from '@/components/ui';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';

function Profile({ name, email, onEdit, isLast }) {
  return (
    <View style={[styles.profile, !isLast && listStyles.divider]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.profileInfo}>
        <View style={styles.profileNameRow}>
          <Text style={styles.profileName} numberOfLines={1}>
            {name}
          </Text>
          <IconButton icon="create-outline" label="Editar nombre" size={18} onPress={onEdit} />
        </View>
        <Text style={styles.profileEmail} numberOfLines={1}>
          {email}
        </Text>
      </View>
    </View>
  );
}

export default function Ajustes() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || 'Usuario');

  // Al volver de editar el nombre, mostrar el actualizado
  useFocusEffect(useCallback(() => setName(user?.displayName || 'Usuario'), [user]));

  const confirmSignOut = async () => {
    if (
      await confirmAction('¿Cerrar sesión?', 'Tus tareas quedan guardadas en tu cuenta.', 'Cerrar sesión', {
        icon: 'log-out-outline',
      })
    ) {
      signOut();
    }
  };

  return (
    <TabScreen title="Ajustes" subtitle="Cuenta y aplicación">
      <View style={styles.sections}>
        <ListSection title="Cuenta">
          <Profile name={name} email={user?.email ?? ''} onEdit={() => router.push('/perfil')} />
          <ListRow icon="log-out-outline" label="Cerrar sesión" destructive onPress={confirmSignOut} />
        </ListSection>

        <ListSection title="Información">
          <ListRow icon="information-circle-outline" label="Versión" value={Constants.expoConfig?.version} />
        </ListSection>

        <Text style={styles.footer}>
          Timón es tu app para organizar el día a día: anota tus pendientes, agrúpalos en proyectos y
          sigue su avance hasta completarlos. Sin anuncios y con tus datos siempre en tu cuenta.
        </Text>
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  sections: {
    gap: SPACING.lg,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: SPACING.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZE.heading,
    fontFamily: FONT.bold,
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    flexShrink: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontFamily: FONT.semibold,
  },
  profileEmail: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
  },
  footer: {
    paddingTop: SPACING.sm,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: SPACING.sm,
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.regular,
  },
});
