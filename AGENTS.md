## Reglas de comportamiento (obligatorias)

- Haz SOLO el cambio mínimo necesario para resolver lo que se pide. Nada de "mientras estaba aquí, también...".
- No generes código, componentes, archivos ni carpetas que no se hayan pedido, salvo que sean indispensables para el cambio.
- No refactorices, reorganices ni "mejores" código que no forme parte de la tarea.
- No modifiques estilos, layout ni estructura visual si no se pidió.
- No agregues comentarios ni documentación dentro del código salvo que se pida.
- Si hay dudas sobre el alcance, pregunta antes de tocar código adicional.
- No repitas código: antes de crear algo, busca si ya existe en `src/components/`, `src/features/` o `src/lib/` y reutilízalo.
- Nada de lógica compleja: prefiere la solución más simple que funcione.

## Stack

- App móvil: React Native + Expo SDK 58 + Expo Router, JavaScript (sin TypeScript).
- Backend: Firebase (Authentication con correo/contraseña + Firestore), sin servidor propio.
- Sesión: `@react-native-async-storage/async-storage` en Android/iOS; persistencia del navegador en web (`src/lib/firebaseAuth.js` y `src/lib/firebaseAuth.native.js`).
- UI: componentes propios, iconos `@expo/vector-icons`, fuente Inter (`@expo-google-fonts/inter`).
- Gestor de paquetes: npm.

## Estructura

- Alias `@/*` → `src/*` (`jsconfig.json`).
- `src/app/`: rutas de Expo Router. `_layout.js` (Stack raíz, fuentes y protección de sesión), `login.js`, `(tabs)/` (Hoy, Generales, Proyectos, Ajustes), `proyecto/[id].js` (detalle con Lista/Kanban), `proyecto/editar.js` y `tarea/[id].js`.
- `src/components/ui/`: primitivos (`index.js` con Button, Field, Chips, Segmented, Fab…; `ActionSheet`, `DatePicker`, `StateMessage`, `TagInput`).
- `src/components/`: piezas de pantalla reutilizables (`DetailHeader`, `DialogProvider`, `FormScreen`, `ListSection`, `ScreenHeader`, `TabScreen`).
- `src/features/auth/`: `auth.js` (`AuthProvider`/`useAuth`) y `authClient.js` (login, registro, salir).
- `src/features/projects/api.js`: proyectos y secciones en Firestore.
- `src/features/tasks/`: `api.js` (estados y tareas en Firestore), `taskActions.js` y `components/TaskItem`.
- `src/lib/`: `api.js` (punto de entrada único de datos; re-exporta `features/projects/api` y `features/tasks/api`), `firestore.js` (helpers de colecciones del usuario), `firebase.js`, `firebaseAuth*.js` (persistencia de sesión), `useData.js`, `dates.js`, `format.js`, `dialogs.js`, `layout.js` y `util.js`.
- `src/constants/`: `theme.js` y `config.js`.
- `firestore.rules`: reglas de seguridad; cada usuario solo accede a `users/{su uid}/...`.
- `.env`: credenciales de Firebase (`EXPO_PUBLIC_FIREBASE_*`); nunca se commitea (ver `.env.example`).

## Convenciones

- Los datos de cada usuario viven en `users/{uid}/{statuses|projects|sections|tasks}`.
- Las pantallas no llaman a Firestore directamente: usan `src/lib/api.js` (que re-exporta `features/projects/api` y `features/tasks/api`) y el hook `useData` (recarga al ganar foco).
- `completed_at` se marca o se limpia desde la app al pasar una tarea a un estado finalizado.
- Los estados por defecto (Sin iniciar, En proceso, Finalizado) se crean la primera vez que el usuario entra.
- Colores, tipografía y medidas salen siempre de `src/constants/theme.js` (`COLORS`); no usar valores sueltos.
- Tema oscuro fijo (`userInterfaceStyle: dark`, fondo `#0B0D12`).
- Textos de la interfaz en español; mantener el estilo de nombres existente (pantallas en español, utilidades en inglés).
- No agregar dependencias ni TypeScript salvo que se pida.

## Fuera de alcance por ahora

No agregar el servidor MCP, estados personalizados, subtareas/etiquetas ni notificaciones salvo que se pida explícitamente.

## Verificación

- Probar el flujo afectado con `npx expo start -c` en Expo Go o en web (tecla `w`); no hay tests ni lint configurados.
- Comprobar que el bundling no muestre errores y que `firestore.rules` siga limitando el acceso al dueño.
- Si se toca la configuración de Firebase, revisar login, registro y cierre de sesión en Android y web.

## Git y commits

- Commits pequeños, uno por cambio, solo cuando el usuario lo pida.
- Nunca hacer push, crear ramas ni reescribir el historial sin que se pida.
- Formato: `<tipo>: <descripción breve en inglés, minúsculas, imperativo>`.
- Tipos permitidos: feat, fix, style, refactor, chore, docs.
- Máximo ~60 caracteres, sin punto final.

## Development

```bash
npm install
npx expo start -c
```

La configuración de Firebase (auth, Firestore y reglas) está en el README.

## Documentation

- Expo Router: https://docs.expo.dev/router/introduction
- Firebase Auth: https://firebase.google.com/docs/auth
- Firestore: https://firebase.google.com/docs/firestore
