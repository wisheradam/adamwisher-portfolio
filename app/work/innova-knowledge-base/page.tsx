import { caseStudyCopy } from "@/lib/admin/case-study-copy";
import { publishedCaseStudy } from "@/lib/admin/publication";
import { metadataForPath } from "@/lib/seo/public-pages";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";


export default async function InnovaKnowledgeBasePage() {
  const editorial = await publishedCaseStudy("innova-knowledge-base");
  const copy = caseStudyCopy(editorial?.details);
  const missions = [
    ["01", copy("text-22", "Support"), copy("text-23", "A trusted answer layer for Technical Support and VIP Service, organized by product, generation, symptom, and task.")],
    ["02", copy("text-24", "Employee lifecycle"), copy("text-25", "Role-based onboarding, guided learning paths, and offboarding checklists that retain operational knowledge.")],
    ["03", copy("text-26", "Partner enablement"), copy("text-27", "Product and sales training for representatives and managers, plus structured certification for installers and repair companies.")],
    ["04", copy("text-28", "Company standards"), copy("text-29", "One governed library for approved templates, procedures, naming conventions, and controlled company files.")],
  ];

  const layers = [
    [copy("text-30", "Product truth"), copy("text-31", "ERP · CRM · PDM")],
    [copy("text-32", "Knowledge layer"), copy("text-33", "Articles · Media · Files")],
    [copy("text-34", "Governance"), copy("text-35", "Owners · Review · Versions")],
    [copy("text-36", "Delivery"), copy("text-37", "Web · AI · Support · Training")],
  ];

  const outcomes = [
    copy("text-38", "Faster and more consistent support answers"),
    copy("text-39", "Shorter onboarding for employees and partners"),
    copy("text-40", "Traceable installer and service-company certification"),
    copy("text-41", "Fewer duplicated, outdated, or locally stored files"),
    copy("text-42", "A machine-readable foundation for an AI assistant"),
    copy("text-43", "A repeatable publishing and review process"),
  ];


  return (
    <main className="min-h-screen">
      <div className="page-shell route-page">
        <SiteHeader />

        <article>
          <section className="grid gap-10 border-b border-border py-16 lg:grid-cols-[1.25fr_0.75fr] lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-1", "Project №3 · INNOVA · Knowledge Operations")}</p>
              <h1 className="mt-5 max-w-5xl font-display text-5xl font-medium leading-[0.94] tracking-[-0.05em] sm:text-7xl lg:text-8xl">{editorial?.title ?? <> Knowledge & Training Ecosystem </>}</h1>
            </div>
            <div className="flex flex-col justify-end gap-6">
              <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">{editorial?.summary ?? 'A governed knowledge system connecting product truth, support, training, certification, and company-wide operating standards.'}</p>
              <div className="grid grid-cols-2 gap-4 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>{copy("text-2", "Role")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-3", "Product Lead")}</strong></span>
                <span>{copy("text-4", "Scope")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-5", "Company-wide")}</strong></span>
              </div>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-6", "The challenge")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-7", "Critical knowledge was scattered.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-8", "Support teams needed speed, new hires needed context, external installers needed proof of competence, and every department needed the same approved documents.")}</p>
              <p>{copy("text-9", "I reframed the knowledge base as an operating capability—not a folder of articles. The system is structured, owned, versioned, searchable, and designed for both human and AI retrieval.")}</p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <h2 className="font-display text-3xl font-medium tracking-tight">{copy("text-10", "Four connected missions")}</h2>
              <p className="max-w-2xl text-muted-foreground">{copy("text-11", "One platform serving employees, customers, partners, installers, and service companies through real workflows.")}</p>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
              {missions.map(([number, title, text]) => (
                <li key={number} className="min-h-72 bg-surface p-5">
                  <span className="font-mono text-[10px] text-accent">{number}</span>
                  <h3 className="mt-14 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-12", "System architecture")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-13", "From product truth to usable knowledge.")}</h2>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {layers.map(([title, detail], index) => (
                <li key={title} className="min-h-36 bg-background p-5">
                  <span className="font-mono text-[10px] text-accent">0{index + 1}</span>
                  <h3 className="mt-7 font-display text-lg font-medium">{title}</h3>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{detail}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-14", "Governance")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-15", "Content is a product.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-16", "Each knowledge domain has an accountable owner. Critical content follows a controlled lifecycle: draft, expert review, approval, publication, scheduled review, and archive.")}</p>
              <p>{copy("text-17", "Revision history, effective dates, and feedback from support cases keep the system trustworthy as products, organizations, and markets change.")}</p>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-18", "Designed impact")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-19", "Making knowledge scalable.")}</h2>
            </div>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {outcomes.map((item, index) => <div key={item} className="min-h-28 bg-background p-5"><span className="font-mono text-[10px] text-accent">0{index + 1}</span><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item}</p></div>)}
            </div>
          </section>

          <section className="py-20 text-center sm:py-28">
            <p className="mx-auto max-w-5xl font-display text-4xl font-medium leading-tight tracking-[-0.035em] sm:text-6xl">{copy("text-20", "One trusted knowledge core.")}<br /><span className="text-accent">{copy("text-21", "Every audience. Every workflow.")}</span></p>
          </section>
          {editorial?.body && <section className="border-t border-border py-14 whitespace-pre-wrap"><h2 className="font-display text-2xl">Case study update</h2><p>{editorial.body}</p></section>}
        </article>
      </div>
    </main>
  );
}

export async function generateMetadata(){return metadataForPath("/work/innova-knowledge-base");}

export const dynamic="force-dynamic";
