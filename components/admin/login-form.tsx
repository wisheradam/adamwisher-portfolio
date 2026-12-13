"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [code,setCode]=useState("");
  const [recovery,setRecovery]=useState("");
  const [setup,setSetup]=useState(false);
  const [recover,setRecover]=useState(false);
  const [challenge,setChallenge]=useState<{challenge:string;key?:string;enrollment?:string}|null>(null);
  const [codes,setCodes]=useState<string[]|null>(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();

  function finish(){router.replace("/admin");router.refresh();}

  async function submit(event:React.FormEvent){
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response=await fetch("/api/admin/login",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({email,password,code,recovery:recover?recovery:"",setup,enrollment:challenge?.enrollment}),
      });
      if(!response.ok)throw new Error("Sign in failed. Check your credentials. If setup expired, start again.");
      const result=await response.json();
      if(response.status===202){setChallenge(result);setCode("");return;}
      setPassword("");
      setRecovery("");
      setCode("");
      setChallenge(null);
      if(result.recoveryCodes)setCodes(result.recoveryCodes);
      else finish();
    } catch(error){setError(error instanceof Error?error.message:"Sign in failed.");}
    finally{setBusy(false);}
  }

  if(codes)return <section className="admin-card">
    <h1>Save your recovery codes</h1>
    <p>Store these codes offline. A recovery code and your password can replace a lost authenticator. Recovery replaces the entire code set.</p>
    <ul>{codes.map(value=><li key={value}><code>{value}</code></li>)}</ul>
    <button onClick={()=>{setCodes(null);finish();}}>Continue to Admin Console</button>
  </section>;

  return <form onSubmit={submit} className="admin-card">
    <h1>Admin Console</h1>
    <p>Sign in to manage AdamWisher.com.</p>
    <label htmlFor="admin-email">Email</label>
    <input id="admin-email" type="email" autoComplete="username" required disabled={Boolean(challenge)} value={email} onChange={e=>setEmail(e.target.value)} />
    <label htmlFor="admin-password">Password</label>
    <input id="admin-password" type="password" autoComplete="current-password" required disabled={Boolean(challenge)} value={password} onChange={e=>setPassword(e.target.value)} />
    {!challenge&&<label><input type="checkbox" checked={setup} onChange={e=>setSetup(e.target.checked)}/> Set up an authenticator</label>}
    {(!challenge||challenge.challenge==="verify")&&<label><input type="checkbox" checked={recover} onChange={e=>{setRecover(e.target.checked);setChallenge(null);setCode("");}}/> Recover with a recovery code</label>}
    {recover&&<label>Recovery code<input type="password" autoComplete="off" required maxLength={32} disabled={challenge?.challenge==="enroll"} value={recovery} onChange={e=>setRecovery(e.target.value)}/></label>}
    {challenge?.key&&<p>In your authenticator, add a time-based account for AdamWisher.com and enter this setup key <code>{challenge.key}</code>.</p>}
    {challenge&&<label>Authenticator code<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/></label>}
    <button disabled={busy}>{busy?"Signing in…":challenge?"Verify authenticator":"Sign in"}</button>
    {challenge&&<button type="button" disabled={busy} onClick={()=>{setChallenge(null);setPassword("");setRecovery("");setCode("");setError("");}}>Start again</button>}
    {error&&<p role="alert">{error}</p>}
  </form>;
}
