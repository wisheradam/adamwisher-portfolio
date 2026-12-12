import { metadataForPath } from "@/lib/seo/public-pages";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { attachmentFiles } from "@/lib/admin/media";
import { RecordAttachmentLinks } from "@/components/record-attachment-links";
import { store } from "@/lib/admin/db";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function ManagedProject({params}:{params:Promise<{slug:string}>}) {
  if(process.env.PUBLIC_CONTENT_SOURCE!=="database")notFound();
  const {slug}=await params;
  const project=(await store.query("SELECT title,summary,body,category,role,attachment_ids FROM projects WHERE slug=$1 AND status='PUBLISHED' AND visibility='PUBLIC' AND deleted_at IS NULL",[slug]))[0];
  if(!project) notFound();
  return <main className="page-shell route-page"><SiteHeader/><article className="reading-surface" style={{marginBlock:48}}><p>{project.category}</p><h1>{project.title}</h1><p>{project.summary}</p><div style={{whiteSpace:"pre-wrap",marginTop:32}}>{project.body}</div><p>{project.role}</p><RecordAttachmentLinks files={await attachmentFiles(project.attachment_ids)}/></article></main>;
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){return metadataForPath(`/work/${(await params).slug}`);}
