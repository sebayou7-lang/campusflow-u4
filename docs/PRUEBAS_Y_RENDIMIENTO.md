# Plan de verificación

## Pruebas automatizadas

Desde `api` ejecutar `npm test`. Están cubiertos: health check simulado, acceso no autorizado, acceso autorizado, creación, consulta con filtro, modificación, completar tarea, estadísticas, eliminación, intento de consultar un registro inexistente y validaciones de entradas inválidas.

Las pruebas de rutas utilizan una implementación de repositorio en memoria para comprobar el comportamiento HTTP sin requerir una base real. No deben presentarse como pruebas de integración contra Neon. La integración real debe verificarse en la demostración publicada.

## Prueba manual del despliegue

1. Abrir HTTPS del frontend y comprobar que aparece el acceso.
2. Introducir una clave incorrecta: debe mostrarse un error sin permitir acceso.
3. Introducir la clave correcta.
4. Crear una tarea con fecha, materia y prioridad alta.
5. Recargar y comprobar que la tarea persiste en PostgreSQL.
6. Filtrar por prioridad y buscar una palabra del título.
7. Editar la tarea y actualizar su estado a completada.
8. Verificar que la estadística de completadas aumentó.
9. Eliminar la tarea y confirmar que desapareció.
10. Abrir la URL HTTPS del health check, confirmar conexión y revisar logs.

## Rendimiento

El script `npm run benchmark` realiza consultas secuenciales a `/api/health` y, con clave, a `/api/estadisticas`. Calcula latencia media, percentil 95, errores y consultas por segundo. **No se adjuntan números ficticios**; deben ejecutarse en el equipo y sobre la API real. No es un sustituto de una prueba de carga de alta concurrencia.

Otra prueba se realiza con Lighthouse en la URL final del frontend para obtener datos de carga, rendimiento y accesibilidad. Se debe corregir al menos un hallazgo relevante y ejecutar las pruebas nuevamente, anotando la comparación antes/después.

## Reversión

Una versión anterior del código puede volver a publicarse desde el historial de Git y de despliegues de cada proveedor. Para datos, utilizar la copia JSON del proyecto tras guardar el estado actual. Si se cambia el esquema de base de datos, preparar un rollback de SQL separado y probarlo antes de aplicar la migración en producción.
