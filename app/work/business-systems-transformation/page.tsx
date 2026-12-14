import { caseStudyCopy } from "@/lib/admin/case-study-copy";
import { publishedCaseStudy } from "@/lib/admin/publication";
import { metadataForPath } from "@/lib/seo/public-pages";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";


export default async function BusinessSystemsTransformationPage() {
  const editorial = await publishedCaseStudy("business-systems-transformation");
  const copy = caseStudyCopy(editorial?.details);
  const platforms = [
    [copy("text-26", "CRM"), copy("text-27", "Zoho CRM → Salesforce"), copy("text-28", "Customer, sales, service, and product workflows consolidated around a scalable commercial platform.")],
    [copy("text-29", "Finance & ERP"), copy("text-30", "Zoho Books → NetSuite"), copy("text-31", "Financial and operational processes evaluated against growth, control, reporting, and integration requirements.")],
    [copy("text-32", "Collaboration"), copy("text-33", "Zoho Cliq → Slack"), copy("text-34", "Cross-functional communication redesigned for clearer ownership, faster escalation, and connected workflows.")],
    [copy("text-35", "Configuration"), copy("text-36", "CPQ as the core"), copy("text-37", "Compatibility, pricing, discounts, quantities, accessories, and commercial rules managed as governed product logic.")],
  ];

  const cpqRules = [
    copy("text-38", "Product and accessory compatibility"),
    copy("text-39", "Quantity and dependency rules"),
    copy("text-40", "Discount levels and approval paths"),
    copy("text-41", "Market-specific pricing logic"),
    copy("text-42", "Generation and configuration constraints"),
    copy("text-43", "Quote accuracy and sales guidance"),
  ];

  const workstreams = [
    ["01", copy("text-44", "Current-state audit"), copy("text-45", "Mapped systems, workflows, data ownership, limitations, manual work, and operational risk.")],
    ["02", copy("text-46", "Business case"), copy("text-47", "Prepared decision notes explaining expected value, trade-offs, implementation effort, and organizational impact.")],
    ["03", copy("text-48", "Scenario budgeting"), copy("text-49", "Compared platform, implementation, integration, migration, training, and ongoing operating-cost scenarios.")],
    ["04", copy("text-50", "Target architecture"), copy("text-51", "Designed the exchange of commercial, product, manufacturing, vendor, and logistics data across the future stack.")],
    ["05", copy("text-52", "Transition roadmap"), copy("text-53", "Structured the change into controlled stages with dependencies, validation gates, ownership, and adoption work.")],
    ["06", copy("text-54", "CPQ ownership"), copy("text-55", "Defined the rules and governance needed to turn complex product knowledge into reliable quoting logic.")],
  ];

  const principles = [
    [copy("text-56", "No isolated migration"), copy("text-57", "Each platform decision was evaluated as part of one operating model, not as a standalone software replacement.")],
    [copy("text-58", "Product truth stays governed"), copy("text-59", "Factory and engineering sources remain authoritative while CRM and CPQ deliver usable commercial logic.")],
    [copy("text-60", "Value before complexity"), copy("text-61", "Capabilities were compared against total cost, implementation risk, adoption effort, and measurable operational value.")],
    [copy("text-62", "Phased change"), copy("text-63", "Data, integrations, rules, and teams move through testable stages to protect business continuity.")],
  ];


  return (
    <main className="min-h-screen">
      <div className="page-shell route-page">
        <SiteHeader />

        <article>
          <section className="grid gap-10 border-b border-border py-16 lg:grid-cols-[1.25fr_0.75fr] lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-1", "Project №4 · INNOVA · Enterprise Transformation")}</p>
              <h1 className="mt-5 max-w-5xl font-display text-5xl font-medium leading-[0.94] tracking-[-0.05em] sm:text-7xl lg:text-8xl">{editorial?.title ?? <> Business Systems Transformation </>}</h1>
            </div>
            <div className="flex flex-col justify-end gap-6">
              <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">{editorial?.summary ?? 'A research-led roadmap for moving from a fragmented Zoho environment to Salesforce, NetSuite, and Slack—with CPQ at the center.'}</p>
              <div className="grid grid-cols-2 gap-4 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>{copy("text-2", "Role")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-3", "Product Lead")}</strong></span>
                <span>{copy("text-4", "Scope")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-5", "Strategy · Architecture · CPQ")}</strong></span>
              </div>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-6", "The decision")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-7", "Change systems—or change how the company operates?")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-8", "The business had reached the limits of its existing stack, especially around complex configuration and quoting. A simple tool comparison would not answer the real question: which operating model could support growth without recreating the same fragmentation in more expensive software?")}</p>
              <p>{copy("text-9", "I led the research for ownership, translating platform capabilities, financial implications, data dependencies, and organizational change into a practical decision framework and phased roadmap.")}</p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <h2 className="font-display text-3xl font-medium tracking-tight">{copy("text-10", "One transformation, four platform decisions")}</h2>
              <p className="max-w-2xl text-muted-foreground">{copy("text-11", "The target stack was evaluated as a connected business system spanning demand, configuration, finance, operations, and collaboration.")}</p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-2">
              {platforms.map(([label, title, text]) => (
                <div key={label} className="min-h-52 bg-surface p-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">{label}</span>
                  <h3 className="mt-8 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-12", "The product core")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-13", "CPQ turns product complexity into sales confidence.")}</h2>
            </div>
            <div>
              <p className="mb-7 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{copy("text-14", "CPQ was the decisive capability. I owned the product logic that connects what can be built, what can be sold, under which conditions, at what quantity, and with which price and discount controls.")}</p>
              <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
                {cpqRules.map((item, index) => (
                  <div key={item} className="min-h-28 bg-background p-5">
                    <span className="font-mono text-[10px] text-accent">0{index + 1}</span>
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-15", "My contribution")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-16", "From research to an executable roadmap.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">{copy("text-17", "The work connected executive decision-making with the operational detail required to implement the change responsibly.")}</p>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {workstreams.map(([number, title, text]) => (
                <li key={number} className="min-h-64 bg-surface p-5">
                  <span className="font-mono text-[10px] text-accent">{number}</span>
                  <h3 className="mt-12 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-18", "Connected operations")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-19", "The system extends beyond company walls.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-20", "The future architecture had to synchronize not only CRM and finance, but also the Italian factory, product development, external vendors, manufacturing, warehousing, and logistics.")}</p>
              <p>{copy("text-21", "That required clear source-of-truth ownership, stable identifiers, controlled product rules, interface boundaries, validation, and an operating cadence for resolving data exceptions.")}</p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-22", "Transformation principles")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-23", "A platform strategy grounded in operations.")}</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
              {principles.map(([title, text], index) => (
                <div key={title} className="min-h-60 bg-background p-5">
                  <span className="font-mono text-[10px] text-accent">0{index + 1}</span>
                  <h3 className="mt-10 font-display text-lg font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="py-20 text-center sm:py-28">
            <p className="mx-auto max-w-5xl font-display text-4xl font-medium leading-tight tracking-[-0.035em] sm:text-6xl">{copy("text-24", "Not a software replacement.")}<br /><span className="text-accent">{copy("text-25", "A scalable operating system for the business.")}</span></p>
          </section>
          {editorial?.body && <section className="border-t border-border py-14 whitespace-pre-wrap"><h2 className="font-display text-2xl">Case study update</h2><p>{editorial.body}</p></section>}
        </article>
      </div>
    </main>
  );
}

export async function generateMetadata(){return metadataForPath("/work/business-systems-transformation");}

export const dynamic="force-dynamic";
