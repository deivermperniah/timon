import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BUTTON, COLORS, FONT, FONT_SIZE, INPUT, RADIUS, SPACING, alpha } from '@/constants/theme';

const pressed = ({ pressed: p }) => p && { opacity: 0.75 };

export function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={COLORS.primary} size="large" />
    </View>
  );
}

const BUTTON_VARIANTS = {
  primary: { bg: COLORS.primary, fg: COLORS.onPrimary },
  secondary: { bg: COLORS.surfaceAlt, fg: COLORS.textSoft, border: COLORS.border },
  danger: { bg: alpha(COLORS.danger, 0.12), fg: COLORS.danger },
  dangerSolid: { bg: COLORS.dangerStrong, fg: COLORS.text },
  ghost: { bg: 'transparent', fg: COLORS.primary },
};

export function Button({ title, icon, onPress, variant = 'primary', disabled, loading, style }) {
  const v = BUTTON_VARIANTS[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={(state) => [
        styles.button,
        { backgroundColor: v.bg },
        v.border && { borderWidth: 1, borderColor: v.border },
        (disabled || loading) && styles.disabled,
        pressed(state),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={v.fg} />}
          <Text style={[styles.buttonText, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, color = COLORS.primary, size = 24 }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={(state) => [styles.iconButton, pressed(state)]}
    >
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
}

export function Field({ label, hint, style, multiline, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        placeholderTextColor={COLORS.placeholder}
        multiline={multiline}
        {...inputProps}
        style={[styles.input, multiline && styles.inputMultiline, focused && styles.inputFocused, style]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

// Campo de una línea con confirmar / cancelar (crear o renombrar en el sitio)
export function InlineEdit({ initialValue = '', placeholder, onSubmit, onCancel }) {
  const [value, setValue] = useState(initialValue);
  const ready = value.trim().length > 0 && value.trim() !== initialValue.trim();
  const submit = () => (ready ? onSubmit(value.trim()) : onCancel());
  return (
    <View style={styles.inlineEdit}>
      <TextInput
        autoFocus
        value={value}
        onChangeText={setValue}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeholder}
        onSubmitEditing={submit}
        returnKeyType="done"
        style={[styles.input, styles.inputFocused, styles.inlineInput]}
      />
      <IconButton icon="close" label="Cancelar" color={COLORS.textMuted} size={22} onPress={onCancel} />
      <IconButton
        icon="checkmark-circle"
        label="Guardar"
        color={ready ? COLORS.primary : COLORS.textSubtle}
        size={30}
        onPress={submit}
      />
    </View>
  );
}

// Valor fijo, no editable (p. ej. el proyecto actual o la fecha "Hoy")
export function LockedValue({ icon, label, detail, color = COLORS.primary }) {
  return (
    <View style={[styles.locked, { borderColor: alpha(color, 0.4), backgroundColor: alpha(color, 0.1) }]}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={styles.lockedLabel} numberOfLines={1}>
        {label}
      </Text>
      {!!detail && (
        <Text style={styles.lockedDetail} numberOfLines={1}>
          {detail}
        </Text>
      )}
    </View>
  );
}

// Etiqueta de un grupo de opciones (misma tipografía que Field)
export function FieldGroup({ label, hint, children }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

// Selector de opciones tipo "chips". Cada opción puede tener color, icono y disabled (con candado).
export function Chips({ options, value, onChange }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const active = o.value === value;
        const color = o.color ?? COLORS.primary;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            disabled={o.disabled}
            accessibilityRole="radio"
            accessibilityState={{ selected: active, disabled: !!o.disabled }}
            style={(state) => [
              styles.chip,
              active && { backgroundColor: alpha(color, 0.14), borderColor: color },
              o.disabled && !active && styles.chipDisabled,
              pressed(state),
            ]}
          >
            {o.icon ? (
              <Ionicons name={o.icon} size={14} color={active || o.color ? color : COLORS.textMuted} />
            ) : (
              o.color && <View style={[styles.chipDot, { backgroundColor: color }]} />
            )}
            <Text style={[styles.chipText, active && { color: COLORS.text }]}>{o.label}</Text>
            {o.disabled && <Ionicons name="lock-closed" size={12} color={COLORS.textSubtle} />}
          </Pressable>
        );
      })}
    </View>
  );
}

// Control segmentado (p. ej. Lista / Kanban)
export function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && styles.segmentActive]}
          >
            {o.icon && <Ionicons name={o.icon} size={16} color={active ? COLORS.text : COLORS.textMuted} />}
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Botón flotante para crear
export function Fab({ onPress, label = 'Crear', bottom = SPACING.lg }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={(state) => [styles.fab, { bottom }, pressed(state)]}
    >
      <Ionicons name="add" size={28} color={COLORS.onPrimary} />
    </Pressable>
  );
}

// Título de un grupo de elementos (Atrasadas, Frontend, …) con contador opcional
export function GroupTitle({ title, count, color = COLORS.textMuted, right }) {
  return (
    <View style={styles.groupTitle}>
      <Text style={[styles.groupTitleText, { color }]} numberOfLines={1}>
        {title}
      </Text>
      {count != null && <Text style={styles.groupCount}>{count}</Text>}
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  button: {
    ...BUTTON,
  },
  buttonText: {
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.semibold,
  },
  disabled: {
    opacity: 0.45,
  },
  iconButton: {
    padding: SPACING.xs,
  },
  field: {
    gap: 8,
  },
  label: {
    color: COLORS.textSoft,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
    paddingHorizontal: 2,
  },
  hint: {
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.regular,
    paddingHorizontal: 2,
  },
  input: {
    ...INPUT,
    outlineStyle: 'none',
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  inputFocused: {
    borderColor: COLORS.primary,
  },
  inlineEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inlineInput: {
    flex: 1,
    marginRight: 4,
  },
  locked: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  lockedLabel: {
    flexShrink: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.semibold,
  },
  lockedDetail: {
    flex: 1,
    textAlign: 'right',
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.regular,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  chipDisabled: {
    opacity: 0.5,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    color: COLORS.textSoft,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  segment: {
    flex: 1,
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADIUS.pill,
  },
  segmentActive: {
    backgroundColor: COLORS.surfaceAlt,
  },
  segmentText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
  },
  segmentTextActive: {
    color: COLORS.text,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 6px 16px ${alpha(COLORS.primary, 0.35)}`,
  },
  groupTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.xs,
    marginBottom: 8,
  },
  groupTitleText: {
    flexShrink: 1,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.semibold,
  },
  groupCount: {
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
    fontVariant: ['tabular-nums'],
  },
});
