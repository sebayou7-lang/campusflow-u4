# Arquitectura técnica

```text
USUARIO - NAVEGADOR (HTTPS)
             |
             v
   FRONTEND (Vercel)
   Vue 3 + Vite (dist)
             |
             | HTTPS + X-Access-Key
             v
     API REST (Render)
   Node.js + Express
   Validaciones / CORS / Helmet
             |
             | DATABASE_URL (TLS)
             v
     POSTGRESQL (Neon)
   Tabla tareas + índices
```

## Comunicación

El frontend realiza solicitudes `fetch` a la URL indicada en `VITE_API_URL`. La API comprueba que el origen esté autorizado y que la clave ingresada coincida con `APP_ACCESS_KEY`. La API consulta PostgreSQL mediante el paquete `pg`, usando parámetros para los valores de las consultas.

## Endpoints

| Método | Ruta | Descripción | Clave |
|---|---|---|---|
| GET | `/api/health` | Comprobar API y PostgreSQL | No |
| GET | `/api/auth/verificar` | Validar clave | Sí |
| GET | `/api/tareas` | Consultar tareas y filtros | Sí |
| GET | `/api/tareas/:id` | Consultar una tarea | Sí |
| POST | `/api/tareas` | Crear una tarea | Sí |
| PUT | `/api/tareas/:id` | Editar una tarea | Sí |
| PATCH | `/api/tareas/:id/estado` | Cambiar el estado | Sí |
| DELETE | `/api/tareas/:id` | Eliminar | Sí |
| GET | `/api/estadisticas` | Estadísticas generales | Sí |

Los filtros son `buscar`, `estado` y `prioridad`. El backend limita a 200 registros por consulta para mantener una carga razonable. Para un proyecto de mayor tamaño sería recomendable agregar paginación.

## Seguridad y límites

- El código no incluye contraseñas reales y `.env` está excluido de Git.
- `APP_ACCESS_KEY` se guarda solo en la memoria de la página mientras la sesión está abierta. Es una solución simple para una demostración de un solo usuario; no sustituye un sistema de cuentas y roles por usuario.
- `X-Access-Key` se transmite exclusivamente por HTTPS al publicar.
- Las consultas son parametrizadas y se valida la entrada de datos.
- CORS solo admite los orígenes definidos en Render; no se recomienda usar `*`.
- En PostgreSQL se recomienda un rol con permisos `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `USAGE` de esquema y secuencia, sin permisos administrativos.
- Los logs incluyen fecha, método, ruta, estado y duración, pero nunca la clave de acceso.

## Escalabilidad

Es una primera versión de nivel académico. Una mejora futura sería agregar cuentas individuales, paginación real, pruebas de integración con una base temporal y seguimiento de métricas con un servicio dedicado.
