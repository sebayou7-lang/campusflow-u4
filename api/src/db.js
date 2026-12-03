import pg from 'pg';

export function createDatabase(connectionString) {
  return new pg.Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000
  });
}
