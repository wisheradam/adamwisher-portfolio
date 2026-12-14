import Link from "next/link";
import { knowledgeCutover } from "@/lib/admin/public-knowledge";

export function KnowledgePanel() {
  const managed = knowledgeCutover();
  return <section className="admin-card">
    <h1>Ask Adam knowledge</h1>
    <p>{managed ? "Managed factual pages use published records for these collections." : "Factual pages use source-controlled records until the source fingerprint is verified."}</p>
    <p><Link href="/admin/knowledge">Open Knowledge Editor</Link></p>
    <ul>
      <li><Link href="/admin/experience">Experience records</Link></li>
      <li><Link href="/admin/education">Education records</Link></li>
      <li><Link href="/admin/certifications">Certification and course records</Link></li>
    </ul>
    <p>Use the collection editors to prepare and review factual updates. Public retrieval uses the source-controlled corpus and eligible managed entries when the managed retrieval gate is enabled.</p>
  </section>;
}
