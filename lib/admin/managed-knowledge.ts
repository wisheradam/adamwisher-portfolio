import "server-only";
import type { KnowledgeCategory, KnowledgeRecord } from "@/data/knowledge/types";
import { knowledgeCutover } from "./public-knowledge";
import { publishedRows } from "./publication";

export async function managedKnowledge():Promise<KnowledgeRecord[]> {
  if (process.env.PUBLIC_MANAGED_KNOWLEDGE!=="1" || !knowledgeCutover()) return [];
  const rows = await publishedRows("knowledge_entries");
  return rows.filter(row=>row.approved_for_public===true&&row.evidence_url&&row.evidence_label).map(row=>({
    id:`managed-${row.id}`,
    category:row.category as KnowledgeCategory,
    title:String(row.title),
    summary:String(row.summary),
    evidence:[{kind:"owner-provided",label:String(row.evidence_label),verified:true}],
    tags:[],
    confidence:"high",
    public:true,
  }));
}
