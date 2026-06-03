import db from '../../config/db.js';

export const getUserByEmail = async (email) => {
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
};

export const getUserById = async (id) => {
  const result = await db.query(`
    SELECT u.id, u.email, u.created_at, p.name, p.avatar, p.bio
    FROM users u
    LEFT JOIN user_profiles p ON u.id = p.user_id
    WHERE u.id = $1
  `, [id]);
  return result.rows[0];
};

export const createUserAndProfile = async (email, hashedPassword, name) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    
    const userRes = await client.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
      [email, hashedPassword]
    );
    const userId = userRes.rows[0].id;
    
    await client.query(
      'INSERT INTO user_profiles (user_id, name) VALUES ($1, $2)',
      [userId, name || null]
    );
    
    await client.query('COMMIT');
    return userId;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const updateProfile = async (userId, data) => {
  const fields = [];
  const values = [userId];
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
    UPDATE user_profiles 
    SET ${fields.join(', ')}
    WHERE user_id = $1 
    RETURNING *
  `;

  const result = await db.query(query, values);
  return result.rows[0];
};
