import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { createProject, createSection, deleteProject, getProject, updateProject } from '@/lib/api';
import { confirmAction, showMessage } from '@/lib/dialogs';
import FormScreen from '@/components/FormScreen';
import { ProjectFormSkeleton } from '@/components/Skeletons';
import TagInput from '@/components/ui/TagInput';
import { Button, Field, FieldGroup } from '@/components/ui';
import { COLORS, PROJECT_COLORS, RADIUS, SPACING } from '@/constants/theme';

function ColorPicker({ value, onChange }) {
  return (
    <View style={styles.swatches}>
      {PROJECT_COLORS.map((c) => {
        const active = c === value;
        return (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Color ${c}`}
            style={[styles.swatch, active && { borderColor: c }]}
          >
            <View style={[styles.swatchFill, { backgroundColor: c }]}>
              {active && <Ionicons name="checkmark" size={18} color={COLORS.onPrimary} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// Crear (sin ?id) o editar (?id=...) un proyecto
export default function EditarProyecto() {
  const { id } = useLocalSearchParams();
  const [form, setForm] = useState({ name: '', description: '', color: PROJECT_COLORS[0] });
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProject(id)
      .then((p) => setForm({ name: p.name, description: p.description ?? '', color: p.color }))
      .catch((e) => showMessage('No se pudo cargar', e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    const values = { ...form, name: form.name.trim(), description: form.description.trim() || null };
    try {
      if (id) {
        await updateProject(id, values);
        router.back();
      } else {
        const project = await createProject(values);
        await Promise.all(sections.map((n, i) => createSection(project.id, n, i)));
        router.replace(`/proyecto/${project.id}`);
      }
    } catch (e) {
      setSaving(false);
      showMessage('No se pudo guardar', e.message);
    }
  }

  async function remove() {
    const ok = await confirmAction(
      '¿Eliminar proyecto?',
      'Se borrarán también sus secciones y tareas. No se puede deshacer.',
      'Eliminar',
      { icon: 'trash-outline' },
    );
    if (!ok) return;
    await deleteProject(id);
    router.dismissTo('/proyectos');
  }

  return (
    <FormScreen title={id ? 'Editar proyecto' : 'Nuevo proyecto'} loading={loading} skeleton={<ProjectFormSkeleton />}>
      <Field
        label="Nombre"
        value={form.name}
        onChangeText={set('name')}
        placeholder="Ej. App de la Biblia"
        autoFocus={!id}
        returnKeyType="next"
      />
      <Field
        label="Descripción"
        value={form.description}
        onChangeText={set('description')}
        placeholder="Opcional"
        multiline
      />
      <FieldGroup label="Color">
        <ColorPicker value={form.color} onChange={set('color')} />
      </FieldGroup>
      {!id && (
        <FieldGroup label="Secciones (opcional)">
          <TagInput values={sections} onChange={setSections} addLabel="Agregar sección" placeholder="Ej. Frontend" />
        </FieldGroup>
      )}

      <View style={styles.actions}>
        <Button
          title={id ? 'Guardar cambios' : 'Crear proyecto'}
          onPress={save}
          loading={saving}
          disabled={!form.name.trim()}
        />
        {id && <Button title="Eliminar proyecto" icon="trash-outline" variant="danger" onPress={remove} />}
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  swatch: {
    padding: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchFill: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
