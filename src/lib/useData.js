import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { showMessage } from './dialogs';
import { auth } from './firebase';

// Carga datos cada vez que la pantalla gana foco (así se refresca al volver)
export function useData(loader, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      setData(await loader());
    } catch (e) {
      showMessage('Algo salió mal', e.message, { icon: 'cloud-offline-outline' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const refresh = () => {
    setRefreshing(true);
    load();
  };

  return { data, setData, loading, refreshing, refresh, reload: load };
}
