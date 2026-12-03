# Guía de ejecución y publicación - CampusFlow

Estas instrucciones están redactadas para trabajar desde Visual Studio Code en Windows. Se debe hacer primero la prueba local y después publicar el proyecto.

## Parte A. Ponerlo a funcionar en la computadora

### 1. Abrir el proyecto

Descomprimir el archivo ZIP y abrir la **carpeta completa** `CampusFlow_U4_Sebastian_Arteaga` en VS Code. Instalar Node.js 22.12 o superior, si todavía no está instalado.

### 2. Crear la base de datos

**Opción 1, con Docker Desktop (local):** en la terminal de la carpeta principal ejecutar:

```powershell
docker compose up -d
```

La configuración de ejemplo de `api/.env.example` sirve para esta opción. Los datos permanecen en el volumen de Docker.

**Opción 2, con Neon (sin Docker):**

- Crear una cuenta en https://neon.tech y un proyecto PostgreSQL.
- Entrar en **Connect** y copiar la conexión **directa**, sin `-pooler`, para hacer la migración inicial.
- No compartir la contraseña ni subirla a GitHub.
- En `api/.env` sustituir `DATABASE_URL` y `DIRECT_DATABASE_URL` por la conexión de Neon. Para desarrollo pueden ser iguales; para producción se recomienda separarlas por permisos.

### 3. Ejecutar el backend

En la terminal de VS Code, desde la carpeta principal:

```powershell
cd api
Copy-Item .env.example .env
npm install
```

Abrir `api/.env` y revisar las variables antes de continuar. Después:

```powershell
npm run migrate
npm run dev
```

Abrir http://localhost:4000/api/health. Debe responder un JSON indicando `estado: ok` y `base_datos: conectada`. Si responde 503, revisar la conexión PostgreSQL.

### 4. Ejecutar el frontend

En **otra terminal**, desde la carpeta principal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Abrir http://localhost:5173 y escribir la clave que figura en `APP_ACCESS_KEY` del archivo local `api/.env`. Crear varias tareas y comprobar que siguen después de actualizar la página.

### 5. Cargar datos iniciales (opcional)

Se puede pegar el contenido de `database/datos_ejemplo.sql` en el editor SQL de PostgreSQL / Neon. También se pueden crear tareas directamente desde el frontend; no es obligatorio cargar datos de ejemplo.

## Parte B. Subir el repositorio a GitHub

1. Iniciar sesión en https://github.com y crear un repositorio, por ejemplo `campusflow-u4`.
2. En VS Code abrir **Source Control**, inicializar Git y crear un primer commit.
3. Conectar y publicar el repositorio desde VS Code, o ejecutar (sustituir la URL real del repositorio):

```powershell
git init
git add .
git commit -m "Proyecto CampusFlow U4"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/campusflow-u4.git
git push -u origin main
```

4. Confirmar que `api/.env`, `frontend/.env`, `node_modules/` y `backups/` **no aparecen en GitHub**. Esos archivos quedan ignorados por `.gitignore`.
5. Cuando `npm install` haya generado los `package-lock.json`, incluirlos también en Git para fijar las versiones exactas de las dependencias transitivas.

## Parte C. Crear PostgreSQL en Neon para producción

1. Crear el proyecto PostgreSQL en https://console.neon.tech.
2. Copiar la cadena **directa** del propietario de la base de datos a `DIRECT_DATABASE_URL` de tu `api/.env` **solo local**.
3. Ejecutar desde la carpeta `api`:

```powershell
npm run migrate
```

4. En Neon crear un rol de base de datos llamado `campusflow_app` para el uso normal de la API. Generar una contraseña nueva y fuerte.
5. Abrir `database/permisos.sql`. Si la base no se llama `neondb`, cambiar ese nombre por el nombre real. Ejecutar las instrucciones de permisos desde el editor SQL con un usuario propietario.
6. Copiar una cadena de conexión de **ese rol limitado** para configurar `DATABASE_URL` en Render. Es preferible elegir la cadena agrupada, con `-pooler`, si la muestra Neon. Conservar TLS: `sslmode=require` o una opción más estricta.
7. El propietario se usa solo para migraciones, no como cuenta de ejecución de la aplicación.

