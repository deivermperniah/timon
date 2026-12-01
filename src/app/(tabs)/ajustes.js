import { StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useAuth } from '@/features/auth/auth';
import { signOut } from '@/features/auth/authClient';
import { confirmAction } from '@/lib/dialogs';
import TabScreen from '@/components/TabScreen';
import { ListRow, ListSection, listStyles } from '@/components/ListSection';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';

function Profile({ email, isLast }) {
  return (
    <View style={[styles.profile, !isLast && listStyles.divider]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{email.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.profileInfo}>
        <Text style={styles.profileLabel}>Sesión iniciada como</Text>
        <Text style={styles.profileEmail} numberOfLines={1}>
          {email}
        </Text>
      </View>
    </View>
  );
}

export default function Ajustes() {
  const { user } = useAuth();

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
          <Profile email={user?.email ?? ''} />
          <ListRow icon="log-out-outline" label="Cerrar sesión" destructive onPress={confirmSignOut} />
        </ListSection>

        <ListSection title="Información">
          <ListRow icon="information-circle-outline" label="Versión" value={Constants.expoConfig?.version} />
        </ListSection>

        <Text style={styles.footer}>Timón · Tus tareas, sin anuncios</Text>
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
  profileLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.regular,
  },
  profileEmail: {
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.semibold,
  },
  footer: {
    paddingTop: SPACING.sm,
    textAlign: 'center',
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.regular,
  },
});
