import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const databaseUrl = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('Configura DIRECT_DATABASE_URL o DATABASE_URL.');
const sql = await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8');
const client = new pg.Client({ connectionString: databaseUrl, connectionTimeoutMillis: 10000 });
try {
  await client.connect();
  await client.query(sql);
  console.log('Estructura de base de datos creada o verificada.');
} finally {
  await client.end();
}