Si el plan o la interfaz de Neon no permite crear roles con permisos separados desde el panel, consulta su documentación de roles y SQL. No publiques la cadena del propietario en el repositorio.

## Parte D. Publicar la API en Render

1. Iniciar sesión en https://dashboard.render.com y crear **New > Web Service** desde el repositorio GitHub.
2. Configurar:

| Campo | Valor |
|---|---|
| Name | campusflow-api (o un nombre disponible) |
| Language | Node |
| Root Directory | `api` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

3. En **Environment** agregar las variables reales:

| Nombre | Contenido |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Cadena privada del rol limitado de Neon |
| `APP_ACCESS_KEY` | Clave larga generada para producción |
| `CORS_ORIGIN` | URL pública exacta del frontend en Vercel |

No es necesario configurar `PORT`: Render lo establece. El programa usa `process.env.PORT` y escucha en `0.0.0.0`.

Para generar una clave segura sin escribirla manualmente, ejecuta esto en tu computadora y guarda el resultado solo en Render y en un lugar seguro:

```powershell
node -e "console.log(require('node:crypto').randomBytes(24).toString('hex'))"
```

Si aún no conoces la URL de Vercel, usa temporalmente `http://localhost:5173` en `CORS_ORIGIN`, termina de publicar el frontend y luego **actualiza esta variable con su URL real**. No utilices `*` en producción.

4. Publicar el servicio y guardar la URL real que te asigne Render. Abrir `https://TU_API_REAL.onrender.com/api/health` y verificar que responda `estado: ok`. Si tarda en responder tras inactividad en un plan gratuito, puede ser por el inicio en frío del servicio.
5. Revisar **Logs** en Render y tomar una captura ocultando las variables secretas.

## Parte E. Publicar el frontend en Vercel

1. Ingresar en https://vercel.com y seleccionar **Add New > Project** con el repositorio de GitHub.
2. Ajustar:

| Campo | Valor |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite (si se detecta) |
| Build Command | `npm run build` |
| Output Directory | `dist` |

3. En Environment Variables agregar:

```text
VITE_API_URL=https://TU_API_REAL.onrender.com
```

Este valor es una URL pública y **no** es un secreto. No introducir `APP_ACCESS_KEY` ni `DATABASE_URL` en Vercel.
4. Publicar el frontend y copiar la URL exacta asignada por Vercel.
5. Volver a Render, editar `CORS_ORIGIN` con la URL de Vercel, por ejemplo `https://TU_SITIO_REAL.vercel.app`, **sin la barra final**, y guardar los cambios para que el servicio se actualice.
6. Abrir la URL de Vercel, ingresar la clave de producción y crear, editar, buscar, completar y eliminar tareas. Actualizar la página para confirmar que las tareas siguen almacenadas.

El navegador usa HTTPS al entrar en Vercel y la API debe utilizar su dirección HTTPS de Render. Nunca colocar secretos en variables `VITE_`, porque Vite las publica dentro del JavaScript del navegador.

## Parte F. Pruebas y métricas

En `api`, ejecutar:

```powershell
npm test
npm run check
npm run benchmark
```

El benchmark registra la **latencia media**, el **percentil 95 (p95)**, la cantidad de **errores** y las **solicitudes por segundo**, tanto para el health check como para las estadísticas con clave.

Para medir la API publicada desde PowerShell, configurar temporalmente en la terminal las variables (no guardar capturas donde se vea la clave):

```powershell
$env:API_URL="https://TU_API_REAL.onrender.com"
$env:APP_ACCESS_KEY="TU_CLAVE_SECRETA"
npm run benchmark
Remove-Item Env:APP_ACCESS_KEY
Remove-Item Env:API_URL
```

