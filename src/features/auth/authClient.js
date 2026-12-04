// Login / registro / salir con Firebase Auth.
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

const MESSAGES = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'El correo no es válido.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
  'auth/operation-not-allowed': 'Activa "Correo/contraseña" en Firebase > Authentication > Método de acceso.',
  'auth/configuration-not-found': 'Activa Authentication en la consola de Firebase.',
};

const friendly = (e) => new Error(MESSAGES[e.code] ?? e.message);

export const onAuthChange = (fn) => onAuthStateChanged(auth, fn);

export async function signIn(email, password) {
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (e) {
    throw friendly(e);
  }
}

export async function signUp(name, email, password) {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });
  } catch (e) {
    throw friendly(e);
  }
}

export const updateName = (name) => updateProfile(auth.currentUser, { displayName: name });

export const signOut = () => fbSignOut(auth);
