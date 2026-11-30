# Tareas — app móvil de tareas y proyectos

React Native + Expo (SDK 58) + Expo Router + Firebase (Auth + Firestore). Sin anuncios.

## Funciones del MVP
- **Hoy**: tareas que vencen hoy o están atrasadas (de proyectos y generales)
- **Generales**: tareas sueltas que no pertenecen a ningún proyecto
- **Proyectos**: con secciones (Frontend, Backend, Base de datos…) y vista **Lista** o **Kanban** por estado
- Tareas con estado, prioridad (alta/media/baja), fecha límite, proyecto y sección
- Estados personalizables por usuario (por defecto: Sin iniciar, En proceso, Finalizado)
- Login con correo y contraseña

## Puesta en marcha
1. Crea un proyecto en [console.firebase.google.com](https://console.firebase.google.com) (plan Spark, gratis).
2. **Authentication** → Comenzar → Método de acceso → activa **Correo electrónico/contraseña**.
3. **Firestore Database** → Crear base de datos → modo producción → elige región.
   En la pestaña **Reglas** pega el contenido de `firestore.rules` y publica.
4. **Configuración del proyecto** → Tus apps → agrega una app **Web** (`</>`) y copia los valores de `firebaseConfig`.
5. Copia `.env.example` a `.env` y pega esos valores.
6. Instala y arranca:
   ```bash
   npm install
   npx expo start -c
   ```
7. Escanea el QR con **Expo Go** en tu teléfono, o pulsa `w` para la versión web.

## Datos en Firestore
Cada usuario tiene sus datos en `users/{uid}/statuses`, `projects`, `sections` y `tasks`.
Los estados por defecto (Sin iniciar, En proceso, Finalizado) se crean la primera vez que entras.
`completed_at` se marca/limpia desde la app al pasar una tarea a un estado finalizado.

## Estructura
```
app/
  _layout.js            Stack raíz + protección de sesión
  login.js              Inicio de sesión / registro
  (tabs)/index.js       Hoy
  (tabs)/generales.js   Tareas generales
  (tabs)/proyectos.js   Lista de proyectos
  proyecto/[id].js      Detalle: secciones, lista / kanban
  proyecto/editar.js    Crear / editar proyecto
  tarea/[id].js         Crear (/tarea/nueva) / editar tarea
components/             TaskItem y componentes de UI
lib/api.js              Punto de entrada de datos
lib/apiFirebase.js      Consultas a Firestore
lib/authClient.js       Login / registro / salir
firestore.rules         Reglas de seguridad de Firestore
```

## Gestos
- Tocar el círculo → marcar/desmarcar como finalizada
- Mantener presionada una tarea en Kanban → pasa al siguiente estado
- Mantener presionado el nombre de una sección → eliminarla

## Siguientes pasos
- Servidor **MCP** en Node.js (`list_projects`, `list_tasks`, `create_task`, `update_task_status`) para gestionar tareas desde opencode / Claude Code
- Pantalla para editar estados personalizados
- Subtareas y etiquetas
- Notificaciones de fecha límite
- Versión web reutilizando el mismo Firebase
