"use client";
import { useEffect,useState } from "react";
import type { AdminRole } from "@/lib/admin/permissions";
type User={id:string;email:string;role:AdminRole;active:boolean;created_at:string;last_login_at:string|null};
export function UsersPanel(){
  const [users,setUsers]=useState<User[]>([]),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[role,setRole]=useState<AdminRole>("EDITOR"),[error,setError]=useState(""),[notice,setNotice]=useState("");
  async function load(){const response=await fetch("/api/admin/users");if(response.ok)setUsers((await response.json()).users);else setError("Unable to load users");}
  useEffect(()=>{void load();},[]);
  async function create(event:React.FormEvent){event.preventDefault();setError("");setNotice("");const response=await fetch("/api/admin/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password,role})});const result=await response.json();if(!response.ok){setError(result.error??"Unable to create user");return;}setEmail("");setPassword("");setNotice("Account created. Share the temporary password securely. The user can change it in Settings.");await load();}
  async function update(user:User,changes:Partial<User>){if(!window.confirm(`Update ${user.email}? Active sessions will be revoked.`))return;setError("");setNotice("");const response=await fetch(`/api/admin/users/${user.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:changes.role??user.role,active:changes.active??user.active})});const result=await response.json();if(!response.ok)setError(result.error??"Unable to update user");else{setNotice("Account updated and sessions revoked.");await load();}}
  async function revoke(user:User){
    if(!window.confirm(`Revoke all sessions for ${user.email}?`))return;
    setError("");setNotice("");
    try{const response=await fetch(`/api/admin/sessions?user=${encodeURIComponent(user.id)}`,{method:"DELETE"});if(!response.ok)throw new Error();setNotice("Sessions revoked.");}
    catch{setError("Unable to revoke sessions");}
  }
  return <section><h1>Users</h1><p>Only Super Admins can manage accounts. Role changes revoke active sessions.</p>{error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
    <div className="admin-card admin-table"><table><thead><tr><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Created</th><th scope="col">Last login</th><th scope="col">Action</th></tr></thead><tbody>{users.map(user=><tr key={user.id}><td>{user.email}</td><td><select aria-label={`Role for ${user.email}`} value={user.role} onChange={event=>void update(user,{role:event.target.value as AdminRole})}>{["SUPER_ADMIN","EDITOR","READ_ONLY"].map(r=><option key={r}>{r}</option>)}</select></td><td>{user.active?"Active":"Inactive"}</td><td>{new Date(user.created_at).toLocaleDateString()}</td><td>{user.last_login_at?new Date(user.last_login_at).toLocaleDateString():"Never"}</td><td><button onClick={()=>void update(user,{active:!user.active})}>{user.active?"Deactivate":"Activate"}</button> <button onClick={()=>void revoke(user)}>Revoke sessions</button></td></tr>)}</tbody></table></div>
    <form className="admin-card admin-editor" onSubmit={create}><h2>Add user</h2><label>Email<input type="email" required value={email} onChange={event=>setEmail(event.target.value)}/></label><label>Temporary password<input type="password" minLength={12} required autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)}/></label><label>Role<select value={role} onChange={event=>setRole(event.target.value as AdminRole)}>{["EDITOR","READ_ONLY","SUPER_ADMIN"].map(r=><option key={r}>{r}</option>)}</select></label><button>Create account</button></form></section>;
}
