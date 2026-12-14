"use client";
import { caseStudyText } from "@/lib/admin/case-study-copy";
import Link from "next/link";
import { useCallback,useEffect,useState } from "react";
import { RevisionHistory } from "./revision-history";
import { can,type AdminRole } from "@/lib/admin/permissions";
import { fieldsFor,modules,type ModuleName } from "@/lib/admin/module-config";
type Value=string|number|boolean|null;
type RecordRow=Record<string,Value> & {id:string;updated_at:string;status?:string};
const managed=(module:ModuleName)=>!["redirects","feature-flags","seo"].includes(module);
export function ModulePanel({module,role}:{module:ModuleName;role:AdminRole}){
 const config=modules[module],fields=fieldsFor(module),privileged=["redirects","feature-flags"].includes(module);
 const canEdit=can(role,privileged?(module==="redirects"?"redirects.manage":"flags.manage"):"content.edit");
 const [rows,setRows]=useState<RecordRow[]>([]),[search,setSearch]=useState(""),[page,setPage]=useState(0),[editing,setEditing]=useState<RecordRow|null>(null),[form,setForm]=useState<Record<string,Value>>({}),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{try{const res=await fetch(`/api/admin/modules/${module}?q=${encodeURIComponent(search)}&page=${page}`);const data=await res.json();if(!res.ok)throw new Error(data.error);setRows(data.records);}catch(e){setError(e instanceof Error?e.message:"Unable to load records");}},[module,search,page]);
 useEffect(()=>{void load();},[load]);
 function begin(row?:RecordRow){setError("");setNotice("");setEditing(row??null);setForm(row?{...row,status:["PUBLISHED","ARCHIVED"].includes(row.status??"")?"DRAFT":row.status??null}:module==="seo"?{indexable:true,followable:true}:module==="knowledge"?{approved_for_public:false}:{});setOpen(true);}
 function change(name:string,value:Value){setForm(prev=>({...prev,[name]:value}));}
 async function submit(e:React.FormEvent){e.preventDefault();setError("");setNotice("");if(form.status==="PUBLISHED"&&editing?.status!=="PUBLISHED"&&!window.confirm("Publish this record publicly?"))return;
 setBusy(true);try{const res=await fetch(`/api/admin/modules/${module}${editing?`/${editing.id}`:""}`,{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const data=await res.json();if(!res.ok)throw new Error(data.error);setOpen(false);setNotice("Saved successfully.");await load();}catch(e){setError(e instanceof Error?e.message:"Unable to save record");}finally{setBusy(false);}}
 async function publish(row:RecordRow,status:string){setError("");setNotice("");setBusy(true);try{const res=await fetch(`/api/admin/modules/${module}/${row.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status,updated_at:row.updated_at})});const result=await res.json();if(!res.ok)throw new Error(result.error);setNotice(status==="ARCHIVED"?"Unpublished successfully.":"Published successfully.");await load();}catch(e){setError(e instanceof Error?e.message:"Publication failed");}finally{setBusy(false);}}
 async function remove(row:RecordRow){if(!window.confirm(`Delete ${String(row[config.primary]||"this record")}? This action is recorded in the audit log.`))return;setError("");const res=await fetch(`/api/admin/modules/${module}/${row.id}`,{method:"DELETE"});if(!res.ok){const data=await res.json();setError(data.error??"Unable to delete");return;}setNotice("Record deleted.");await load();}
 return <section><div className="admin-heading"><div><h1>{config.title}</h1><p>{managed(module)?"Draft and private records are excluded from public content. Existing static pages are preserved during migration.":module==="seo"?"SEO changes apply to eligible public pages. Unpublished content remains excluded.":"Changes are audited and validated on the server. Public runtime integration is pending."}</p></div>{canEdit&&module!=="case-studies"&&<button onClick={()=>begin()}>New record</button>}</div>
 <label htmlFor="module-search">Search {config.title}</label><input id="module-search" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}} />
 {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <div className="admin-card admin-table"><table><thead><tr><th scope="col">{fields.find(f=>f.name===config.primary)?.label}</th><th scope="col">Status</th><th scope="col">Updated</th><th scope="col">Actions</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{String(row[config.primary]??"")}</td><td>{row.publication_state??row.status??(row.enabled?"Enabled":"Disabled")}</td><td>{new Date(row.updated_at).toLocaleDateString()}</td><td>{canEdit?<><button onClick={()=>begin(row)}>Edit</button> {managed(module)&&can(role,"content.publish")&&<><button disabled={busy} onClick={()=>void publish(row,"PUBLISHED")}>{row.status==="ARCHIVED"?"Republish":"Publish"}</button> <button disabled={busy||row.publication_state==="Unpublished"} onClick={()=>void publish(row,"ARCHIVED")}>Unpublish</button> </>} {module!=="case-studies"&&can(role,"content.delete")&&<button onClick={()=>void remove(row)}>Delete</button>} {managed(module)&&can(role,"content.preview")&&<><Link href={`/admin/preview/modules/${module}/${row.id}`}>Preview</Link><RevisionHistory module={module} id={row.id} onRestore={()=>{setOpen(false);void load();}}/></>}</>:"View only"}</td></tr>)}</tbody></table>{rows.length===0&&<p>No records found.</p>}</div>
 <div className="admin-pages"><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page+1}</span><button disabled={rows.length<25} onClick={()=>setPage(p=>p+1)}>Next</button></div>
 {open&&<form className="admin-card admin-editor" onSubmit={submit}><h2>{editing?"Edit":"New"} {config.title}</h2>{fields.filter(field=>field.name!=="details").map(field=><label key={field.name}>{field.label}{field.type==="boolean"?<input type="checkbox" checked={Boolean(form[field.name])} onChange={e=>change(field.name,e.target.checked)} />:field.type==="textarea"?<textarea value={String(form[field.name]??"")} onChange={e=>change(field.name,e.target.value)} />:field.type==="select"?<select value={String(form[field.name]??"")} onChange={e=>change(field.name,e.target.value)}><option value="">Select</option>{field.options?.filter(option=>field.name!=="status"||(!["PUBLISHED","ARCHIVED"].includes(option))).map(option=><option key={option} value={option}>{option.replaceAll("_"," ")}</option>)}</select>:<input required={field.required} type={field.type==="date"?"text":field.type==="url"?"url":field.type==="integer"?"number":"text"} min={field.type==="integer"?0:undefined} value={String(form[field.name]??"")} onChange={e=>change(field.name,field.type==="integer"?Number(e.target.value):e.target.value)} />}</label>)}
 {module==="knowledge"&&typeof editing?.source_payload==="string"&&<details>
 <summary>Original public evidence</summary>
 <ul>{(JSON.parse(editing.source_payload).evidence as {label:string;locator?:string;verified:boolean}[]).map((entry,index)=><li key={index}>{entry.label}{entry.locator? ` · ${entry.locator}`:""}{entry.verified?" · Verified":""}</li>)}</ul>
 </details>}
 {module==="case-studies"&&editing&&<details><summary>Detailed copy</summary>
 {Object.entries(caseStudyText[editing.id]??{}).map(([key,original])=>{
  const overrides:Record<string,string>=JSON.parse(String(form.details??"{}"));
  return <label key={key}>{original}<textarea value={overrides[key]??original} onChange={e=>change("details",JSON.stringify({...overrides,[key]:e.target.value}))}/></label>;
 })}
 </details>}
 <div><button disabled={busy}>{busy?"Saving…":managed(module)?"Save draft":"Save"}</button> <button type="button" onClick={()=>setOpen(false)}>Cancel</button></div>{error&&<p role="alert">{error}</p>}</form>}
 </section>;
}