No hay resultados incluidos porque se deben medir sobre el despliegue real. Se recomienda ejecutar una consulta de calentamiento antes del benchmark para evitar confundir el inicio en frío con la latencia normal.

Adicionalmente, abrir la página publicada y utilizar Chrome DevTools > Lighthouse > Analyze page load. Registrar las métricas que obtengas (por ejemplo LCP, CLS) y guardar una captura auténtica.

## Parte G. Respaldo y recuperación

Desde `api` se puede crear un respaldo JSON con:

```powershell
npm run backup
```

Se guarda en `api/backups/`, que está excluida de Git. **Guardar una copia fuera del equipo** antes de borrar o modificar datos importantes.

Para restaurar, primero crear otro respaldo del estado actual. Después, bajo tu responsabilidad, ejecutar en PowerShell:

```powershell
$env:RESTORE_CONFIRM="SI"
npm run restore -- "backups/NOMBRE_DEL_ARCHIVO.json"
Remove-Item Env:RESTORE_CONFIRM
```

**Advertencia:** la restauración reemplaza las tareas actuales por las del respaldo. El proceso usa una transacción para evitar que queden cambios parciales si ocurre un error. Los respaldos JSON de esta actividad cubren los datos de la tabla `tareas`, no sustituyen los respaldos completos de PostgreSQL administrados por su proveedor.

## Parte H. Estrategia de reversión (rollback)

**Si falla una versión del código:** localizar el último commit que funcionaba en GitHub. En Render usar el historial de despliegues para volver a publicar esa versión; en Vercel usar su historial de despliegues para restaurar la versión anterior. Revisar después `/api/health` y una consulta de tareas.

**Si se dañan datos:** crear primero un respaldo de la situación actual, recuperar desde el último archivo válido mediante el script de restauración y comprobar las estadísticas. No ejecutar restauraciones en la base real sin validar el archivo y comprender qué datos se reemplazarán.

**Si cambia el esquema:** guardar un respaldo de base de datos antes de migrar. La migración incluida en esta versión solo crea la tabla e índices si no existen; los cambios futuros deben tener su propio script de migración y su plan de reversión. Volver a un commit anterior no revierte automáticamente cambios de base de datos.

## Parte I. Evidencias de entrega

Guardar capturas reales de:

- GitHub con archivos y commits.
- Frontend publicado en Vercel (URL visible).
- API `/api/health` respondiendo correctamente.
- Tabla con tareas en PostgreSQL / Neon (sin credenciales).
- Configuración de Build, Start, CORS, variables (ocultando **valores** secretos).
- Ejecución de `npm test`, `npm run build` y benchmark.
- Logs y health check de Render.
- Captura de Lighthouse y mejora realizada tras revisar resultados.
- Respaldo JSON (solo nombre de archivo, nunca datos personales).

Después, hacer el **informe técnico PDF de máximo 2 páginas**, con arquitectura, pruebas, plan de mejora, URL del repositorio y URL de la demostración. Nombre indicado por la tarea: `Arteaga_Sebastian_AplWeb_U4.pdf`.

## Problemas frecuentes

- **`npm` no se reconoce**: instalar Node.js y abrir una terminal nueva.
- **PowerShell impide ejecutar scripts**: usar CMD o ejecutar `npm.cmd install`, `npm.cmd run dev`. No es necesario desactivar la seguridad del sistema.
- **Health check 503**: revisar DATABASE_URL, los permisos del rol y que las tablas existan.
- **Error de CORS**: confirmar que `CORS_ORIGIN` coincide exactamente con el origen HTTPS de Vercel, sin rutas ni barra final.
- **La web no conecta**: comprobar `VITE_API_URL`, que la API esté activa y que el frontend haya sido reconstruido tras cambiar la variable.
- **Error 401**: la clave ingresada es diferente de la que configuraste en Render.
- **La API demora al primer acceso**: en planes gratuitos de Render puede ocurrir un inicio en frío tras un periodo de inactividad.
