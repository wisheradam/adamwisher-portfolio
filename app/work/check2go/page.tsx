import { caseStudyCopy } from "@/lib/admin/case-study-copy";
import { publishedCaseStudy } from "@/lib/admin/publication";
import { metadataForPath } from "@/lib/seo/public-pages";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";
import { Check2GoVisual } from "@/components/work/check2go-visual";


export default async function Check2GoPage() {
  const editorial = await publishedCaseStudy("check2go");
  const copy = caseStudyCopy(editorial?.details);
  const ownership = [
    ["01", copy("text-21", "Shape"), copy("text-22", "Product concept, market positioning, business model, and product strategy.")],
    ["02", copy("text-23", "Plan"), copy("text-24", "Product roadmap, requirements, priorities, milestones, and release planning.")],
    ["03", copy("text-25", "Build"), copy("text-26", "Hiring, onboarding, team training, UX/UI coordination, and direct product development.")],
    ["04", copy("text-27", "Launch"), copy("text-28", "Testing, analytics, localization, U.S. go-to-market, and alpha release.")],
    ["05", copy("text-29", "Fund"), copy("text-30", "Investor deck, pitching, and preparation for crowdfunding investment platforms.")],
  ];

  const delivery = [
    copy("text-31", "Product concept & strategy"),
    copy("text-32", "U.S. market positioning"),
    copy("text-33", "Roadmap & prioritization"),
    copy("text-34", "Hiring & onboarding"),
    copy("text-35", "Team training sessions"),
    copy("text-36", "UX/UI coordination"),
    copy("text-37", "Website concept & approval"),
    copy("text-38", "Multi-stage mobile delivery"),
    copy("text-39", "Testing & analytics"),
    copy("text-40", "Product localization"),
    copy("text-41", "Go-to-market planning"),
    copy("text-42", "Investor readiness"),
  ];


  return (
    <main className="min-h-screen">
      <div className="page-shell route-page">
        <SiteHeader />

        <article>
          <section className="grid gap-10 border-b border-border py-16 lg:grid-cols-[1.25fr_0.75fr] lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-1", "Project №2 · TravelTech · USA")}</p>
              <h1 className="mt-5 font-display text-6xl font-medium leading-[0.92] tracking-[-0.05em] sm:text-8xl lg:text-9xl">{editorial?.title ?? <> Check2Go </>}</h1>
            </div>
            <div className="flex flex-col justify-end gap-6">
              <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">{editorial?.summary ?? 'A travel startup led end to end—from the first idea to a working alpha and investment preparation.'}</p>
              <div className="grid grid-cols-2 gap-4 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>{copy("text-2", "Product Lead")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-3", "Project Owner")}</strong></span>
                <span>{copy("text-4", "Stage")}<br /><strong className="mt-1 block font-normal text-foreground">{copy("text-5", "Idea → Alpha")}</strong></span>
              </div>
            </div>
          </section>

          <section className="border-b border-border py-10 sm:py-14 lg:py-16">
            <Check2GoVisual className="rounded-lg border border-border sm:aspect-[16/7]" />
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-6", "The mandate")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-7", "Full ownership—not a handoff.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{copy("text-8", "Check2Go began as an idea for the U.S. travel market. I turned that idea into a product direction, an executable roadmap, a team, and a multi-stage development program spanning the website and mobile application.")}</p>
              <p>{copy("text-9", "My role combined product leadership with hands-on execution: defining what to build, assembling and developing the team, coordinating design and engineering, approving customer-facing work, and staying directly involved through testing, analytics, localization, and alpha delivery.")}</p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <h2 className="font-display text-3xl font-medium tracking-tight">{copy("text-10", "0→1, end to end")}</h2>
              <p className="max-w-2xl text-muted-foreground">{copy("text-11", "One continuous line of ownership across product, people, delivery, market, and funding.")}</p>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-5">
              {ownership.map(([number, title, text]) => (
                <li key={number} className="min-h-60 bg-surface p-5">
                  <span className="font-mono text-[10px] text-accent">{number}</span>
                  <h3 className="mt-12 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-12", "Scope")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-13", "From product decisions to delivery details.")}</h2>
            </div>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
              {delivery.map((item) => <div key={item} className="min-h-24 bg-background p-4 text-sm leading-snug text-muted-foreground">{item}</div>)}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-14", "Applied education")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-15", "Startup Mastery")}</h2>
            </div>
            <div className="max-w-3xl">
              <p className="font-display text-xl leading-snug">{copy("text-16", "Innovation Professional Certificate")}</p>
              <p className="mt-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">{copy("text-17", "MAOF · Ministry of Economy and Industry of Israel")}</p>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">{copy("text-18", "I completed the program to deepen the startup practice applied to Check2Go: business modeling, product-market fit, go-to-market strategy, legal foundations, investor readiness, mentoring, and scaling. The curriculum combined online learning with in-person mentoring and peer collaboration.")}</p>
            </div>
          </section>

          <section className="py-20 text-center sm:py-28">
            <p className="mx-auto max-w-5xl font-display text-4xl font-medium leading-tight tracking-[-0.035em] sm:text-6xl">{copy("text-19", "From a blank page to a product ready to be tested, pitched, and scaled.")}<br /><span className="text-accent">{copy("text-20", "That was the job.")}</span></p>
          </section>
          {editorial?.body && <section className="border-t border-border py-14 whitespace-pre-wrap"><h2 className="font-display text-2xl">Case study update</h2><p>{editorial.body}</p></section>}
        </article>
      </div>
    </main>
  );
}

export async function generateMetadata(){return metadataForPath("/work/check2go");}

export const dynamic="force-dynamic";
