const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.'
  );
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  // Fires on idle client errors (e.g. Postgres restarted under us).
  // We crash on purpose -- better to fail loudly than serve requests
  // against a broken pool.
  console.error('Unexpected error on idle Postgres client', err);
  process.exit(1);
});

module.exports = pool;
