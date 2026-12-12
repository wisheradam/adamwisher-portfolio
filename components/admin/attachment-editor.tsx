"use client";
import {useState} from "react";
import {maxAttachments} from "@/lib/admin/attachment-ids";

export type AttachmentFile = {id: string; filename: string};

export function AttachmentEditor({files, onChange, disabled, onBusy, canUpload}: {
  files: AttachmentFile[];
  onChange: (files: AttachmentFile[]) => void;
  disabled: boolean;
  onBusy: (busy: boolean) => void;
  canUpload: boolean;
}) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<AttachmentFile[]>([]);
  const [error, setError] = useState("");
  async function run(fn: () => Promise<void>) {
    setError("");
    onBusy(true);
    try { await fn(); }
    catch (err) { setError(err instanceof Error ? err.message : "Media unavailable"); }
    finally { onBusy(false); }
  }
  function add(file: AttachmentFile) {
    if (files.length < maxAttachments && !files.some(item => item.id === file.id)) onChange([...files, file]);
  }
  function move(index: number, offset: number) {
    const ordered = [...files];
    [ordered[index],ordered[index+offset]] = [ordered[index+offset],ordered[index]];
    onChange(ordered);
  }
  return <fieldset disabled={disabled}>
    <legend>Attachments</legend>
    <ol>{files.map((file,index) => <li key={file.id}>
      <a href={`/api/admin/media/${file.id}/file?download=1`} download={file.filename}>{file.filename}</a>{" "}
      <button type="button" aria-label={`Move ${file.filename} up`} disabled={index===0} onClick={()=>move(index,-1)}>Up</button>{" "}
      <button type="button" aria-label={`Move ${file.filename} down`} disabled={index===files.length-1} onClick={()=>move(index,1)}>Down</button>{" "}
      <button type="button" aria-label={`Remove ${file.filename}`} onClick={()=>onChange(files.filter(item=>item.id!==file.id))}>Remove</button>
    </li>)}</ol>
    {files.length < maxAttachments && <>
      <label>Search Media Library<input value={search} onChange={e=>setSearch(e.target.value)} /></label>
      <button type="button" onClick={()=>void run(async()=>{
        const response=await fetch(`/api/admin/media?q=${encodeURIComponent(search)}`);
        const data=await response.json();
        if(!response.ok)throw new Error(data.error || "Media unavailable");
        setResults(data.records.map((row:{id:string;original_filename:string})=>({id:row.id,filename:row.original_filename})));
      })}>Find files</button>
      {results.map(file=><button key={file.id} type="button" disabled={files.some(item=>item.id===file.id)} onClick={()=>add(file)}>Attach {file.filename}</button>)}
      {canUpload&&<label>Upload attachment (PNG, JPEG, WebP or PDF)<input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={event=>{
        const file=event.target.files?.[0];
        event.target.value="";
        if(!file)return;
        void run(async()=>{
          const body=new FormData();body.append("file",file);
          const response=await fetch("/api/admin/media",{method:"POST",body});
          const data=await response.json();
          if(!response.ok)throw new Error(data.error || "Upload failed");
          add({id:data.id,filename:data.original_filename});
        });
      }}/></label>}
    </>}
    {error&&<p role="alert">{error}</p>}
  </fieldset>;
}
