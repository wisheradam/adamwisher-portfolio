// Loaded on first use so builds and unrelated database drivers need no connection.
import { isIP } from 'node:net';
import { checkServerIdentity } from 'node:tls';

export function databaseMode(env = process.env) {
  const mode = env.ADMIN_DATABASE_DRIVER;
  if (!mode && env.NODE_ENV === 'production') throw new Error('Set ADMIN_DATABASE_DRIVER explicitly in production');
  if (mode && !['pglite', 'aurora-data-api', 'postgres'].includes(mode)) throw new Error('Unknown admin database driver');
  return mode || 'pglite';
}

function connectionConfig(env, direct) {
  try {
    const url = new URL(direct ? env.ADMIN_DATABASE_DIRECT_URL : env.ADMIN_DATABASE_URL);
    const host = url.hostname.replace(/^\[|\]$/g, '');
    const database = decodeURIComponent(url.pathname.slice(1));
    if (!['postgres:', 'postgresql:'].includes(url.protocol) || !host ||
        !database || database.includes('/') || !url.username || !url.password ||
        url.hash || [...url.searchParams].length !== 1 ||
        url.searchParams.get('sslmode') !== 'verify-full') throw new Error();
    const user = decodeURIComponent(url.username);
    const password = decodeURIComponent(url.password);
    const port = Number(url.port || 5432);
    if (!database.trim() || !user.trim() || !password.trim() || port < 1 ||
        [database, user, password].some(value => value.includes('\0'))) throw new Error();
    return {
      host, port, database, user, password,
      ssl: {
        rejectUnauthorized: true, ca: env.ADMIN_DATABASE_CA_PEM || undefined,
        ...(isIP(host) ? {} : { servername: host }),
        checkServerIdentity: (_, cert) => checkServerIdentity(host, cert),
      },
      max: direct ? 1 : 4, connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 10000, statement_timeout: 30000, allowExitOnIdle: true,
    };
  } catch {
    throw new Error('Set a PostgreSQL URL with credentials, database and sslmode=verify-full');
  }
}

async function openPool(config) {
  const { Pool } = await import('pg');
  const pool = new Pool(config);
  pool.on('error', () => console.error('Idle PostgreSQL connection failed'));
  return pool;
}

export function createPostgresStore({ env = process.env, direct = false, makePool = openPool } = {}) {
  let pool;
  const getPool = () => pool ??= makePool(connectionConfig(env, direct));
  return {
    async query(sql, values = []) {
      return (await (await getPool()).query(sql, values)).rows;
    },
    async transaction(fn) {
      const client = await (await getPool()).connect();
      let discard = true;
      try {
        await client.query('BEGIN');
        let result;
        try {
          result = await fn(async (sql, values = []) => (await client.query(sql, values)).rows);
        } catch (error) {
          try { await client.query('ROLLBACK'); discard = false; } catch { /* discard broken connection */ }
          throw error;
        }
        const committed = await client.query('COMMIT');
        // PostgreSQL can answer COMMIT with ROLLBACK when a caller catches a failed statement.
        if (committed.command !== 'COMMIT') throw new Error('PostgreSQL transaction did not commit');
        discard = false;
        return result;
      } finally {
        client.release(discard);
      }
    },
  };
}
