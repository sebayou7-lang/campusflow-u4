import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const tasks = new Map();
let nextId = 1;
const repository = {
  async health() {},
  async list({ buscar, estado, prioridad }) {
    return [...tasks.values()].filter((t) =>
      (!buscar || `${t.titulo} ${t.materia}`.toLowerCase().includes(buscar.toLowerCase())) &&
      (!estado || t.estado === estado) && (!prioridad || t.prioridad === prioridad));
  },
  async get(id) { return tasks.get(id) || null; },
  async create(task) {
    const row = { id: String(nextId++), ...task };
    tasks.set(row.id, row);
    return row;
  },
  async update(id, task) {
    if (!tasks.has(id)) return null;
    const row = { id, ...task };
    tasks.set(id, row);
    return row;
  },
  async updateState(id, estado) {
    const row = tasks.get(id);
    if (!row) return null;
    row.estado = estado;
    return row;
  },
  async remove(id) { return tasks.delete(id); },
  async stats() {
    const data = [...tasks.values()];
    return { total: data.length, pendientes: data.filter((t) => t.estado === 'pendiente').length,
      en_proceso: data.filter((t) => t.estado === 'en_proceso').length,
      completadas: data.filter((t) => t.estado === 'completada').length,
      vencidas: 0 };
  }
};
let server;
let baseUrl;
const headers = { 'X-Access-Key': 'clave-prueba-segura', 'Content-Type': 'application/json' };

before(async () => {
  const app = createApp({ repository, accessKey: 'clave-prueba-segura' });
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => { await new Promise((resolve) => server.close(resolve)); });

async function request(path, options = {}) {
  return fetch(baseUrl + path, options);
}

test('health check disponible sin clave', async () => {
  const result = await request('/api/health');
  assert.equal(result.status, 200);
  assert.equal((await result.json()).base_datos, 'conectada');
});

test('protege la API con la clave de acceso', async () => {
  const blocked = await request('/api/tareas');
  assert.equal(blocked.status, 401);
  const authorized = await request('/api/auth/verificar', { headers });
  assert.equal(authorized.status, 200);
});

test('crea, lista, modifica, completa y elimina una tarea', async () => {
  const create = await request('/api/tareas', { method: 'POST', headers,
    body: JSON.stringify({ titulo: 'Preparar mi examen', materia: 'Aplicaciones Web', prioridad: 'alta' }) });
  assert.equal(create.status, 201);
  const row = (await create.json()).data;
  const id = row.id;
  assert.equal(row.estado, 'pendiente');

  const list = await request('/api/tareas?prioridad=alta', { headers });
  assert.equal((await list.json()).total, 1);

  const update = await request(`/api/tareas/${id}`, { method: 'PUT', headers,
    body: JSON.stringify({ titulo: 'Preparar el examen final', prioridad: 'media' }) });
  assert.equal((await update.json()).data.titulo, 'Preparar el examen final');

  const patch = await request(`/api/tareas/${id}/estado`, { method: 'PATCH', headers,
    body: JSON.stringify({ estado: 'completada' }) });
  assert.equal((await patch.json()).data.estado, 'completada');

  const stats = await request('/api/estadisticas', { headers });
  assert.equal((await stats.json()).data.completadas, 1);

  const deleted = await request(`/api/tareas/${id}`, { method: 'DELETE', headers });
  assert.equal(deleted.status, 204);
  const absent = await request(`/api/tareas/${id}`, { headers });
  assert.equal(absent.status, 404);
});

test('devuelve errores por datos inválidos', async () => {
  const response = await request('/api/tareas', { method: 'POST', headers,
    body: JSON.stringify({ titulo: 'x' }) });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /título/);
});
