"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { RevisionHistory } from "./revision-history";
import { can,type AdminRole } from "@/lib/admin/permissions";
import { UsersPanel } from "./users-panel";
import { AttachmentEditor,type AttachmentFile } from "./attachment-editor";
import { AuditPanel } from "./audit-panel";
import { isModule } from "@/lib/admin/module-config";
import { ModulePanel } from "./module-panel";
import { MediaPanel } from "./media-panel";
import { SettingsPanel } from "./settings-panel";
type RecordRow={id:string;slug:string;title:string;status:string;updated_at:string;summary:string;body?:string;type?:string;visibility:string;publication_state?:string;attachment_files?:AttachmentFile[]};
export function Console({section,role}:{section:string;role:AdminRole}) {
  const kind=section==="apps"?"products":"projects";
  const [records,setRecords]=useState<RecordRow[]>([]);const [search,setSearch]=useState("");const [page,setPage]=useState(0);
  const [editing,setEditing]=useState<RecordRow|null>(null);const [title,setTitle]=useState("");const [slug,setSlug]=useState("");const [summary,setSummary]=useState("");const [type,setType]=useState("WEB_APP");const [status,setStatus]=useState("DRAFT");const [error,setError]=useState("");const [busy,setBusy]=useState(false); const [editorOpen,setEditorOpen]=useState(false); const [bodyText,setBodyText]=useState(""); const [visibility,setVisibility]=useState("PRIVATE");
  const [attachments,setAttachments]=useState<AttachmentFile[]>([]);
  async function load(){const response=await fetch(`/api/admin/records/${kind}?q=${encodeURIComponent(search)}&page=${page}`);if(response.ok)setRecords((await response.json()).records);}
  useEffect(()=>{if(["projects","apps"].includes(section))void load();},[kind,search,page,section]); // eslint-disable-line react-hooks/exhaustive-deps
  async function edit(row?:RecordRow){setError("");if(row){const response=await fetch(`/api/admin/records/${kind}/${row.id}`);if(!response.ok){setError("Unable to load record");return;}row=await response.json();}setAttachments(row?.attachment_files??[]);setEditorOpen(true);setEditing(row??null);setTitle(row?.title??"");setSlug(row?.slug??"");setSummary(row?.summary??"");setBodyText(row?.body??"");setVisibility(row?.visibility??"PRIVATE");setType(row?.type??"WEB_APP");setStatus(kind==="products"&&["PUBLISHED","ARCHIVED"].includes(row?.status??"")?"DRAFT":row?.status??("DRAFT"));}
  async function save(event:React.FormEvent){event.preventDefault();setBusy(true);setError("");
    if(status==="PUBLISHED" && !window.confirm("Publish this project publicly now?")){setBusy(false);return;}
    const body={title,slug,summary,body:bodyText,visibility,status,attachment_ids:attachments.map(file=>file.id),...(editing?{updated_at:editing.updated_at}:{}),...(kind==="products"?{type}:{})};
    const url=`/api/admin/records/${kind}${editing?"/"+editing.id:""}`;
    try {const response=await fetch(url,{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const result=await response.json();if(!response.ok)throw new Error(result.error);setEditorOpen(false);await load();}
    catch(e){setError(e instanceof Error?e.message:"Unable to save");}finally{setBusy(false);}
  }
  async function publish(row:RecordRow,nextStatus:string){setError("");setBusy(true);try{const r=await fetch(`/api/admin/records/${kind}/${row.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:nextStatus,updated_at:row.updated_at})});const data=await r.json();if(!r.ok)throw new Error(data.error);await load();}catch(e){setError(e instanceof Error?e.message:"Publication failed");}finally{setBusy(false);}}
  async function remove(row:RecordRow){
    if(!window.confirm(`Delete ${row.title}? This action is recorded in the audit log.`))return;
    setBusy(true);
    setError("");
    try{
      const response=await fetch(`/api/admin/records/${kind}/${row.id}`,{method:"DELETE"});
      if(!response.ok)throw new Error((await response.json()).error??"Unable to delete record");
      if(editing?.id===row.id){setEditorOpen(false);setEditing(null);}
      await load();
    }catch(e){setError(e instanceof Error?e.message:"Unable to delete record");}
    finally{setBusy(false);}
  }
  if(section==="content")return <section className="admin-card"><h1>Content</h1><ul>
    <li><Link href="/admin/projects">Projects</Link></li>
    <li><Link href="/admin/apps">Apps &amp; Tools</Link></li>
    <li><Link href="/admin/experience">Experience</Link></li>
    <li><Link href="/admin/education">Education</Link></li>
    <li><Link href="/admin/certifications">Certifications</Link></li>
    <li><Link href="/admin/releases">Releases</Link></li>
    <li><Link href="/admin/timeline">Timeline</Link></li>
  </ul></section>;
  if(section==="users")return <UsersPanel/>;
  if(section==="audit-log")return <AuditPanel/>;
  if(section==="media")return <MediaPanel role={role}/>;
  if(section==="settings")return <SettingsPanel/>;
  if(isModule(section))return <ModulePanel module={section} role={role}/>;
  if(!["projects","apps"].includes(section)) return <section className="admin-card"><h1>{section.replaceAll("-"," ")}</h1><p>This module is reserved for the next implementation phase. No public content is changed here.</p></section>;
  return <section><div className="admin-heading"><div><h1>{section==="apps"?"Apps & Tools":"Projects"}</h1><p>Drafts stay private until explicitly published.</p></div>{can(role,"content.edit")&&<button onClick={()=>edit()}>New {kind==="projects"?"project":"app"}</button>}</div>
    <label htmlFor="record-search">Search</label><input id="record-search" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}} placeholder="Title or slug" />
    {error&&!editorOpen&&<p role="alert">{error}</p>}
    <div className="admin-card admin-table"><table><thead><tr><th scope="col">Title</th><th scope="col">Status</th><th scope="col">Visibility</th><th scope="col">Updated</th><th scope="col">Actions</th></tr></thead><tbody>{records.map(row=><tr key={row.id}><td>{row.title}<small>/{row.slug}</small></td><td>{row.publication_state??row.status}</td><td>{row.visibility}</td><td>{new Date(row.updated_at).toLocaleDateString()}</td><td>{can(role,"content.edit")&&(kind!=="projects"||row.status!=="PUBLISHED"||can(role,"content.publish"))&&<button disabled={busy} onClick={()=>edit(row)}>Edit</button>} {can(role,"content.delete")&&<button disabled={busy} onClick={()=>void remove(row)}>Delete</button>} {kind==="products"&&can(role,"content.publish")&&<><button disabled={busy} onClick={()=>void publish(row,"PUBLISHED")}>{row.status==="ARCHIVED"?"Republish":"Publish"}</button> <button disabled={busy||row.publication_state==="Unpublished"} onClick={()=>void publish(row,"ARCHIVED")}>Unpublish</button> </>}{can(role,"content.preview")&&<Link href={kind==="projects"?`/admin/preview/${row.id}`:`/admin/preview/apps/${row.id}`}>Preview</Link>}{kind==="products"&&can(role,"content.preview")&&<RevisionHistory module="apps" id={row.id} onRestore={()=>{setEditorOpen(false);void load();}}/>}</td></tr>)}</tbody></table>{!records.length&&<p>No records found.</p>}</div>
    <div className="admin-pages"><button disabled={page===0} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page+1}</span><button disabled={records.length<25} onClick={()=>setPage(page+1)}>Next</button></div>
    {editorOpen&&<form className="admin-card admin-editor" onSubmit={save}><h2>{editing?"Edit":"New"} {kind==="projects"?"project":"app"}</h2><label>Title<input required value={title} onChange={e=>setTitle(e.target.value)} /></label><label>Slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e=>setSlug(e.target.value)} /></label><label>Summary<textarea value={summary} onChange={e=>setSummary(e.target.value)} /></label>{kind==="products"&&<label>Type<select value={type} onChange={e=>setType(e.target.value)}>{["MOBILE_APP","WEB_APP","AI_TOOL","INTERNAL_TOOL","SAAS","PROTOTYPE","EXPERIMENT"].map(x=><option key={x}>{x}</option>)}</select></label>}<label>Full description<textarea value={bodyText} onChange={e=>setBodyText(e.target.value)} /></label><label>Visibility<select value={visibility} onChange={e=>setVisibility(e.target.value)}><option value="PRIVATE">Private</option><option value="PUBLIC">Public</option></select></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{(kind==="projects"?["DRAFT","REVIEW","PUBLISHED","ARCHIVED"]:["DRAFT","CONCEPT","DEVELOPMENT","BETA","PUBLISHED","RELEASED","PAUSED","ARCHIVED"]).filter(x=>(kind!=="products"||!["PUBLISHED","ARCHIVED"].includes(x))&&(can(role,"content.publish")||!(["PUBLISHED","ARCHIVED"].includes(x)))).map(x=><option key={x}>{x}</option>)}</select></label><AttachmentEditor key={editing?.id??"new"} files={attachments} onChange={setAttachments} disabled={busy} onBusy={setBusy} canUpload={can(role,"media.upload")}/><div><button disabled={busy}>{busy?"Saving…":status==="PUBLISHED"?"Publish":"Save draft"}</button><button type="button" disabled={busy} onClick={()=>{setEditorOpen(false);setEditing(null);setTitle("");setSlug("");}}>Cancel</button></div>{error&&<p role="alert">{error}</p>}</form>}
  </section>;
}
