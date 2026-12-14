import "server-only";
import {knowledgeBase,type KnowledgeCategory,type KnowledgeRecord} from "@/data/knowledge";
import { knowledgeCutover } from "./public-knowledge";
import { publishedRows } from "./publication";

export async function managedKnowledge():Promise<KnowledgeRecord[]> {
  if (process.env.PUBLIC_MANAGED_KNOWLEDGE!=="1" || !knowledgeCutover()) return [];
  const rows = await publishedRows("knowledge_entries");
  const sourceById=new Map(knowledgeBase.map(record=>[record.id,record]));
  return rows.filter(row=>row.approved_for_public===true&&row.evidence_label).flatMap(row=>{
    if(row.source_payload){
      const source=sourceById.get(String(row.id));
      if(!source||JSON.stringify(source)!==row.source_payload)return [];
      return [{...source,title:String(row.title),summary:String(row.summary)}];
    }
    if(!row.evidence_url)return [];
    return [{
    id:`managed-${row.id}`,
    category:row.category as KnowledgeCategory,
    title:String(row.title),
    summary:String(row.summary),
    evidence:[{kind:"owner-provided",label:String(row.evidence_label),verified:true}],
    tags:[],
    confidence:"high",
    public:true,
    }];
  });
}
