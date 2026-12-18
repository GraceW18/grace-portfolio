const { Pool } = require('pg');

let pool;
function getPool() {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required');
  const url = new URL(connectionString);
  const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (!local) url.searchParams.set('sslmode', 'verify-full');
  pool = new Pool({
    connectionString: url.href, max: 4,
    connectionTimeoutMillis: 10000, idleTimeoutMillis: 15000
  });
  pool.on('error', err => console.error('Database connection lost', err.code));
  return pool;
}

module.exports = new Proxy({}, {
  get(_target, prop) {
    const p = getPool();
    const value = p[prop];
    return typeof value === 'function' ? value.bind(p) : value;
  },
});
