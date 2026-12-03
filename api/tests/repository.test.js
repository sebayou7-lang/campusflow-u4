import test from 'node:test';
import assert from 'node:assert/strict';
import { createRepository } from '../src/repository.js';

test('usa parámetros SQL para filtros de búsqueda y no concatena el texto', async () => {
  let executed;
  const fakePool = {
    async query(query, values) {
      executed = { query, values };
      return { rows: [] };
    }
  };
  const repo = createRepository(fakePool);
  const attack = "abc' OR 1=1 --";
  await repo.list({ buscar: attack, estado: 'pendiente', prioridad: 'alta' });
  assert.ok(executed.query.includes('ILIKE $1'));
  assert.ok(executed.query.includes('estado = $2'));
  assert.ok(executed.query.includes('prioridad = $3'));
  assert.ok(!executed.query.includes(attack));
  assert.deepEqual(executed.values, [`%${attack}%`, 'pendiente', 'alta']);
});
