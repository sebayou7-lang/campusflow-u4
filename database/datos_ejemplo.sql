INSERT INTO tareas (titulo, descripcion, materia, prioridad, estado, fecha_limite)
SELECT 'Terminar práctica de programación', 'Revisar el código y ejecutar las pruebas.', 'Aplicaciones Web', 'alta', 'pendiente', CURRENT_DATE + 7
WHERE NOT EXISTS (SELECT 1 FROM tareas WHERE titulo='Terminar práctica de programación');

INSERT INTO tareas (titulo, descripcion, materia, prioridad, estado, fecha_limite)
SELECT 'Preparar exposición', 'Organizar las diapositivas y los ejemplos.', 'Ingeniería de Software', 'media', 'en_proceso', CURRENT_DATE + 10
WHERE NOT EXISTS (SELECT 1 FROM tareas WHERE titulo='Preparar exposición');

INSERT INTO tareas (titulo, descripcion, materia, prioridad, estado, fecha_limite)
SELECT 'Revisar material de la unidad', 'Repasar los temas tratados en clase.', 'Estudios', 'baja', 'completada', NULL
WHERE NOT EXISTS (SELECT 1 FROM tareas WHERE titulo='Revisar material de la unidad');
