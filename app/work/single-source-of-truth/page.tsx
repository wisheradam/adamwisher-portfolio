import { caseStudyCopy } from "@/lib/admin/case-study-copy";
import { publishedCaseStudy } from "@/lib/admin/publication";
import { metadataForPath } from "@/lib/seo/public-pages";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";


export default async function SingleSourceOfTruthPage() {
  const editorial = await publishedCaseStudy("single-source-of-truth");
  const copy = caseStudyCopy(editorial?.details);
  const connectedSystems = [
    copy("text-10", "Salesforce"),
    copy("text-11", "NetSuite"),
    copy("text-12", "Business Cube ERP · Italy"),
    copy("text-13", "Manufacturing"),
    copy("text-14", "Factory warehouse"),
    copy("text-15", "3PL"),
    copy("text-16", "Sales & logistics"),
    copy("text-17", "R&D"),
    copy("text-18", "Engineering"),
    copy("text-19", "Product Development"),
  ];

  const lifecycle = [copy("text-20", "R&D"), copy("text-21", "Product"), copy("text-22", "Manufacturing"), copy("text-23", "Inventory"), copy("text-24", "Sales"), copy("text-25", "Delivery"), copy("text-26", "Service"), copy("text-27", "Feedback")];


  return (
    <main className="min-h-screen">
      <div className="page-shell route-page">
        <SiteHeader />

        <article>
          <section className="grid gap-10 border-b border-border py-16 lg:grid-cols-[1.25fr_0.75fr] lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-1", "Enterprise systems · Product data")}</p>
              <h1 className="mt-5 max-w-4xl font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-7xl lg:text-8xl">{editorial?.title ?? <>
                Single Source<br />of Truth
               </>}</h1>
            </div>
            <div className="flex items-end">
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{editorial?.summary ?? 'A company-wide synchronization initiative connecting product, sales, manufacturing, logistics, and engineering data into one unified ecosystem.'}</p>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <h2 className="font-display text-2xl font-medium tracking-tight">{copy("text-2", "The challenge")}</h2>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-3", "Critical product and operational data lived across commercial, financial, engineering, manufacturing, warehouse, and logistics systems. Each team could see a part of the product lifecycle, but not the same current, validated picture.")}</p>
              <p>{copy("text-4", "The initiative establishes a shared data model and full multi-directional synchronization, so a meaningful change can move through the organization without creating another disconnected version of the truth.")}</p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
              <h2 className="font-display text-2xl font-medium tracking-tight">{copy("text-5", "Connected ecosystem")}</h2>
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
                {connectedSystems.map((system) => (
                  <div key={system} className="min-h-28 bg-surface p-5">
                    <span className="font-mono text-xs leading-relaxed text-muted-foreground">{system}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-6", "Multi-directional by design")}</p>
                <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">{copy("text-7", "One connected product lifecycle")}</h2>
              </div>
              <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
                {lifecycle.map((stage, index) => (
                  <li key={stage} className="flex items-center gap-4 bg-background p-5">
                    <span className="font-mono text-[10px] text-accent">{String(index + 1).padStart(2, "0")}</span>
                    <span className="font-display text-base">{stage}</span>
                    <span className="ml-auto text-muted-foreground" aria-hidden="true">↔</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="py-20 text-center sm:py-28">
            <p className="mx-auto max-w-5xl font-display text-4xl font-medium leading-tight tracking-[-0.035em] sm:text-6xl">
              {copy("text-8", "One product. One data model.")}<br /><span className="text-accent">{copy("text-9", "One source of truth.")}</span>
            </p>
          </section>
          {editorial?.body && <section className="border-t border-border py-14 whitespace-pre-wrap"><h2 className="font-display text-2xl">Case study update</h2><p>{editorial.body}</p></section>}
        </article>
      </div>
    </main>
  );
}

export async function generateMetadata(){return metadataForPath("/work/single-source-of-truth");}

export const dynamic="force-dynamic";
