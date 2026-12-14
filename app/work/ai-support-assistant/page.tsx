import { caseStudyCopy } from "@/lib/admin/case-study-copy";
import { publishedCaseStudy } from "@/lib/admin/publication";
import { metadataForPath } from "@/lib/seo/public-pages";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";


export default async function AiSupportAssistantPage() {
  const editorial = await publishedCaseStudy("ai-support-assistant");
  const copy = caseStudyCopy(editorial?.details);
  const knowledgeSources = [
    [copy("text-25", "Knowledge base"), copy("text-26", "Governed technical and service knowledge created across the company.")],
    [copy("text-27", "Support research"), copy("text-28", "Interviews and workflow research with Technical Support and VIP Concierge teams.")],
    [copy("text-29", "Real conversations"), copy("text-30", "Thousands of minutes of recorded customer and partner conversations transcribed into searchable text.")],
    [copy("text-31", "Technical corpus"), copy("text-32", "Datasheets, manuals, service instructions, known errors, troubleshooting guidance, and internal documentation.")],
  ];

  const responseSources = [
    ["01", copy("text-33", "Retrieve"), copy("text-34", "Search multiple approved internal sources for evidence relevant to the employee's question.")],
    ["02", copy("text-35", "Compare"), copy("text-36", "Reconcile documentation, support history, CRM records, and compatibility rules before composing an answer.")],
    ["03", copy("text-37", "Explain"), copy("text-38", "Show the sources used, their percentage contribution, and links back to the supporting material.")],
    ["04", copy("text-39", "Escalate"), copy("text-40", "Route uncertain or contradictory cases to a domain expert instead of presenting a guess as fact.")],
  ];

  const productFlow = [
    [copy("text-41", "Identify"), copy("text-42", "Recognize the unit, generation, serial context, and installed configuration.")],
    [copy("text-43", "Diagnose"), copy("text-44", "Connect the reported issue with approved troubleshooting knowledge.")],
    [copy("text-45", "Configure"), copy("text-46", "Apply CPQ compatibility, dependency, quantity, and configuration rules.")],
    [copy("text-47", "Recommend"), copy("text-48", "Return the correct spare part or accessory with an evidence-based explanation.")],
    [copy("text-49", "Order"), copy("text-50", "Continue from the recommendation into the existing CRM ordering workflow.")],
  ];

  const validationStages = [
    [copy("text-51", "Stage 01"), copy("text-52", "Front-line testing"), copy("text-53", "Technical Support and VIP Concierge employees tested real daily scenarios, answer quality, and usability.")],
    [copy("text-54", "Stage 02"), copy("text-55", "Expert validation"), copy("text-56", "Technical Support, Engineering, Documentation, and VIP Concierge leaders verified accuracy, currency, interpretation, and safety.")],
    [copy("text-57", "Stage 03"), copy("text-58", "CRM deployment"), copy("text-59", "Only after cross-functional approval was the assistant embedded into the existing CRM workflow.")],
  ];

  const responsibilities = [
    copy("text-60", "Product concept and use-case definition"),
    copy("text-61", "Support and VIP Concierge workflow research"),
    copy("text-62", "Knowledge acquisition and data structuring"),
    copy("text-63", "Conversation transcription pipeline"),
    copy("text-64", "Claude Code assistant development"),
    copy("text-65", "Closed-source information architecture"),
    copy("text-66", "Multi-source attribution design"),
    copy("text-67", "CRM product catalog integration"),
    copy("text-68", "CPQ compatibility integration"),
    copy("text-69", "User testing and cross-functional validation"),
    copy("text-70", "CRM rollout coordination"),
  ];


  return (
    <main className="min-h-screen">
      <div className="page-shell route-page">
        <SiteHeader />

        <article>
          <section className="grid gap-10 border-b border-border py-16 lg:grid-cols-[1.25fr_0.75fr] lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-1", "Project №5 · INNOVA · Applied AI")}</p>
              <h1 className="mt-5 max-w-5xl font-display text-5xl font-medium leading-[0.94] tracking-[-0.05em] sm:text-7xl lg:text-8xl">{editorial?.title ?? <> AI Assistant for Technical & VIP Support </>}</h1>
            </div>
            <div className="flex flex-col justify-end gap-6">
              <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">{editorial?.summary ?? 'A grounded assistant that turns verified company knowledge, product data, and CPQ rules into fast, traceable answers inside CRM.'}</p>
              <div className="grid grid-cols-2 gap-4 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>{copy("text-2", "Role")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-3", "Product Lead · AI Product Owner")}</strong></span>
                <span>{copy("text-4", "Scope")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-5", "Research · AI · CRM · CPQ")}</strong></span>
              </div>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-6", "The opportunity")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-7", "Make company expertise available at the moment of need.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-8", "Technical and VIP service teams worked across a large body of product documentation, troubleshooting history, support conversations, and compatibility rules. Finding the right answer quickly required knowing where to look and how to reconcile multiple sources.")}</p>
              <p>{copy("text-9", "I led the creation of a specialized assistant using Claude and Claude Code to bring that expertise into one controlled workflow—without relying on unverified external information.")}</p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-10", "Knowledge engineering")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-11", "Real company knowledge, prepared for AI.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">{copy("text-12", "The work began with discovery, digitization, cleaning, classification, and conversion—not with a generic chatbot prompt.")}</p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-2">
              {knowledgeSources.map(([title, text], index) => (
                <div key={title} className="min-h-52 bg-surface p-6">
                  <span className="font-mono text-[10px] text-accent">0{index + 1}</span>
                  <h3 className="mt-8 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-13", "Grounded by design")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-14", "Traceable answers—not plausible guesses.")}</h2>
            </div>
            <div>
              <p className="mb-7 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{copy("text-15", "External retrieval was disabled to reduce hallucination risk. The assistant answers from approved internal sources, exposes the evidence behind each response, and escalates when that evidence is insufficient.")}</p>
              <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
                {responseSources.map(([number, title, text]) => (
                  <li key={number} className="min-h-48 bg-background p-5">
                    <span className="font-mono text-[10px] text-accent">{number}</span>
                    <h3 className="mt-8 font-display text-lg font-medium">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-16", "CRM + CPQ")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-17", "From a support question to the right product—and the order.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">{copy("text-18", "The assistant sees products, spare parts, accessories, generations, and configurations in CRM, then applies governed CPQ logic to determine what is compatible.")}</p>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
              {productFlow.map(([title, text], index) => (
                <li key={title} className="min-h-64 bg-surface p-5">
                  <span className="font-mono text-[10px] text-accent">0{index + 1}</span>
                  <h3 className="mt-12 font-display text-lg font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-19", "Validation before deployment")}</p>
              <h2 className="mt-4 max-w-3xl font-display text-3xl font-medium tracking-tight">{copy("text-20", "Validated by the people who own the knowledge and use it every day.")}</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-3">
              {validationStages.map(([label, title, text]) => (
                <div key={label} className="min-h-64 bg-background p-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">{label}</span>
                  <h3 className="mt-10 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-21", "My contribution")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-22", "End-to-end product ownership.")}</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {responsibilities.map((item, index) => (
                <div key={item} className="flex min-h-24 gap-4 bg-surface p-5">
                  <span className="font-mono text-[10px] text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="py-20 text-center sm:py-28">
            <p className="mx-auto max-w-5xl font-display text-4xl font-medium leading-tight tracking-[-0.035em] sm:text-6xl">{copy("text-23", "From scattered expertise to guided action.")}<br /><span className="text-accent">{copy("text-24", "Verified knowledge, delivered inside the workflow.")}</span></p>
          </section>
          {editorial?.body && <section className="border-t border-border py-14 whitespace-pre-wrap"><h2 className="font-display text-2xl">Case study update</h2><p>{editorial.body}</p></section>}
        </article>
      </div>
    </main>
  );
}

export async function generateMetadata(){return metadataForPath("/work/ai-support-assistant");}

export const dynamic="force-dynamic";
