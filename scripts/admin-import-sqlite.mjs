// One-time import for the Stage 0 local SQLite preview database.
import { execFileSync } from 'node:child_process';
import { PGlite } from '@electric-sql/pglite';
import path from 'node:path';
const source=process.argv[2];
if(!source) throw new Error('Usage: npm run admin:import-sqlite -- /absolute/path/to/admin.sqlite');
if(process.env.ADMIN_DATABASE_DRIVER && process.env.ADMIN_DATABASE_DRIVER!=='pglite') throw new Error('Import supports local PGlite only');
const script=`import json,sqlite3,sys\nc=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True);c.row_factory=sqlite3.Row\nprint(json.dumps({t:[dict(r) for r in c.execute('SELECT * FROM '+t)] for t in ('projects','products','audit_events')}))`;
const data=JSON.parse(execFileSync('python3',['-c',script,path.resolve(source)],{encoding:'utf8',maxBuffer:50*1024*1024}));
const db=await PGlite.create(process.env.ADMIN_DB_PATH??path.join(process.cwd(),'.data','admin-pg'));
try{
 await db.transaction(async tx=>{
   const present=await tx.query('SELECT version FROM admin_schema_migrations WHERE version=$1',['009_project_publications']);
   if(!present.rows.length) throw new Error('Run npm run admin:migrate first');
   for(const table of ['projects','products','audit_events']){
     for(const row of data[table]){
       const columns=Object.keys(row);const markers=columns.map((_,i)=>`$${i+1}`);
       const inserted=await tx.query(`INSERT INTO ${table} (${columns.join(',')}) VALUES (${markers.join(',')}) ON CONFLICT DO NOTHING RETURNING id`,Object.values(row));
       if(table!=='projects'||!inserted.rows.length||row.status!=='PUBLISHED')continue;
       await tx.query(`WITH snapshot AS (
         INSERT INTO publication_snapshots(entity_type,entity_id,payload,published_at,published_by)
         SELECT 'projects',id,row_to_json(p)::text,COALESCE(published_at,updated_at),updated_by FROM projects p
         WHERE id=$1 AND deleted_at IS NULL RETURNING *
       )
       INSERT INTO publication_history(id,entity_type,entity_id,payload,published_at,published_by)
       SELECT 'baseline:projects:' || entity_id,entity_type,entity_id,payload,published_at,published_by FROM snapshot`,[row.id]);
     }
   }
 });
 console.log('SQLite import complete:',Object.fromEntries(Object.entries(data).map(([table,rows])=>[table,rows.length])));
}finally{await db.close();}
