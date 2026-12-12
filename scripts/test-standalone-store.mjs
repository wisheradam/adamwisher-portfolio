import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPostgresStore } from '../lib/admin/postgres-store.mjs';

const runtimeUrl = 'postgres://fixture:example@db.example.test/runtime?sslmode=verify-full';

test('URLs cannot override TLS, host, or driver options', async () => {
  for (const suffix of ['', '?sslmode=require', '?sslmode=disable', '?sslmode=verify-full&host=other', '?sslmode=verify-full&sslmode=disable']) {
    const store = createPostgresStore({env: {ADMIN_DATABASE_URL: runtimeUrl.split('?')[0] + suffix}});
    await assert.rejects(store.query('SELECT 1'), /sslmode=verify-full/);
  }
});

test('CLI selects only the direct URL and supplies verified TLS settings', async () => {
  const env = { ADMIN_DATABASE_URL: runtimeUrl, ADMIN_DATABASE_CA_PEM: 'example-ca' };
  const store = createPostgresStore({env, direct: true, makePool(config) {
    assert.equal(config.database, 'direct');
    assert.equal(config.max, 1);
    assert.equal(config.ssl.rejectUnauthorized, true);
    assert.equal(config.ssl.ca, 'example-ca');
    assert.equal(config.ssl.servername, 'db.example.test');
    return { query: async () => ({rows: [{ ok: 1 }]}) };
  }});
  await assert.rejects(store.query('SELECT 1'), /PostgreSQL URL/);
  env.ADMIN_DATABASE_DIRECT_URL = runtimeUrl.replace('/runtime', '/direct');
  assert.deepEqual(await store.query('SELECT 1'), [{ok: 1}]);
});

for (const failure of [null, 'BEGIN', 'WRITE', 'ROLLBACK', 'COMMIT']) {
  test('transaction connection lifecycle with ' + (failure ?? 'successful commit'), async () => {
    const statements = [];
    let released;
    const client = {
      async query(sql, values) {
        statements.push(sql);
        if (sql === failure || (failure === 'ROLLBACK' && sql === 'WRITE')) throw Error(sql);
        if (sql === 'WRITE') assert.deepEqual(values, [27]);
        return { rows: [{id: 27}] };
      },
      release(discard) { released = discard; },
    };
    const store = createPostgresStore({env: {ADMIN_DATABASE_URL: runtimeUrl}, makePool: () => ({
      connect: async () => client,
    })});
    const outcome = store.transaction(q => q('WRITE', [27]));
    if (failure) await assert.rejects(outcome);
    else assert.deepEqual(await outcome, [{id: 27}]);
    const end = failure === 'WRITE' || failure === 'ROLLBACK' ? 'ROLLBACK' : 'COMMIT';
    assert.deepEqual(statements, failure === 'BEGIN' ? ['BEGIN'] : ['BEGIN', 'WRITE', end]);
    assert.equal(released, ['BEGIN','ROLLBACK','COMMIT'].includes(failure));
  });
}
