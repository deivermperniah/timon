// Web: la sesión se guarda en el navegador (IndexedDB) automáticamente.
import { getAuth } from 'firebase/auth';

export const createAuth = (app) => getAuth(app);
