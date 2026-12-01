// Diálogos de la app (reemplazan a Alert.alert, que no funciona en web).
// Los muestra <DialogProvider /> montado en app/_layout.js.
let presentDialog = null;

export function registerDialogPresenter(presenter) {
  presentDialog = presenter;
  return () => {
    if (presentDialog === presenter) presentDialog = null;
  };
}

export function showMessage(title, message, { icon = 'information-circle-outline' } = {}) {
  return presentDialog?.({ title, message, icon }) ?? Promise.resolve(true);
}

export function confirmAction(title, message, confirmText, { icon = 'alert-circle-outline' } = {}) {
  return presentDialog?.({ title, message, icon, confirmText }) ?? Promise.resolve(false);
}
