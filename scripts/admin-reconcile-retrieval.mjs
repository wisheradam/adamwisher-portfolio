import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import {PGlite} from "@electric-sql/pglite";

if (process.env.ADMIN_DATABASE_DRIVER!=="pglite" || !process.env.ADMIN_DB_PATH) {
  throw new Error("Select an explicitly isolated PGlite store");
}

const sources=["profile","experience","education","certifications","skills","achievements","projects"];
const eligible=[];
for(const source of sources){
  const file=`data/knowledge/${source}.ts`;
  const {outputText}=ts.transpileModule(readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}});
  const sandbox={exports:{}};
  vm.runInNewContext(outputText,sandbox,{filename:file,timeout:1000});
  for(const record of sandbox.exports[source]){
    if(record.public!==true||!record.evidence?.some(e=>e.verified===true))continue;
    // Only records already designated public by retrieval. Reject explicit
    // contact details, credentials and protected paths anywhere in the record.
    if(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:password|api.key|secret.key)\s*[:=]|\/(?:admin|api|projects|private|mail)\//i.test(JSON.stringify(record)))continue;
    eligible.push(record);
  }
}
if(new Set(eligible.map(r=>r.id)).size!==eligible.length)throw new Error("Duplicate public source ID");

const db=await PGlite.create(process.env.ADMIN_DB_PATH);
try{
 const result=await db.transaction(async tx=>{
  const actor=(await tx.query("SELECT id FROM admin_users WHERE role='SUPER_ADMIN' AND active=TRUE ORDER BY id LIMIT 1")).rows[0];
  if(!actor)throw new Error("Bootstrap an isolated Super Admin first");
  let created=0,preserved=0,sourceChanged=0;
  const now=new Date().toISOString();
  for(const record of eligible){
   const payload=JSON.stringify(record);
   const inserted=await tx.query(
    "INSERT INTO knowledge_entries(id,title,summary,category,evidence_label,source_payload,created_at,updated_at,updated_by) VALUES($1,$2,$3,$4,$5,$6,$7,$7,$8) ON CONFLICT(id) DO NOTHING RETURNING id",
    [record.id,record.title,record.summary,record.category,record.evidence.filter(e=>e.verified).map(e=>e.label).join("; "),payload,now,actor.id],
   );
   if(inserted.rows.length){
    await tx.query("INSERT INTO audit_events(id,actor_id,action,entity_type,entity_id,created_at) VALUES($1,$2,'SOURCE_IMPORTED','knowledge_entries',$3,$4)",[`knowledge-import:${record.id}`,actor.id,record.id,now]);
    created++;
   }else{
    const current=(await tx.query("SELECT source_payload FROM knowledge_entries WHERE id=$1",[record.id])).rows[0];
    if(current.source_payload!==payload)sourceChanged++;
    else preserved++;
   }
  }
  return {eligible:eligible.length,created,preserved,sourceChanged};
 });
 console.log(JSON.stringify(result));
 if(result.sourceChanged)process.exitCode=1;
}finally{await db.close();}
