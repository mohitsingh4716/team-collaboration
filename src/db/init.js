import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../config/db.js';
import logger from '../lib/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDB() {
  try {
    logger.info('Connecting to the database...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    logger.info('Running schema initialization...');
    await db.query(schemaSql);
    
    logger.info('Database initialized successfully.');
  } catch (err) {
    logger.error('Failed to initialize database', err);
  } finally {
    process.exit(0);
  }
}

initDB();
