import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { createTask, getProjects, getSections, getStatuses, getTask, updateTask } from '@/lib/api';
import { showMessage } from '@/lib/dialogs';
import { confirmDeleteTask } from '@/features/tasks/taskActions';
import FormScreen from '@/components/FormScreen';
import { TaskFormSkeleton } from '@/components/Skeletons';
import DatePicker from '@/components/ui/DatePicker';
import { Button, Chips, Field, FieldGroup, LockedValue } from '@/components/ui';
import { PRIORITIES, SPACING } from '@/constants/theme';

// /tarea/nueva?projectId=..&sectionId=..  → crear
// /tarea/<id>                             → editar
export default function TareaForm() {
  const { id, projectId, sectionId } = useLocalSearchParams();
  const isNew = id === 'nueva';

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 2,
    due_date: '',
    project_id: projectId ?? null,
    section_id: sectionId ?? null,
    status_id: null,
  });
  const [statuses, setStatuses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inProject, setInProject] = useState(!!projectId);

  useEffect(() => {
    (async () => {
      const [st, pr] = await Promise.all([getStatuses(), getProjects()]);
      setStatuses(st);
      setProjects(pr);
      if (isNew) {
        if (projectId) setSections(await getSections(projectId));
        setForm((f) => ({ ...f, status_id: st[0]?.id ?? null }));
      } else {
        const t = await getTask(id);
        // Las secciones se cargan antes de mostrar el formulario para que no aparezcan después
        if (t.project_id) setSections(await getSections(t.project_id));
        setInProject(!!t.project_id);
        setForm({
          title: t.title,
          description: t.description ?? '',
          priority: t.priority,
          due_date: t.due_date ?? '',
          project_id: t.project_id,
          section_id: t.section_id,
          status_id: t.status_id,
        });
      }
    })()
      .catch((e) => showMessage('No se pudo cargar', e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const currentProject = projects.find((p) => p.id === form.project_id);

  async function save() {
    setSaving(true);
    const values = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim() || null,
      due_date: form.due_date || null,
    };
    try {
      if (isNew) await createTask(values);
      else await updateTask(id, values);
      router.back();
    } catch (e) {
      setSaving(false);
      showMessage('No se pudo guardar', e.message);
    }
  }

  async function remove() {
    if (await confirmDeleteTask({ id, title: form.title })) router.back();
  }

  return (
    <FormScreen
      title={isNew ? 'Nueva tarea' : 'Editar tarea'}
      loading={loading}
      skeleton={<TaskFormSkeleton isNew={isNew} inProject={!!projectId} />}
    >
      <Field
        label="Título"
        value={form.title}
        onChangeText={set('title')}
        placeholder="¿Qué hay que hacer?"
        autoFocus={isNew}
      />
      <Field
        label="Notas"
        value={form.description}
        onChangeText={set('description')}
        placeholder="Detalles, enlaces, pasos…"
        multiline
      />

      {inProject && (
        <FieldGroup label="Proyecto">
          <LockedValue icon="folder" label={currentProject?.name ?? ''} color={currentProject?.color} />
        </FieldGroup>
      )}

      {!!form.project_id && sections.length > 0 && (
        <FieldGroup label="Sección">
          {/* Tocar la sección elegida la desmarca (tarea sin sección) */}
          <Chips
            options={sections.map((s) => ({ value: s.id, label: s.name }))}
            value={form.section_id}
            onChange={(v) => setForm((f) => ({ ...f, section_id: f.section_id === v ? null : v }))}
          />
        </FieldGroup>
      )}

      {/* Las tareas generales no usan estados: solo pendiente / hecha */}
      {!!form.project_id && (
        <FieldGroup label="Estado">
          <Chips
            options={statuses.map((s) => ({ value: s.id, label: s.name, color: s.color }))}
            value={form.status_id}
            onChange={set('status_id')}
          />
        </FieldGroup>
      )}

      <FieldGroup label="Prioridad">
        <Chips
          options={[1, 2, 3].map((p) => ({
            value: p,
            label: PRIORITIES[p].label,
            color: PRIORITIES[p].color,
            icon: PRIORITIES[p].icon,
          }))}
          value={form.priority}
          onChange={set('priority')}
        />
      </FieldGroup>

      <FieldGroup label="Fecha límite">
        <DatePicker value={form.due_date} onChange={set('due_date')} />
      </FieldGroup>

      <View style={styles.actions}>
        <Button
          title={isNew ? 'Crear tarea' : 'Guardar cambios'}
          onPress={save}
          loading={saving}
          disabled={!form.title.trim()}
        />
        {!isNew && <Button title="Eliminar tarea" icon="trash-outline" variant="danger" onPress={remove} />}
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
