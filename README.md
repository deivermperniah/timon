# Timón — app móvil de tareas y proyectos

React Native + Expo (SDK 58) + Expo Router + Firebase (Auth + Firestore). Sin anuncios.

## Funciones del MVP
- **Inicio**: resumen con contadores (pendientes, vencidas, para hoy, completadas hoy), tareas para hoy, próximos 7 días y proyectos
- **Generales**: tareas sueltas que no pertenecen a ningún proyecto, con acceso a las **Completadas**
- **Proyectos**: con secciones (Frontend, Backend, Base de datos…) y vista **Lista** o **Kanban** por estado
- Tareas con estado, prioridad (alta/media/baja), fecha límite, proyecto y sección
- Estados por usuario: Sin iniciar, En proceso, Finalizado
- **Ajustes**: editar tu nombre, cerrar sesión y versión de la app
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
src/
  app/                    Rutas (Expo Router)
    _layout.js            Stack raíz + protección de sesión
    login.js              Inicio de sesión / registro
    (tabs)/index.js       Inicio (resumen)
    (tabs)/generales.js   Tareas generales
    (tabs)/proyectos.js   Lista de proyectos
    (tabs)/ajustes.js     Cuenta y aplicación
    completadas.js        Tareas generales completadas
    perfil.js             Editar nombre
    proyecto/[id].js      Detalle: secciones, lista / kanban
    proyecto/editar.js    Crear / editar proyecto
    tarea/[id].js         Crear (/tarea/nueva) / editar tarea
  components/ui/          Primitivos (botones, campos, chips, selector de fecha…)
  components/             Cabeceras y contenedores de pantalla
  features/auth/          Sesión: AuthProvider y login / registro / salir
  features/projects/      Consultas de proyectos y secciones, ProjectCard
  features/tasks/         Consultas de estados y tareas, TaskItem, KanbanBoard
  lib/api.js              Punto de entrada de datos
  constants/              Tema y configuración de Firebase
firestore.rules           Reglas de seguridad de Firestore
```

## Gestos
- Tocar el círculo → en tareas generales, marcar/desmarcar como finalizada; en tareas de proyecto, pasar al siguiente estado
- Tocar una tarea → editarla
- Deslizar una tarea hacia la izquierda → eliminarla (pide confirmación; no aplica en Kanban)
- Mantener presionada y arrastrar una tarjeta en Kanban a otra columna (en web basta con arrastrar) → cambia su estado
- Botón `⋯` de una sección → renombrarla o eliminarla

## Siguientes pasos
- Servidor **MCP** en Node.js (`list_projects`, `list_tasks`, `create_task`, `update_task_status`) para gestionar tareas desde opencode / Claude Code
- Pantalla para editar estados personalizados
- Subtareas y etiquetas
- Notificaciones de fecha límite
- Versión web reutilizando el mismo Firebase
