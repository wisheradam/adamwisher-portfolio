import {caseStudyCopy,caseStudyText} from "@/lib/admin/case-study-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound,redirect } from "next/navigation";
import { adminUser } from "@/lib/admin/auth";
import { fieldsFor,isModule,modules } from "@/lib/admin/module-config";
import { getModule } from "@/lib/admin/module-records";
import { can } from "@/lib/admin/permissions";
import { hasPublication } from "@/lib/admin/publication";
import "../../../../admin.css";

export const dynamic = "force-dynamic";
export const metadata:Metadata = {title:"Private Admin preview",robots:{index:false,follow:false}};

export default async function ModulePreview({params}:{params:Promise<{module:string;id:string}>}) {
  const user = await adminUser();
  if (!user) redirect("/admin/login");
  if (!can(user.role,"content.preview")) notFound();

  const {module,id} = await params;
  if (!isModule(module)) notFound();
  const config = modules[module];
  if (!hasPublication(config.table)) notFound();
  const record = await getModule(module,id);
  if (!record) notFound();

  const fields = fieldsFor(module).filter(field => ![config.primary,"status","visibility","sort_order","details"].includes(field.name));
  return <main className="admin-main">
    <Link href={`/admin/${module}`}>Back to {config.title}</Link>
    <article className="admin-card">
      <p>Private preview · {record.status} · {record.visibility}</p>
      <h1>{String(record[config.primary])}</h1>
      <dl>{fields.map(field=>{
        const value = record[field.name];
        if (value==null || value==="") return null;
        const media = field.type==="reference" && field.name.endsWith("media_id") && typeof value==="string" && /^[a-f0-9-]{36}$/i.test(value);
        return <div key={field.name}>
          <dt>{field.label}</dt>
          <dd>{media?<Link href={`/api/admin/media/${value}/file`}>Open media</Link>:typeof value==="boolean"?(value?"Yes":"No"):<span className="whitespace-pre-wrap break-words">{String(value)}</span>}</dd>
        </div>;
      })}</dl>
      {module==="case-studies"&&<section><h2>Detailed copy</h2><ul>{Object.entries(caseStudyText[id]??{}).map(([key,value])=><li key={key}>{caseStudyCopy(record.details)(key,value)}</li>)}</ul></section>}
    </article>
  </main>;
}
