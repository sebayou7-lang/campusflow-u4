# CampusFlow - Aplicaciones Web, Unidad 4

**Estudiante:** Sebastián Arteaga  
**Asignatura:** Aplicaciones Web  
**Tema:** Despliegue y publicación de aplicaciones

## Descripción

Desarrollé CampusFlow para llevar un control sencillo de mis actividades académicas. La aplicación permite agregar tareas, editarlas, cambiar su estado, eliminarlas y filtrarlas. También muestra un resumen del avance. Los datos se guardan en PostgreSQL, de modo que no desaparecen al actualizar el navegador.

En esta unidad el objetivo no es solamente hacer la aplicación: también se debe publicar el frontend, la API y la base de datos, comprobar su funcionamiento y dejar documentado cómo repetir el despliegue.

## Tecnologías utilizadas

- Vue 3, Vite, HTML, CSS y JavaScript para la interfaz.
- Node.js y Express para la API REST.
- PostgreSQL para almacenar las tareas.
- Neon para la base de datos en la nube, Render para la API y Vercel para el frontend. Son plataformas propuestas; si el docente asignó otras se deben usar las indicadas.
- Git y GitHub para llevar el repositorio.

## Funcionalidades

- Inicio de sesión con clave de acceso enviada únicamente a la API.
- Crear, consultar, editar y eliminar tareas.
- Cambiar una tarea a completada o pendiente.
- Registrar materia, descripción, prioridad, estado y fecha límite.
- Filtrar por estado, prioridad y texto.
- Ver estadísticas y tareas vencidas.
- Health check, mensajes de error, registros del servidor y respaldo de datos.

## Estructura

```text
CampusFlow_U4_Sebastian_Arteaga/
├── api/
│   ├── src/                    API y conexión PostgreSQL
│   ├── scripts/                migración, respaldo, restauración y rendimiento
│   ├── tests/                  pruebas automatizadas
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/components/         componentes Vue
│   ├── src/lib/                comunicación con API
│   ├── public/                 favicon
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── database/                   tablas, datos de ejemplo y permisos
├── docs/                       arquitectura y evidencias
├── .github/workflows/ci.yml    pruebas y construcción en GitHub
├── docker-compose.yml          PostgreSQL local opcional
└── GUIA_PUBLICACION.md
```

## Requisitos

Node.js 22.12 o superior, npm, Visual Studio Code y una base de datos PostgreSQL. La base de datos puede estar en Neon; no es obligatorio instalar Docker si se utiliza la nube.

## Ejecución local en VS Code

1. Descomprimir el ZIP, abrir la carpeta principal en VS Code y abrir **Terminal > Nuevo terminal**.
2. Crear una base de datos. Con Docker Desktop se puede ejecutar `docker compose up -d` en la carpeta principal. La alternativa más sencilla sin Docker es crear una base de datos PostgreSQL en Neon.
3. Entrar en la carpeta `api`, copiar `.env.example` a `.env` y configurar `DATABASE_URL`, `DIRECT_DATABASE_URL`, `APP_ACCESS_KEY` y `CORS_ORIGIN`. Los valores del ejemplo están pensados para el PostgreSQL local de Docker.
4. Instalar dependencias, crear las tablas e iniciar la API:

```powershell
cd api
Copy-Item .env.example .env
npm install
npm run migrate
npm run dev
```

5. Abrir **otra terminal** de VS Code para el frontend:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

6. Abrir `http://localhost:5173` en el navegador. Ingresar la clave elegida en `api/.env` (`APP_ACCESS_KEY`).

**Importante:** si no se utiliza Docker, sustituir las direcciones locales de PostgreSQL en `api/.env` por la cadena de conexión privada de Neon. No añadir nunca archivos `.env` al repositorio.

## Pruebas y producción

Desde `api`:

```powershell
npm test
npm run check
npm run backup
npm run benchmark
```

Desde `frontend`:

```powershell
npm run build
npm run preview
```

La API proporciona `GET /api/health`. Comprueba la comunicación con PostgreSQL y es pública para que Render pueda monitorizar el servicio. Las tareas y las estadísticas exigen la clave privada, incluida en el encabezado `X-Access-Key`.

Los tests incluidos prueban rutas y validaciones con un repositorio simulado, no sustituyen la prueba real con la base de datos publicada. La guía de publicación contiene esa verificación manual.

## Despliegue

Las instrucciones completas están en [GUIA_PUBLICACION.md](GUIA_PUBLICACION.md). Es necesario conectar el repositorio a Render y Vercel y crear personalmente la base de datos en Neon. El código no puede publicar URLs por sí solo sin esos servicios.

## Aspectos de seguridad

Las consultas utilizan parámetros SQL, las operaciones de tareas necesitan una clave, el navegador no guarda dicha clave de forma persistente y el servidor utiliza cabeceras de protección y CORS por origen. Las credenciales reales se configuran como variables de entorno. Para producción se recomienda un rol PostgreSQL independiente con permisos mínimos. El despliegue en Vercel y Render debe utilizar HTTPS.

## Evidencias para la tarea

Se deben guardar capturas reales de las URLs, base de datos, variables de entorno **sin revelar sus valores**, pruebas automatizadas, mediciones y despliegue. En [docs/EVIDENCIAS_PENDIENTES.md](docs/EVIDENCIAS_PENDIENTES.md) está el listado. El informe PDF se prepara después de verificar la publicación.
