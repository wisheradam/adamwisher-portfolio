import copy from "@/data/case-study-copy.json";

export const caseStudyText: Readonly<Record<string,Readonly<Record<string,string>>>> = copy;

export function caseStudyCopy(value:unknown) {
  const overrides:Record<string,string> = typeof value==="string" ? JSON.parse(value) : {};
  return (key:string,original:string) => Object.hasOwn(overrides,key) ? overrides[key] : original;
}

export function normalizeCaseStudyCopy(id:string,value:string) {
  const baseline=Object.hasOwn(caseStudyText,id)?caseStudyText[id]:undefined;
  const details:unknown=JSON.parse(value);
  if(!baseline||!details||typeof details!=="object"||Array.isArray(details))throw new Error("Invalid case study copy");
  const entries=Object.entries(details);
  if(entries.some(([key,text])=>!Object.hasOwn(baseline,key)||typeof text!=="string"||!text.trim()||text.length>4000))throw new Error("Invalid case study field");
  return JSON.stringify(Object.fromEntries(entries.filter(([key,text])=>baseline[key]!==text)));
}
