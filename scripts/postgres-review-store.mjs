// Disposable native PostgreSQL test transport. Not used by application runtime.
import {randomUUID} from 'node:crypto';
import {createPostgresStore} from '../lib/admin/postgres-store.mjs';
export async function postgresReviewDatabase() {
 const schema='publication_test_'+randomUUID().replaceAll('-','');
 const base=createPostgresStore({env:{ADMIN_DATABASE_URL:process.env.TEST_POSTGRES_URL,ADMIN_DATABASE_CA_PEM:process.env.ADMIN_DATABASE_CA_PEM}});
 await base.query(`CREATE SCHEMA "${schema}"`);
 const wrap=query=>({query:async(sql,v=[])=>({rows:await query(sql,v)}),exec:sql=>query(sql)});
 const transaction=fn=>base.transaction(async query=>{await query(`SET LOCAL search_path TO "${schema}"`);return fn(wrap(query));});
 return {
  transaction,
  query:(sql,v)=>transaction(tx=>tx.query(sql,v)),
  exec:sql=>transaction(tx=>tx.exec(sql)),
  close:()=>base.query(`DROP SCHEMA "${schema}" CASCADE`),
 };
}
