import db from '../../config/db.js';

export const createProject = async (orgId, name) => {
  const result = await db.query(
    'INSERT INTO projects (organization_id, name) VALUES ($1, $2) RETURNING *',
    [orgId, name]
  );
  return result.rows[0];
};

export const getProjects = async (orgId, filters, pagination) => {
  const { limit, offset } = pagination;
  const values = [orgId];
  let query = 'SELECT * FROM projects WHERE organization_id = $1';

  let paramIdx = 2;
  if (filters.status) {
    query += ` AND status = $${paramIdx}`;
    values.push(filters.status);
    paramIdx++;
  }

  query += ` ORDER BY created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
  values.push(limit, offset);

  const result = await db.query(query, values);

  const countQuery = 'SELECT COUNT(*) FROM projects WHERE organization_id = $1' + (filters.status ? ` AND status = $2` : '');
  const countValues = filters.status ? [orgId, filters.status] : [orgId];
  const countResult = await db.query(countQuery, countValues);

  return {
    data: result.rows,
    total: parseInt(countResult.rows[0].count, 10),
  };
};

export const getProjectById = async (projectId) => {
  const result = await db.query('SELECT * FROM projects WHERE id = $1', [projectId]);
  return result.rows[0];
};

export const updateProject = async (projectId, data) => {
  const fields = [];
  const values = [projectId];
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
    UPDATE projects 
    SET ${fields.join(', ')} 
    WHERE id = $1 
    RETURNING *
  `;
  const result = await db.query(query, values);
  return result.rows[0];
};

export const deleteProject = async (projectId) => {
  await db.query('DELETE FROM projects WHERE id = $1', [projectId]);
};
