import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';

const path = process.argv[2];
if (!path || process.env.RESTORE_CONFIRM !== 'SI') {
  console.error('Uso: configurar RESTORE_CONFIRM=SI y ejecutar npm run restore -- ruta-del-respaldo.json');
  process.exit(1);
}
if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL.');
const backup = JSON.parse(await readFile(resolve(path), 'utf8'));
if (backup.version !== 1 || !Array.isArray(backup.tareas)) throw new Error('Archivo de respaldo inválido.');
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('DELETE FROM tareas');
  for (const row of backup.tareas) {
    await client.query(
      `INSERT INTO tareas (id, titulo, descripcion, materia, prioridad, estado,
       fecha_limite, creado_en, actualizado_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [row.id, row.titulo, row.descripcion, row.materia, row.prioridad,
        row.estado, row.fecha_limite, row.creado_en, row.actualizado_en]
    );
  }
  await client.query(`SELECT setval(pg_get_serial_sequence('tareas', 'id'),
    GREATEST((SELECT COALESCE(MAX(id), 0) FROM tareas), 1),
    (SELECT COUNT(*) > 0 FROM tareas))`);
  await client.query('COMMIT');
  console.log(`Restauración completada: ${backup.tareas.length} tareas.`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
