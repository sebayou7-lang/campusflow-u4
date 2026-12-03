import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createHash, timingSafeEqual } from 'node:crypto';
import { ValidationError, validateTask, validateState, validateFilters, validateId } from './validation.js';

function keysMatch(received, expected) {
  if (typeof received !== 'string' || !received) return false;
  const digestA = createHash('sha256').update(received).digest();
  const digestB = createHash('sha256').update(expected).digest();
  return timingSafeEqual(digestA, digestB);
}

export function createApp({ repository, accessKey, corsOrigins = ['http://localhost:5173'] }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin.replace(/\/$/, ''))) return callback(null, true);
      return callback(new Error('Origen CORS no permitido.'));
    },
    allowedHeaders: ['Content-Type', 'X-Access-Key'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    maxAge: 3600
  }));
  app.use(express.json({ limit: '20kb' }));

  app.use((req, res, next) => {
    const start = performance.now();
    res.on('finish', () => {
      console.info(JSON.stringify({
        fecha: new Date().toISOString(),
        metodo: req.method,
        ruta: req.route?.path || req.path,
        codigo: res.statusCode,
        duracion_ms: Number((performance.now() - start).toFixed(1))
      }));
    });
    next();
  });

  app.get('/api/health', async (req, res, next) => {
    try {
      await repository.health();
      res.json({ estado: 'ok', servicio: 'campusflow-api', base_datos: 'conectada' });
    } catch (error) {
      console.error('Health check: no se pudo conectar a la base de datos.');
      res.status(503).json({ estado: 'error', servicio: 'campusflow-api', base_datos: 'no disponible' });
    }
  });

  app.use('/api/auth', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiados intentos. Intenta más tarde.' }
  }));

  function auth(req, res, next) {
    if (!keysMatch(req.get('X-Access-Key'), accessKey)) {
      return res.status(401).json({ error: 'Clave de acceso incorrecta.' });
    }
    next();
  }

  app.get('/api/auth/verificar', auth, (req, res) => res.json({ acceso: true }));
  app.use('/api/tareas', auth);
  app.use('/api/estadisticas', auth);

  app.get('/api/tareas', async (req, res) => {
    const data = await repository.list(validateFilters(req.query));
    res.json({ data, total: data.length });
  });

  app.get('/api/tareas/:id', async (req, res) => {
    const data = await repository.get(validateId(req.params.id));
    if (!data) return res.status(404).json({ error: 'No se encontró la tarea.' });
    res.json({ data });
  });

  app.post('/api/tareas', async (req, res) => {
    const data = await repository.create(validateTask(req.body));
    res.status(201).json({ data, mensaje: 'Tarea creada.' });
  });

  app.put('/api/tareas/:id', async (req, res) => {
    const data = await repository.update(validateId(req.params.id), validateTask(req.body));
    if (!data) return res.status(404).json({ error: 'No se encontró la tarea.' });
    res.json({ data, mensaje: 'Tarea actualizada.' });
  });

  app.patch('/api/tareas/:id/estado', async (req, res) => {
    const data = await repository.updateState(validateId(req.params.id), validateState(req.body));
    if (!data) return res.status(404).json({ error: 'No se encontró la tarea.' });
    res.json({ data, mensaje: 'Estado actualizado.' });
  });

  app.delete('/api/tareas/:id', async (req, res) => {
    const removed = await repository.remove(validateId(req.params.id));
    if (!removed) return res.status(404).json({ error: 'No se encontró la tarea.' });
    res.status(204).send();
  });

  app.get('/api/estadisticas', async (req, res) => {
    res.json({ data: await repository.stats() });
  });

  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
  app.use((error, req, res, next) => {
    if (error instanceof ValidationError) return res.status(error.status).json({ error: error.message });
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Los datos enviados son demasiado grandes.' });
    if (error instanceof SyntaxError && error.status === 400) return res.status(400).json({ error: 'JSON inválido.' });
    if (error.message === 'Origen CORS no permitido.') return res.status(403).json({ error: error.message });
    console.error(JSON.stringify({ error: 'Error interno de la API', tipo: error.name }));
    res.status(500).json({ error: 'Ocurrió un problema en el servidor.' });
  });

  return app;
}
