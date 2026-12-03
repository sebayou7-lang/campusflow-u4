import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTask, validateFilters, validateId, validateState } from '../src/validation.js';

test('normaliza una tarea válida', () => {
  const result = validateTask({ titulo: '  Estudiar álgebra  ', prioridad: 'alta', fecha_limite: '2026-12-15' });
  assert.equal(result.titulo, 'Estudiar álgebra');
  assert.equal(result.estado, 'pendiente');
  assert.equal(result.fecha_limite, '2026-12-15');
});

test('rechaza un título corto', () => {
  assert.throws(() => validateTask({ titulo: 'ab' }), /al menos 3/);
});

test('rechaza fecha imposible', () => {
  assert.throws(() => validateTask({ titulo: 'Tarea válida', fecha_limite: '2026-02-30' }), /fecha/);
});

test('rechaza una prioridad fuera de catálogo', () => {
  assert.throws(() => validateTask({ titulo: 'Tarea válida', prioridad: 'urgente' }), /prioridad/);
});

test('valida filtros y estados', () => {
  assert.equal(validateFilters({ estado: 'pendiente' }).estado, 'pendiente');
  assert.throws(() => validateFilters({ estado: 'desconocido' }), /estado/);
  assert.equal(validateState({ estado: 'completada' }), 'completada');
  assert.throws(() => validateId('0'), /Identificador/);
});
