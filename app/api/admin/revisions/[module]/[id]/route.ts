import { NextResponse } from "next/server";
import { AdminAccessError, requirePermission, safeMutation } from "@/lib/admin/auth";
import { store } from "@/lib/admin/db";
import { isModule, modules } from "@/lib/admin/module-config";
import { hasPublication } from "@/lib/admin/publication";
import { getModule, writeModule } from "@/lib/admin/module-records";
import { get, validate, write, type Kind } from "@/lib/admin/records";
import { parseAttachmentIds } from "@/lib/admin/attachment-ids";

type Context = { params: Promise<{module:string; id:string}> };
const notFound = () => NextResponse.json({error:"Not found"},{status:404});

async function target(context:Context) {
  const {module,id} = await context.params;
  if (module === "apps" || module === "projects") {
    const table:Kind = module === "apps" ? "products" : "projects";
    const record = await get(table,id);
    return record ? {table, id, record, module:null, kind:table} : null;
  }
  if (!isModule(module)) return null;
  const {table} = modules[module];
  if (!hasPublication(table)) return null;
  const record = await getModule(module,id);
  return record ? {table,id,record,module,kind:null} : null;
}

export async function GET(request:Request, context:Context) {
  try {
    await requirePermission("content.preview");
    const entity = await target(context);
    if (!entity) return notFound();
    const offset = Number(new URL(request.url).searchParams.get("offset")??0);
    if (!Number.isSafeInteger(offset) || offset<0) return NextResponse.json({error:"Invalid history offset"},{status:400});
    const revisions = await store.query(
      "SELECT id,published_at FROM publication_history WHERE entity_type=$1 AND entity_id=$2 ORDER BY published_at DESC,id DESC LIMIT 51 OFFSET $3",
      [entity.table,entity.id,offset],
    );
    return NextResponse.json({revisions:revisions.slice(0,50),nextOffset:revisions.length>50?offset+50:null,updated_at:entity.record.updated_at});
  } catch (error) {
    return NextResponse.json({error:"Unable to load revisions"},{status:error instanceof AdminAccessError?error.status:500});
  }
}

export async function POST(request:Request, context:Context) {
  try {
    const actor = await requirePermission("content.edit");
    if (!await safeMutation()) return NextResponse.json({error:"Forbidden"},{status:403});
    const entity = await target(context);
    if (!entity) return notFound();
    const input = await request.json().catch(() => null);
    if (typeof input?.revision !== "string" || input.revision.length>120 || typeof input?.updated_at !== "string") {
      return NextResponse.json({error:"Invalid revision request"},{status:400});
    }
    const revision = (await store.query(
      "SELECT payload FROM publication_history WHERE entity_type=$1 AND entity_id=$2 AND id=$3",
      [entity.table,entity.id,input.revision],
    ))[0];
    if (!revision) return notFound();
    const restored = {...JSON.parse(String(revision.payload)),status:"DRAFT",updated_at:input.updated_at};
    if (entity.module==="case-studies") restored.details??=null;
    if (entity.kind === null) {
      await writeModule(entity.module,restored,actor.id,entity.id,input.revision);
    } else {
      const data = validate(entity.kind,{...restored,attachment_ids:parseAttachmentIds(restored.attachment_ids)});
      await write(entity.kind,{...data,updated_at:input.updated_at},actor.id,entity.id,false,input.revision);
    }
    return NextResponse.json({ok:true});
  } catch (error) {
    if (error instanceof AdminAccessError) return NextResponse.json({error:error.message},{status:error.status});
    return NextResponse.json({error:"Unable to restore. Reload and check that the record and its references are available."},{status:409});
  }
}
