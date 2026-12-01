import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui';
import { registerDialogPresenter } from '@/lib/dialogs';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING, alpha } from '@/constants/theme';

export default function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolveRef = useRef(null);
  // Conserva el contenido mientras el modal se desvanece al cerrarse
  const lastDialog = useRef(null);
  if (dialog) lastDialog.current = dialog;
  const shown = lastDialog.current;

  const close = useCallback((result) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setDialog(null);
  }, []);

  useEffect(
    () =>
      registerDialogPresenter(
        (next) =>
          new Promise((resolve) => {
            resolveRef.current?.(false);
            resolveRef.current = resolve;
            setDialog(next);
          })
      ),
    []
  );

  const isConfirm = Boolean(shown?.confirmText);
  const accent = isConfirm ? COLORS.danger : COLORS.primary;

  return (
    <>
      {children}
      <Modal
        transparent
        visible={dialog !== null}
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => close(false)}
      >
        <Pressable style={styles.overlay} onPress={() => close(false)}>
          <Pressable style={styles.dialog} accessibilityRole="alert">
            {shown && (
              <>
                <View style={[styles.iconCircle, { backgroundColor: alpha(accent, 0.12) }]}>
                  <Ionicons name={shown.icon} size={28} color={accent} />
                </View>
                <Text style={styles.title}>{shown.title}</Text>
                {!!shown.message && <Text style={styles.message}>{shown.message}</Text>}

                {isConfirm ? (
                  <View style={styles.actions}>
                    <Button title="Cancelar" variant="secondary" onPress={() => close(false)} style={styles.flex} />
                    <Button
                      title={shown.confirmText}
                      variant="dangerSolid"
                      onPress={() => close(true)}
                      style={styles.flex}
                    />
                  </View>
                ) : (
                  <Button title="Entendido" onPress={() => close(true)} style={styles.single} />
                )}
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  iconCircle: {
    width: 56,
    height: 56,
    marginBottom: 4,
    borderRadius: RADIUS.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontFamily: FONT.semibold,
    textAlign: 'center',
  },
  message: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
    textAlign: 'center',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    width: '100%',
    marginTop: SPACING.sm,
  },
  flex: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  single: {
    alignSelf: 'stretch',
    marginTop: SPACING.sm,
  },
});
