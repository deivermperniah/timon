// Cada usuario guarda sus datos en users/{uid}/{statuses|projects|sections|tasks};
// las reglas (firestore.rules) impiden leer o escribir datos de otro usuario.
// Los ordenamientos se hacen en el cliente para no necesitar índices compuestos.
import { collection, doc, getDoc, writeBatch } from 'firebase/firestore';
import { auth, db } from './firebase';

export const now = () => new Date().toISOString();

function uid() {
  const u = auth.currentUser;
  if (!u) throw new Error('No has iniciado sesión');
  return u.uid;
}
export const col = (name) => collection(db, 'users', uid(), name);
export const ref = (name, id) => doc(db, 'users', uid(), name, id);
export const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export async function getRow(name, id) {
  const snap = await getDoc(ref(name, id));
  if (!snap.exists()) throw new Error('No se encontró el registro');
  return { id: snap.id, ...snap.data() };
}

// Borra/actualiza en lotes de 450 (Firestore permite 500 operaciones por lote)
export async function commitInChunks(ops) {
  for (let i = 0; i < ops.length; i += 450) {
    const batch = writeBatch(db);
    ops.slice(i, i + 450).forEach((op) => op(batch));
    await batch.commit();
  }
}
