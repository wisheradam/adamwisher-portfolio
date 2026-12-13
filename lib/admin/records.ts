import { publicationState,syncPublication } from "./publication";
import { parseAttachmentIds } from "./attachment-ids";
import { randomUUID } from "node:crypto";
import { store, type Query } from "./db";

export type Kind = "projects" | "products";
export const kinds: Kind[] = ["projects", "products"];
const fields: Record<Kind, string[]> = {
  projects: ["slug","title","summary","body","category","role","status","visibility","featured","sort_order","seo_title","seo_description","attachment_ids"],
  products: ["slug","title","type","summary","body","status","visibility","version","website_url","github_url","featured","attachment_ids"],
};
const statuses: Record<Kind, string[]> = {
  projects: ["DRAFT","REVIEW","PUBLISHED","ARCHIVED"],
  products: ["DRAFT","CONCEPT","DEVELOPMENT","BETA","PUBLISHED","RELEASED","PAUSED","ARCHIVED"],
};
export function isKind(value: string): value is Kind { return kinds.includes(value as Kind); }
export function validate(kind: Kind, raw: unknown): Record<string, string | number | null> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid record");
  const input = raw as Record<string, unknown>;
  const output: Record<string, string | number | null> = {};
  for (const field of fields[kind]) {
    if (!(field in input)) continue;
    const value = input[field];
    if (field === "attachment_ids") {
      if (!Array.isArray(value)) throw new Error("Invalid attachments");
      const ids = parseAttachmentIds(value);
      output[field] = ids.length ? JSON.stringify(ids) : null;
      continue;
    }
    if (field === "featured" || field === "sort_order") {
      if (!Number.isSafeInteger(value) || Number(value) < 0 || Number(value) > 100000) throw new Error(`Invalid ${field}`);
      output[field] = Number(value); continue;
    }
    if (value !== null && (typeof value !== "string" || value.length > (field === "body" ? 50000 : 1000))) throw new Error(`Invalid ${field}`);
    output[field] = value as string | null;
  }
  if (typeof output.slug === "string" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(output.slug)) throw new Error("Invalid slug");
  if (kind === "projects" && typeof output.slug === "string" && ["single-source-of-truth","check2go","innova-knowledge-base","business-systems-transformation","ai-support-assistant","prescription-medication-marketplace"].includes(output.slug)) throw new Error("This route is reserved for an existing case study");
  if (typeof output.title === "string" && !output.title.trim()) throw new Error("Title is required");
  if (typeof output.status === "string" && !statuses[kind].includes(output.status)) throw new Error("Invalid status");
  if (output.visibility !== undefined && !["PUBLIC","PRIVATE"].includes(String(output.visibility))) throw new Error("Invalid visibility");
  if (output.type && !["MOBILE_APP","WEB_APP","AI_TOOL","INTERNAL_TOOL","SAAS","PROTOTYPE","EXPERIMENT"].includes(String(output.type))) throw new Error("Invalid type");
  for (const field of ["website_url","github_url"]) if (output[field]) {
    try { if (new URL(String(output[field])).protocol !== "https:") throw new Error(); }
    catch { throw new Error(`Invalid ${field}`); }
  }
  return output;
}
export async function list(kind: Kind, search: string, offset: number) {
  const columns = "*";
  return publicationState(kind,await store.query(`SELECT ${columns} FROM ${kind} WHERE deleted_at IS NULL AND (title ILIKE $1 OR slug ILIKE $1) ORDER BY updated_at DESC LIMIT 25 OFFSET $2`, [`%${search}%`,offset]));
}
export async function get(kind: Kind, id: string) {
  return (await store.query(`SELECT * FROM ${kind} WHERE id=$1 AND deleted_at IS NULL`,[id]))[0];
}
export class RecordPublishPermissionError extends Error {}
export async function write(kind: Kind, data: Record<string,string|number|null>, actor: string, id?: string, allowPublish = true, revisionId?:string) {
  const now = new Date().toISOString();
  return store.transaction(async query => {
    const before = id ? (await query(`SELECT * FROM ${kind} WHERE id=$1 AND deleted_at IS NULL FOR UPDATE`,[id]))[0] : undefined;
    if(before&&data.updated_at!==undefined&&data.updated_at!==before.updated_at)throw new Error("Record changed. Reload before saving.");
    if (id && !before) throw new Error("Not found");
    if (!allowPublish && (data.status === "PUBLISHED" || data.status === "ARCHIVED" ||
       (kind === "projects" && before?.status === "PUBLISHED"))) throw new RecordPublishPermissionError();
    // Lock attachments in a stable order to serialize against media replacement/deletion.
    if (data.attachment_ids !== undefined || data.status === "PUBLISHED") {
      const ids = parseAttachmentIds(data.attachment_ids === undefined ? before?.attachment_ids : data.attachment_ids);
      for (const mediaId of ids.sort()) {
        const assets = await query("SELECT id FROM media_assets WHERE id=$1 AND deleted_at IS NULL FOR UPDATE", [mediaId]);
        if (!assets.length) throw new Error("Invalid attachment: choose available Media Library files");
      }
    }
    const entityId = id ?? randomUUID();
    const values: Record<string, string|number|boolean|null> = { ...(before ?? {}), ...data, id: entityId, created_at: before?.created_at ?? now, updated_at: now, updated_by: actor };
    if (!values.slug || !values.title || (kind === "products" && !values.type)) throw new Error("Slug, title and type are required");
    const {attachment_ids: _encodedAttachments, ...recordFields} = values;
    validate(kind,recordFields);
    const columns = Object.keys(values).filter(k => ["id","created_at","updated_at","updated_by","published_at",...fields[kind]].includes(k));
    if(data.status==="PUBLISHED" && !before?.published_at) {values.published_at=now;if(!columns.includes("published_at"))columns.push("published_at");}
    const placeholders=columns.map((_,i)=>`$${i+1}`);
    const after=(await query(`INSERT INTO ${kind} (${columns.join(",")}) VALUES (${placeholders.join(",")}) ON CONFLICT(id) DO UPDATE SET ${columns.filter(k=>k!=="id").map(k=>`${k}=excluded.${k}`).join(",")} RETURNING *`,columns.map(k=>values[k])))[0];
    const publicationAction=await syncPublication(query,kind,after,data.status,actor);
    const action=before?.status!==after.status&&after.status==="PUBLISHED"?"PUBLISHED":before?.status==="PUBLISHED"&&after.status!=="PUBLISHED"?"UNPUBLISHED":before?"UPDATED":"CREATED";
    await audit(query,actor,revisionId?"REVISION_RESTORED":publicationAction??action,kind,entityId,before??null,revisionId?{...after,restored_revision_id:revisionId}:after);
    return after;
  });
}
async function audit(query:Query,actor:string,action:string,kind:Kind,id:string,before:unknown,after:unknown) {
  await query("INSERT INTO audit_events (id,actor_id,action,entity_type,entity_id,before_state,after_state,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
    [randomUUID(),actor,action,kind,id,JSON.stringify(before),JSON.stringify(after),new Date().toISOString()]);
}
export async function remove(kind: Kind, id: string, actor: string) {
  return store.transaction(async query=>{
    const before=(await query(`SELECT * FROM ${kind} WHERE id=$1 AND deleted_at IS NULL FOR UPDATE`,[id]))[0];if(!before)return false;
    const now=new Date().toISOString();
    await query(`UPDATE ${kind} SET deleted_at=$1, updated_at=$1, updated_by=$2 WHERE id=$3`,[now,actor,id]);
    await query("DELETE FROM publication_snapshots WHERE entity_type=$1 AND entity_id=$2",[kind,id]);
    await audit(query,actor,"SOFT_DELETED",kind,id,before,null);return true;
  });
}
