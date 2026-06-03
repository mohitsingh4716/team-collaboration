import db from '../../config/db.js';

export const createTask = async (data) => {
  const { project_id, title, status, priority, assigned_to, due_date } = data;
  const result = await db.query(
    `INSERT INTO tasks (project_id, title, status, priority, assigned_to, due_date)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [project_id, title, status || 'TODO', priority || 'MEDIUM', assigned_to || null, due_date || null]
  );
  return result.rows[0];
};

export const getTasks = async (projectId, filters, pagination) => {
  const { limit, offset } = pagination;
  const values = [projectId];
  let query = 'SELECT * FROM tasks WHERE project_id = $1';
  let countQuery = 'SELECT COUNT(*) FROM tasks WHERE project_id = $1';
  let paramIdx = 2;

  const applyFilters = (q) => {
    let filterQ = q;
    if (filters.status) {
      filterQ += ` AND status = $${paramIdx}`;
      values.push(filters.status);
      paramIdx++;
    }
    if (filters.priority) {
      filterQ += ` AND priority = $${paramIdx}`;
      values.push(filters.priority);
      paramIdx++;
    }
    if (filters.assigned_to) {
      filterQ += ` AND assigned_to = $${paramIdx}`;
      values.push(filters.assigned_to);
      paramIdx++;
    }
    if (filters.search) {
      filterQ += ` AND title ILIKE $${paramIdx}`;
      values.push(`%${filters.search}%`);
      paramIdx++;
    }
    return filterQ;
  };

  query = applyFilters(query);
  countQuery = applyFilters(countQuery);

  query += ` ORDER BY created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
  
  const countValues = [...values]; // copy values used before limit/offset added
  
  values.push(limit, offset);

  const [result, countResult] = await Promise.all([
    db.query(query, values),
    db.query(countQuery, countValues)
  ]);

  return {
    data: result.rows,
    total: parseInt(countResult.rows[0].count, 10),
  };
};

export const getTaskById = async (taskId) => {
  const result = await db.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
  return result.rows[0];
};

export const updateTask = async (taskId, data) => {
  const fields = [];
  const values = [taskId];
  let paramIdx = 2;

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${paramIdx}`);
      values.push(value);
      paramIdx++;
    }
  });

  if (fields.length === 0) return null;
  fields.push(`updated_at = CURRENT_TIMESTAMP`);

  const query = `
    UPDATE tasks 
    SET ${fields.join(', ')} 
    WHERE id = $1 
    RETURNING *
  `;
  const result = await db.query(query, values);
  return result.rows[0];
};

export const deleteTask = async (taskId) => {
  await db.query('DELETE FROM tasks WHERE id = $1', [taskId]);
};

export const getTaskStats = async (projectId) => {
  const result = await db.query(`
    SELECT status, COUNT(*) as count
    FROM tasks
    WHERE project_id = $1
    GROUP BY status
  `, [projectId]);
  
  return result.rows;
};
