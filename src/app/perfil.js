import { useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/features/auth/auth';
import { updateName } from '@/features/auth/authClient';
import { showMessage } from '@/lib/dialogs';
import FormScreen from '@/components/FormScreen';
import { Button, Field } from '@/components/ui';

export default function Perfil() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName ?? '');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await updateName(name.trim());
      router.back();
    } catch (e) {
      setSaving(false);
      showMessage('No se pudo guardar', e.message);
    }
  }

  return (
    <FormScreen title="Editar nombre">
      <Field
        label="Nombre y apellido"
        value={name}
        onChangeText={setName}
        placeholder="Ej. Ana Pérez"
        autoComplete="name"
        textContentType="name"
        autoFocus
        onSubmitEditing={save}
        returnKeyType="done"
      />
      <Button title="Guardar cambios" onPress={save} loading={saving} disabled={!name.trim()} />
    </FormScreen>
  );
}
