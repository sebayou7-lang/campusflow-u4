const FIELDS = `id::text AS id, titulo, descripcion, materia, prioridad, estado,
  TO_CHAR(fecha_limite, 'YYYY-MM-DD') AS fecha_limite,
  creado_en, actualizado_en`;

export function createRepository(pool) {
  return {
    async health() {
      await pool.query('SELECT 1');
    },

    async list({ buscar, estado, prioridad }) {
      const conditions = [];
      const values = [];
      if (buscar) {
        values.push(`%${buscar}%`);
        conditions.push(`(titulo ILIKE $${values.length} OR materia ILIKE $${values.length})`);
      }
      if (estado) {
        values.push(estado);
        conditions.push(`estado = $${values.length}`);
      }
      if (prioridad) {
        values.push(prioridad);
        conditions.push(`prioridad = $${values.length}`);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const { rows } = await pool.query(
        `SELECT ${FIELDS} FROM tareas ${where}
         ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'en_proceso' THEN 1 ELSE 2 END,
         fecha_limite ASC NULLS LAST, creado_en DESC LIMIT 200`, values);
      return rows;
    },

    async get(id) {
      const { rows } = await pool.query(`SELECT ${FIELDS} FROM tareas WHERE id = $1`, [id]);
      return rows[0] || null;
    },

    async create(task) {
      const { rows } = await pool.query(
        `INSERT INTO tareas (titulo, descripcion, materia, prioridad, estado, fecha_limite)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${FIELDS}`,
        [task.titulo, task.descripcion, task.materia, task.prioridad, task.estado, task.fecha_limite]);
      return rows[0];
    },

    async update(id, task) {
      const { rows } = await pool.query(
        `UPDATE tareas SET titulo=$2, descripcion=$3, materia=$4, prioridad=$5,
         estado=$6, fecha_limite=$7, actualizado_en=NOW() WHERE id=$1 RETURNING ${FIELDS}`,
        [id, task.titulo, task.descripcion, task.materia, task.prioridad, task.estado, task.fecha_limite]);
      return rows[0] || null;
    },

    async updateState(id, estado) {
      const { rows } = await pool.query(
        `UPDATE tareas SET estado=$2, actualizado_en=NOW() WHERE id=$1 RETURNING ${FIELDS}`,
        [id, estado]);
      return rows[0] || null;
    },

    async remove(id) {
      const { rowCount } = await pool.query('DELETE FROM tareas WHERE id=$1', [id]);
      return rowCount > 0;
    },

    async stats() {
      const { rows } = await pool.query(
        `SELECT COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE estado='pendiente')::int AS pendientes,
         COUNT(*) FILTER (WHERE estado='en_proceso')::int AS en_proceso,
         COUNT(*) FILTER (WHERE estado='completada')::int AS completadas,
         COUNT(*) FILTER (WHERE fecha_limite < CURRENT_DATE AND estado <> 'completada')::int AS vencidas
         FROM tareas`);
      return rows[0];
    }
  };
}
