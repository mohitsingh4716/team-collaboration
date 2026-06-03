import pg from 'pg';
import logger from '../lib/logger.js';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle database client', err);
  process.exit(-1);
});

export const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  logger.info({
    db_query: { text, duration, rows: res.rowCount }
  });
  return res;
};

export const getClient = () => {
  return pool.connect();
};

export default {
  query,
  getClient,
  pool
};
