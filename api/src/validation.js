const STATES = ['pendiente', 'en_proceso', 'completada'];
const PRIORITIES = ['baja', 'media', 'alta'];

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

function getString(value, field, max, required = false) {
  if (value === undefined || value === null) {
    if (required) throw new ValidationError(`El campo ${field} es obligatorio.`);
    return '';
  }
  if (typeof value !== 'string') throw new ValidationError(`El campo ${field} debe ser texto.`);
  const text = value.trim();
  if (required && text.length < 3) {
    throw new ValidationError(`El campo ${field} debe tener al menos 3 caracteres.`);
  }
  if (text.length > max) throw new ValidationError(`El campo ${field} permite máximo ${max} caracteres.`);
  return text;
}

function validDate(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError('La fecha debe tener el formato AAAA-MM-DD.');
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new ValidationError('La fecha indicada no es válida.');
  }
  return value;
}

export function validateTask(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ValidationError('Debes enviar los datos de la tarea.');
  }
  const titulo = getString(value.titulo, 'título', 120, true);
  const descripcion = getString(value.descripcion, 'descripción', 500);
  const materia = getString(value.materia ?? 'General', 'materia', 55) || 'General';
  const prioridad = value.prioridad ?? 'media';
  const estado = value.estado ?? 'pendiente';
  if (!PRIORITIES.includes(prioridad)) throw new ValidationError('La prioridad no es válida.');
  if (!STATES.includes(estado)) throw new ValidationError('El estado no es válido.');
  return { titulo, descripcion, materia, prioridad, estado, fecha_limite: validDate(value.fecha_limite) };
}

export function validateState(value) {
  if (!value || !STATES.includes(value.estado)) {
    throw new ValidationError('El estado debe ser pendiente, en_proceso o completada.');
  }
  return value.estado;
}

export function validateFilters(query) {
  const buscar = getString(query.buscar, 'búsqueda', 120);
  const estado = getString(query.estado, 'estado', 20);
  const prioridad = getString(query.prioridad, 'prioridad', 10);
  if (estado && !STATES.includes(estado)) throw new ValidationError('Filtro de estado inválido.');
  if (prioridad && !PRIORITIES.includes(prioridad)) throw new ValidationError('Filtro de prioridad inválido.');
  return { buscar, estado, prioridad };
}

export function validateId(value) {
  if (!/^[1-9]\d{0,14}$/.test(String(value))) {
    throw new ValidationError('Identificador de tarea inválido.');
  }
  return String(value);
}
