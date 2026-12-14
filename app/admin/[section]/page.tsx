import { notFound,redirect } from "next/navigation";
import { adminUser } from "@/lib/admin/auth";
import { can } from "@/lib/admin/permissions";
import { AdminNav } from "@/components/admin/nav";
import { KnowledgePanel } from "@/components/admin/knowledge-panel";
import { Console } from "@/components/admin/console";
import "../admin.css";
const sections=["content","case-studies","knowledge","projects","apps","experience","education","certifications","timeline","releases","ask-adam","messages","media","seo","redirects","feature-flags","users","audit-log","settings"];
export const dynamic="force-dynamic";
export default async function Section({params}:{params:Promise<{section:string}>}) {
  const user=await adminUser();if(!user)redirect("/admin/login");
  const {section}=await params; if(!sections.includes(section)) notFound();
  if(section==="users"&&!can(user.role,"users.manage"))notFound();
  if(section==="audit-log"&&!can(user.role,"audit.view"))notFound();
  if(section==="redirects"&&!can(user.role,"redirects.manage"))notFound();
  if(section==="feature-flags"&&!can(user.role,"flags.manage"))notFound();
  return <main className="admin-shell"><AdminNav role={user.role}/><div className="admin-main">{section==="ask-adam"?<KnowledgePanel/>:<Console section={section} role={user.role}/>}</div></main>;
}
