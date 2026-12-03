import 'dotenv/config';

export function getConfig() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const accessKey = process.env.APP_ACCESS_KEY?.trim();

  if (!databaseUrl) throw new Error('Falta DATABASE_URL en las variables de entorno.');
  if (!accessKey || accessKey.length < 12) {
    throw new Error('APP_ACCESS_KEY debe tener al menos 12 caracteres.');
  }

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 4000),
    databaseUrl,
    accessKey,
    corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
      .split(',').map((value) => value.trim().replace(/\/$/, '')).filter(Boolean)
  };
}
