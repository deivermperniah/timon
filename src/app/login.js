import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { signIn, signUp } from '@/features/auth/authClient';
import { Button, Field } from '@/components/ui';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING, alpha } from '@/constants/theme';

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MODES = {
  login: {
    title: 'Bienvenido de nuevo',
    subtitle: 'Inicia sesión para ver tus tareas.',
    submit: 'Iniciar sesión',
    switchPrompt: '¿No tienes cuenta? ',
    switchAction: 'Crea una',
  },
  signup: {
    title: 'Crea tu cuenta',
    subtitle: 'Organiza tus tareas y proyectos, sin anuncios.',
    submit: 'Crear cuenta',
    switchPrompt: '¿Ya tienes cuenta? ',
    switchAction: 'Inicia sesión',
  },
};

export default function Login() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const copy = MODES[mode];

  const validate = () => {
    if (mode === 'signup' && !name.trim()) return 'Escribe tu nombre.';
    if (!EMAIL_PATTERN.test(email.trim())) return 'Escribe un correo válido.';
    if (password.length < MIN_PASSWORD_LENGTH)
      return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    return '';
  };

  async function submit() {
    const invalid = validate();
    setError(invalid);
    if (invalid) return;
    setBusy(true);
    try {
      if (mode === 'login') await signIn(email.trim(), password);
      else await signUp(name.trim(), email.trim(), password);
      // El guard de app/_layout.js redirige al entrar
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  const switchMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setError('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.brand}>
              <View style={styles.logo}>
                <MaterialCommunityIcons name="ship-wheel" size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.appName}>Timón</Text>
            </View>

            <View style={styles.heading}>
              <Text style={styles.title}>{copy.title}</Text>
              <Text style={styles.subtitle}>{copy.subtitle}</Text>
            </View>

            {!!error && (
              <View style={styles.alert}>
                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.alertText}>{error}</Text>
              </View>
            )}

            {mode === 'signup' && (
              <Field
                label="Nombre"
                placeholder="¿Cómo te llamas?"
                value={name}
                onChangeText={setName}
                autoComplete="name"
                textContentType="name"
                editable={!busy}
              />
            )}

            <Field
              label="Correo electrónico"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              editable={!busy}
            />

            <View>
              <Field
                label="Contraseña"
                placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                textContentType={mode === 'login' ? 'password' : 'newPassword'}
                onSubmitEditing={submit}
                returnKeyType="go"
                editable={!busy}
                style={styles.passwordInput}
              />
              <Pressable
                style={styles.eye}
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>

            <Button title={copy.submit} onPress={submit} loading={busy} style={styles.submit} />

            <Pressable onPress={switchMode} hitSlop={8} style={styles.switch}>
              <Text style={styles.switchText}>
                {copy.switchPrompt}
                <Text style={styles.switchAction}>{copy.switchAction}</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.md,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: SPACING.md,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(COLORS.primary, 0.12),
  },
  appName: {
    color: COLORS.text,
    fontSize: FONT_SIZE.heading,
    fontFamily: FONT.bold,
    letterSpacing: -0.3,
  },
  heading: {
    gap: 4,
    marginTop: SPACING.xs,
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
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: alpha(COLORS.danger, 0.1),
    borderWidth: 1,
    borderColor: alpha(COLORS.danger, 0.3),
  },
  alertText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
  },
  passwordInput: {
    paddingRight: 44,
  },
  eye: {
    position: 'absolute',
    right: 12,
    bottom: 12,
  },
  submit: {
    marginTop: SPACING.xs,
  },
  switch: {
    alignSelf: 'center',
  },
  switchText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
  },
  switchAction: {
    color: COLORS.primary,
    fontFamily: FONT.semibold,
  },
});
