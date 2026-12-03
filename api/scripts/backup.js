import 'dotenv/config';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';

if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL.');
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  const { rows } = await pool.query(
    `SELECT id::text AS id, titulo, descripcion, materia, prioridad, estado,
      TO_CHAR(fecha_limite, 'YYYY-MM-DD') AS fecha_limite,
      creado_en, actualizado_en FROM tareas ORDER BY id`
  );
  const outputDir = resolve('backups');
  await mkdir(outputDir, { recursive: true });
  const name = `tareas-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  const file = resolve(outputDir, name);
  await writeFile(file, JSON.stringify({ version: 1, fecha: new Date().toISOString(), tareas: rows }, null, 2));
  console.log(`Respaldo creado: ${file}. Registros: ${rows.length}`);
} finally {
  await pool.end();
}
