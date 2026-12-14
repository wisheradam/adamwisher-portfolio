import { NextResponse } from "next/server";
import { adminCookie,adminUser,requirePermission,safeMutation,securityAudit,AdminAccessError } from "@/lib/admin/auth";
import { store } from "@/lib/admin/db";

export async function DELETE(request:Request) {
  try {
    const actor = await adminUser();
    if (!actor) return NextResponse.json({error:"Unauthorized"},{status:401});
    if (!await safeMutation()) return NextResponse.json({error:"Forbidden"},{status:403});
    const target = new URL(request.url).searchParams.get("user") ?? actor.id;
    if (target!==actor.id) await requirePermission("users.manage");
    const found = await store.transaction(async query=>{
      const users=await query("UPDATE admin_users SET session_version=session_version+1 WHERE id=$1 RETURNING id",[target]);
      if (!users.length) return false;
      await query("DELETE FROM admin_sessions WHERE user_id=$1",[target]);
      await securityAudit(actor.id,"SESSIONS_REVOKED",target,query);
      return true;
    });
    if (!found) return NextResponse.json({error:"Not found"},{status:404});
    const response=NextResponse.json({ok:true});
    if(target===actor.id)response.cookies.set(adminCookie(),"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:0});
    return response;
  } catch(error) {
    return NextResponse.json({error:"Unable to revoke sessions"},{status:error instanceof AdminAccessError?error.status:500});
  }
}
