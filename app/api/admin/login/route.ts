import { mfaKey } from "@/lib/admin/mfa-key";
import { NextRequest,NextResponse } from "next/server";
import { adminCookie,checkPassword,createSession,loginLimit,clearLoginFailures,securityAudit,safeMutation } from "@/lib/admin/auth";
import { enrollmentKey,newSecret,recoveryCodes,recoveryHash,requiresMfa,seal,unseal,verifyTotp } from "@/lib/admin/mfa";
import { store } from "@/lib/admin/db";
import type { AdminRole } from "@/lib/admin/permissions";

export const runtime="nodejs";
const privateHeaders = {"Cache-Control":"no-store"};
const invalid = () => NextResponse.json({error:"Invalid credentials"},{status:401,headers:privateHeaders});
const text = (value:unknown) => typeof value==="string"?value:"";

export async function POST(request:NextRequest){
  if(!await safeMutation())return NextResponse.json({error:"Forbidden"},{status:403});
  const input = await request.json().catch(()=>null);
  const email=text(input?.email).trim().toLowerCase(),password=text(input?.password);
  const code=text(input?.code),recovery=text(input?.recovery),enrollment=text(input?.enrollment);
  if(email.length>320||password.length>1024||code.length>6||recovery.length>32||enrollment.length>1024)return invalid();
  const key=`login:${email}`;
  if(!await loginLimit(key))return NextResponse.json({error:"Too many attempts. Try again later."},{status:429,headers:privateHeaders});

  const result = await store.transaction(async query => {
    const user=(await query("SELECT id,email,password_hash,role,active,session_version FROM admin_users WHERE email=$1 FOR UPDATE",[email]))[0];
    if(!user||!user.active||!checkPassword(password,String(user.password_hash))){
      await securityAudit("anonymous","LOGIN_FAILED",email?"account-attempt":"empty-account",query);
      return null;
    }
    const id=String(user.id);
    let version=Number(user.session_version);
    const mfa=(await query("SELECT secret,last_counter,recovery_hashes FROM admin_mfa WHERE user_id=$1",[id]))[0];
    const required=requiresMfa(String(user.role));
    let verified=false;
    let codes:string[]|undefined;
    const replacing=Boolean(mfa&&recovery);
    if (recovery && (!mfa || !/^[a-f0-9]{32}$/i.test(recovery)||!(JSON.parse(String(mfa.recovery_hashes)) as string[]).includes(recoveryHash(recovery)))){
      await securityAudit(id,"MFA_FAILED",id,query);
      return null;
    }

    if ((!mfa&&(required||input?.setup===true))||replacing) {
      const encryptionKey=await mfaKey();
      const context=`mfa-enrollment:${id}:${version}:${replacing?recoveryHash(recovery):"initial"}`;
      if (!enrollment) {
        const secret=newSecret();
        return {challenge:"enroll",key:enrollmentKey(secret),enrollment:seal(JSON.stringify({secret,expiry:Date.now()+300_000}),context,encryptionKey)};
      }
      let pending:{secret:string;expiry:number};
      try {pending=JSON.parse(unseal(enrollment,context,encryptionKey));} catch {
        await securityAudit(id,"MFA_FAILED",id,query);
        return null;
      }
      const counter=Date.now()<pending.expiry?verifyTotp(pending.secret,code,-1):null;
      if(counter===null){
        await securityAudit(id,"MFA_FAILED",id,query);
        return null;
      }
      codes=recoveryCodes();
      await query("INSERT INTO admin_mfa(user_id,secret,last_counter,recovery_hashes) VALUES($1,$2,$3,$4) ON CONFLICT(user_id) DO UPDATE SET secret=excluded.secret,last_counter=excluded.last_counter,recovery_hashes=excluded.recovery_hashes",
        [id,seal(pending.secret,`mfa:${id}`,encryptionKey),counter,JSON.stringify(codes.map(recoveryHash))]);
      version++;
      await query("UPDATE admin_users SET session_version=$1 WHERE id=$2",[version,id]);
      await query("DELETE FROM admin_sessions WHERE user_id=$1",[id]);
      await securityAudit(id,replacing?"MFA_RECOVERED":"MFA_ENROLLED",id,query);
      verified=true;
    } else if(mfa) {
      if (!code) return {challenge:"verify"};
      const counter=verifyTotp(unseal(String(mfa.secret),`mfa:${id}`,await mfaKey()),code,Number(mfa.last_counter));
      if(counter===null){
        await securityAudit(id,"MFA_FAILED",id,query);
        return null;
      }
      await query("UPDATE admin_mfa SET last_counter=$1 WHERE user_id=$2",[counter,id]);
      verified=true;
    }

    if (enrollment&&!verified) return null;
    const token=await createSession({id,email:String(user.email),role:user.role as AdminRole,sessionVersion:version},query,verified);
    await query("UPDATE admin_users SET last_login_at=$1 WHERE id=$2",[new Date().toISOString(),id]);
    await securityAudit(id,verified?"LOGIN_MFA_SUCCEEDED":"LOGIN_SUCCEEDED",id,query);
    return {token,codes};
  });

  if(!result)return invalid();
  if(!result.token)return NextResponse.json(result,{status:202,headers:privateHeaders});
  await clearLoginFailures(key);
  const response=NextResponse.json({ok:true,recoveryCodes:result.codes},{headers:privateHeaders});
  response.cookies.set(adminCookie(),result.token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:8*60*60});
  return response;
}
