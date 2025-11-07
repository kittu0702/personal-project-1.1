const { Pool } = require('pg');
const { config } = require('./env');
const logger = require('../utils/logger');

const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 20, // max number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Log connection events
pool.on('connect', () => {
  logger.info('New client connected to the database');});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
  process.exit(-1);});

// Test the connection
const testConnection = async () => {
  try {
    const client = await pool.connect();
    logger.info('Successfully connected to the database');
    client.release();
  } catch (error) {
    logger.error('Failed to connect to the database:', error);
    process.exit(1);
  }
};

// Initialize the database connection
testConnection();

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  pool, // Export pool for transactions
};
