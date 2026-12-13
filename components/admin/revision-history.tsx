"use client";

import { useState } from "react";

type Revision = {id:string; published_at:string};

export function RevisionHistory({module,id,onRestore}:{module:string;id:string;onRestore:()=>void}) {
  const [history,setHistory] = useState<{revisions:Revision[];updated_at:string;nextOffset:number|null}|null>(null);
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const endpoint = `/api/admin/revisions/${module}/${id}`;

  async function run(revision?:string,offset?:number) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(offset===undefined?endpoint:`${endpoint}?offset=${offset}`,revision ? {
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({revision,updated_at:history?.updated_at}),
      } : undefined);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (revision) {
        setHistory(null);
        setMessage("Restored as Draft.");
        onRestore();
      } else setHistory(offset!==undefined&&history?{...result,updated_at:history.updated_at,revisions:[...history.revisions,...result.revisions]}:result);
    } catch (error) {
      setMessage(error instanceof Error?error.message:"Revision request failed.");
    } finally { setBusy(false); }
  }

  return <div>
    <button type="button" disabled={busy} onClick={()=>history?setHistory(null):void run()}>{history?"Close history":"Revision history"}</button>
    {history && (history.revisions.length ? <ul>{history.revisions.map(revision=><li key={revision.id}>
      <time dateTime={revision.published_at}>{new Date(revision.published_at).toLocaleString()}</time>{" "}
      <button type="button" disabled={busy} onClick={()=>{if(window.confirm("Restore this publication as a Draft? This replaces the current working edits."))void run(revision.id);}}>Restore as Draft</button>
    </li>)}</ul>:<p>No saved publications.</p>)}
    {history?.nextOffset!=null&&<button type="button" disabled={busy} onClick={()=>void run(undefined,history.nextOffset!)}>Load older revisions</button>}
    {message&&<p role="status">{message}</p>}
  </div>;
}
