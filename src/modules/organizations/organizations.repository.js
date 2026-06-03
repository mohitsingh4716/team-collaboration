import db from '../../config/db.js';

export const createOrganization = async (name, ownerId) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const orgRes = await client.query(
      'INSERT INTO organizations (name, owner_id) VALUES ($1, $2) RETURNING *',
      [name, ownerId]
    );
    const org = orgRes.rows[0];

    await client.query(
      'INSERT INTO organization_members (organization_id, user_id, role) VALUES ($1, $2, $3)',
      [org.id, ownerId, 'admin']
    );

    await client.query('COMMIT');
    return org;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const getOrganizationsByUser = async (userId) => {
  const query = `
    SELECT o.*, om.role
    FROM organizations o
    JOIN organization_members om ON o.id = om.organization_id
    WHERE om.user_id = $1
    ORDER BY o.created_at DESC
  `;
  const result = await db.query(query, [userId]);
  return result.rows;
};

export const getOrganizationById = async (orgId) => {
  const result = await db.query('SELECT * FROM organizations WHERE id = $1', [orgId]);
  return result.rows[0];
};

export const updateOrganization = async (orgId, data) => {
  const fields = [];
  const values = [orgId];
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
    UPDATE organizations 
    SET ${fields.join(', ')} 
    WHERE id = $1 
    RETURNING *
  `;
  const result = await db.query(query, values);
  return result.rows[0];
};

export const getMembers = async (orgId) => {
  const query = `
    SELECT u.id, u.email, p.name, om.role, om.created_at as joined_at
    FROM organization_members om
    JOIN users u ON om.user_id = u.id
    LEFT JOIN user_profiles p ON u.id = p.user_id
    WHERE om.organization_id = $1
    ORDER BY om.created_at ASC
  `;
  const result = await db.query(query, [orgId]);
  return result.rows;
};

export const getMember = async (orgId, userId) => {
  const result = await db.query(
    'SELECT * FROM organization_members WHERE organization_id = $1 AND user_id = $2',
    [orgId, userId]
  );
  return result.rows[0];
};

export const addMember = async (orgId, userId, role) => {
  const result = await db.query(
    'INSERT INTO organization_members (organization_id, user_id, role) VALUES ($1, $2, $3) ON CONFLICT (organization_id, user_id) DO NOTHING RETURNING *',
    [orgId, userId, role]
  );
  return result.rows[0];
};

export const removeMember = async (orgId, userId) => {
  await db.query(
    'DELETE FROM organization_members WHERE organization_id = $1 AND user_id = $2',
    [orgId, userId]
  );
};
