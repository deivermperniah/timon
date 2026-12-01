import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT, FONT_SIZE, RADIUS } from '@/constants/theme';

// Lista editable de etiquetas: cada una con ×, y un chip "+ Agregar" que se vuelve campo.
// Enter agrega y deja el campo abierto para la siguiente.
export default function TagInput({ values, onChange, addLabel = 'Agregar', placeholder = 'Nombre' }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');

  const add = () => {
    const name = text.trim();
    setText('');
    if (!name || values.some((v) => v.toLowerCase() === name.toLowerCase())) return;
    onChange([...values, name]);
  };

  const remove = (name) => onChange(values.filter((v) => v !== name));

  return (
    <View style={styles.wrap}>
      {values.map((name) => (
        <View key={name} style={styles.tag}>
          <Text style={styles.tagText} numberOfLines={1}>
            {name}
          </Text>
          <Pressable
            onPress={() => remove(name)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Quitar ${name}`}
          >
            <Ionicons name="close" size={16} color={COLORS.textMuted} />
          </Pressable>
        </View>
      ))}

      {adding ? (
        <TextInput
          autoFocus
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          onBlur={() => {
            add();
            setAdding(false);
          }}
          style={styles.input}
        />
      ) : (
        <Pressable
          onPress={() => setAdding(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.addChip, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="add" size={16} color={COLORS.primary} />
          <Text style={styles.addText}>{addLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const CHIP = {
  height: 34,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  paddingHorizontal: 12,
  borderRadius: RADIUS.pill,
  borderWidth: 1,
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    ...CHIP,
    paddingRight: 8,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  tagText: {
    maxWidth: 180,
    color: COLORS.text,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
  },
  addChip: {
    ...CHIP,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
  },
  addText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
  },
  input: {
    ...CHIP,
    minWidth: 160,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceAlt,
    color: COLORS.text,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
    outlineStyle: 'none',
  },
});
