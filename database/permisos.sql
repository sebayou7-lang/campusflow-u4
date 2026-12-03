-- Ejecutar con el propietario de la base de datos después de crear un rol
-- independiente llamado campusflow_app en el panel de Neon.
-- El rol no debe ser propietario de las tablas.

GRANT CONNECT ON DATABASE neondb TO campusflow_app;
GRANT USAGE ON SCHEMA public TO campusflow_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tareas TO campusflow_app;
GRANT USAGE, SELECT ON SEQUENCE public.tareas_id_seq TO campusflow_app;

-- Adaptar 'neondb' si el nombre real de la base de datos es diferente.
-- No otorgar CREATE, DROP ni privilegios de administración al rol de la app.
