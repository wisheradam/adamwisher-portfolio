import { caseStudyCopy } from "@/lib/admin/case-study-copy";
import { publishedCaseStudy } from "@/lib/admin/publication";
import { metadataForPath } from "@/lib/seo/public-pages";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";


export default async function PrescriptionMedicationMarketplacePage() {
  const editorial = await publishedCaseStudy("prescription-medication-marketplace");
  const copy = caseStudyCopy(editorial?.details);
  const researchSignals = [
    ["55%", copy("text-100", "Forgot to buy medication on time")],
    ["50%", copy("text-101", "Had difficulty comparing prices")],
    ["30%", copy("text-102", "Encountered out-of-stock medication")],
    ["60%", copy("text-103", "Ranked complete availability as a key service factor")],
    ["45%", copy("text-104", "Considered delivery speed an important factor")],
    ["~25%", copy("text-105", "Had been offered an alternative medication")],
  ];

  const audiences = [
    ["01", copy("text-106", "Chronic patients"), copy("text-107", "Need reliable repeat access to the same prescribed medication without interrupting therapy.")],
    ["02", copy("text-108", "Busy professionals"), copy("text-109", "Want to avoid visiting multiple pharmacies and reduce the time spent completing a prescription purchase.")],
    ["03", copy("text-110", "Parents & caregivers"), copy("text-111", "Manage prescriptions and purchases for children, older relatives, or several family members.")],
    ["04", copy("text-112", "Limited-mobility users"), copy("text-113", "Need a safe and predictable way to receive medication without a physically difficult pharmacy visit.")],
  ];

  const jobs = [
    [copy("text-114", "When a doctor prescribes medication"), copy("text-115", "I want to verify the prescription and order online so I do not need to search across multiple pharmacies.")],
    [copy("text-116", "When a regular medication is running out"), copy("text-117", "I want to see availability and delivery timing quickly so I can avoid interrupting treatment.")],
    [copy("text-118", "When I buy medication for a relative"), copy("text-119", "I want to place the order remotely so I can manage care without an additional trip.")],
  ];

  const capabilities = [
    copy("text-120", "Search by medication, active ingredient, and dosage"),
    copy("text-121", "Real-time availability and price visibility"),
    copy("text-122", "Prescription upload and verification"),
    copy("text-123", "Delivery or pickup selection"),
    copy("text-124", "Online payment and order tracking"),
    copy("text-125", "Secure recipient verification"),
    copy("text-126", "Alternative-medication approval flow"),
    copy("text-127", "Family profiles and recipient management"),
    copy("text-128", "Prescription and order history"),
    copy("text-129", "Reminders and one-click repeat ordering"),
  ];

  const phases = [
    ["01", copy("text-130", "Concierge MVP"), copy("text-131", "Validate demand"), copy("text-132", "Registration, consent, search, price and availability, prescription upload, manual verification, checkout, payment, delivery/pickup, and feedback.")],
    ["02", copy("text-133", "MLP"), copy("text-134", "Build retention"), copy("text-135", "Personal account, richer search, prescription history, order history, repeat order, family profiles, reminders, notifications, and support.")],
    ["03", copy("text-136", "Target product"), copy("text-137", "Automate & scale"), copy("text-138", "Prescription-system integrations, pharmacy inventory integrations, OCR, automated verification, live comparison, tracking, loyalty, personalization, and AI assistance.")],
  ];

  const economics = [
    ["~8,992", copy("text-139", "Modeled LTV")],
    ["~1,229", copy("text-140", "Average modeled ARPU")],
    ["~2,857–4,357", copy("text-141", "Modeled CAC range across channels")],
    ["106–215%", copy("text-142", "Modeled ROI range across channels")],
  ];

  const riskGroups = [
    [copy("text-143", "Medical & personal data"), copy("text-144", "Encryption, role-based access, consent management, audit logs, and data minimization.")],
    [copy("text-145", "Prescription verification"), copy("text-146", "Manual verification in the MVP, followed by controlled automation and system integration.")],
    [copy("text-147", "Wrong recipient"), copy("text-148", "Identity controls, authorized recipients, and secure handover verification.")],
    [copy("text-149", "Fulfillment"), copy("text-150", "Double-checks, packaging controls, temperature handling, tracking, and staff procedures.")],
    [copy("text-151", "Regulatory"), copy("text-152", "Licensed partners, legal review, controlled product categories, and compliance checkpoints.")],
    [copy("text-153", "Trust & substitutions"), copy("text-154", "No automatic replacement of prescribed medication; alternatives require explanation and user confirmation.")],
  ];

  const responsibilities = [
    copy("text-155", "Problem framing and product hypothesis"),
    copy("text-156", "Quantitative research and survey design"),
    copy("text-157", "Qualitative interview framework and CustDev plan"),
    copy("text-158", "Audience segmentation, Persona, and JTBD"),
    copy("text-159", "Customer journey and UX flow"),
    copy("text-160", "Market sizing and competitive analysis"),
    copy("text-161", "MVP, MLP, and target-product definition"),
    copy("text-162", "Product analytics, cohort analysis, and retention"),
    copy("text-163", "LTV, CAC, ROI, and monetization modeling"),
    copy("text-164", "A/B and HADI experiment design"),
    copy("text-165", "Progressive rollout strategy"),
    copy("text-166", "Risk, compliance, and secure-delivery thinking"),
    copy("text-167", "Go-to-market, roadmap, and scaling strategy"),
  ];


  return (
    <main className="min-h-screen">
      <div className="page-shell route-page">
        <SiteHeader />

        <article>
          <section className="grid gap-10 border-b border-border py-16 lg:grid-cols-[1.25fr_0.75fr] lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                Project №6 · Healthcare · Marketplace · NDA
              </p>
              <h1 className="mt-5 max-w-6xl font-display text-5xl font-medium leading-[0.94] tracking-[-0.05em] sm:text-7xl lg:text-8xl">{editorial?.title ?? <>
                Prescription Medication Sales & Delivery in a Marketplace
               </>}</h1>
            </div>
            <div className="flex flex-col justify-end gap-6">
              <div className="rounded-lg border border-border bg-surface p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">Confidential case study</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Company, marketplace, partner, and competitor names are intentionally withheld. Selected implementation details are anonymized because the project is presented under NDA/confidentiality constraints.
                </p>
              </div>
              <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">{editorial?.summary ?? 'A full-cycle healthcare product concept for turning prescription search, verification, checkout, delivery, and repeat medication management into one digital journey.'}</p>
              <div className="grid grid-cols-2 gap-4 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <span>
                  {copy("text-1", "Role")}
                  <br />
                  <strong className="mt-1 block font-normal text-foreground">{copy("text-2", "Product Manager · End-to-end ownership")}</strong>
                </span>
                <span>
                  {copy("text-3", "Case type")}
                  <br />
                  <strong className="mt-1 block font-normal text-foreground">{copy("text-4", "Research · Validation · Launch design")}</strong>
                </span>
              </div>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-5", "The challenge")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">
                {copy("text-6", "Prescription commerce is not a standard e-commerce transaction.")}
              </h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>
                {copy("text-7", "A user must find the exact medication, understand real availability, confirm the prescription, verify dosage and product details, select fulfillment, protect sensitive data, receive the order safely, and repeat the process when treatment continues.")}
              </p>
              <p>
                {copy("text-8", "The opportunity was to remove fragmentation and design one controlled journey:")} <strong className="font-medium text-foreground">{copy("text-9", "prescription → verification → search → comparison → checkout → delivery → repeat purchase.")}</strong>
              </p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-10", "Quantitative research")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-11", "Start with behavior, not features.")}</h2>
              </div>
              <div className="max-w-2xl space-y-3 text-muted-foreground">
                <p>
                  {copy("text-12", "I ran an exploratory online survey with")} <strong className="font-medium text-foreground">{copy("text-13", "20 respondents")}</strong> {copy("text-14", "who had experience buying medication and using digital services.")}
                </p>
                <p className="text-sm">
                  {copy("text-15", "The sample was used for directional discovery and hypothesis generation—not as a statistically representative market study.")}
                </p>
              </div>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {researchSignals.map(([metric, insight]) => (
                <div key={metric + insight} className="min-h-44 bg-surface p-6">
                  <p className="font-display text-4xl font-medium tracking-tight text-accent">{metric}</p>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{insight}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-16", "Family medication management")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-17", "The buyer is often managing care for someone else.")}</h2>
            </div>
            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-surface p-6">
                  <p className="font-display text-4xl font-medium text-accent">~63%</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy("text-18", "of respondents had children under 18.")}</p>
                </div>
                <div className="rounded-lg border border-border bg-surface p-6">
                  <p className="font-display text-4xl font-medium text-accent">~42%</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy("text-19", "bought medication for older relatives.")}</p>
                </div>
              </div>
              <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {copy("text-20", "This research signal expanded the concept from a one-person purchase flow into a medication-management system with family profiles, authorized recipients, prescription history, reminders, and fast repeat ordering.")}
              </p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-21", "Core audiences")}</p>
              <h2 className="mt-4 max-w-3xl font-display text-3xl font-medium tracking-tight">{copy("text-22", "Four recurring contexts shaped the product.")}</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {audiences.map(([number, title, text]) => (
                <div key={number} className="min-h-64 bg-background p-5">
                  <span className="font-mono text-[10px] text-accent">{number}</span>
                  <h3 className="mt-10 font-display text-xl font-medium">{title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-23", "Jobs-to-be-Done")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-24", "Translate demographics into real jobs.")}</h2>
            </div>
            <div className="space-y-px overflow-hidden rounded-lg border border-border bg-border">
              {jobs.map(([context, job], index) => (
                <div key={context} className="grid gap-4 bg-surface p-5 sm:grid-cols-[52px_1fr]">
                  <span className="font-mono text-[10px] text-accent">0{index + 1}</span>
                  <div>
                    <h3 className="font-display text-lg font-medium">{context}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{job}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-25", "Qualitative research")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-26", "A research plan built around past behavior.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">
                {copy("text-27", "I designed a 3–6 user interview program for people with previous online medication or delivery experience. The guide followed the real journey: context → search → prescription → selection → checkout → payment → waiting → receiving → problems → repeat order.")}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[copy("text-28", "Prescription friction"), copy("text-29", "Trust & privacy"), copy("text-30", "Delivery uncertainty"), copy("text-31", "Errors & substitutions"), copy("text-32", "Human support"), copy("text-33", "Repeat purchase"), copy("text-34", "Family scenarios"), copy("text-35", "Status transparency")].map((item) => (
                <div key={item} className="rounded-lg border border-border bg-surface p-4 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                  {item}
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-36", "Market sizing")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-37", "Model the opportunity before building it.")}</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
              <div className="bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{copy("text-38", "TAM")}</span>
                <p className="mt-8 font-display text-3xl font-medium">{copy("text-39", "~80.5B")}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy("text-40", "Modeled annual medication market for the broad target urban audience.")}</p>
              </div>
              <div className="bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{copy("text-41", "SAM")}</span>
                <p className="mt-8 font-display text-3xl font-medium">{copy("text-42", "~16.6B")}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy("text-43", "Modeled serviceable market based on online purchasing penetration.")}</p>
              </div>
              <div className="bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{copy("text-44", "SOM")}</span>
                <p className="mt-8 font-display text-3xl font-medium">{copy("text-45", "~8.3B")}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy("text-46", "Modeled obtainable scope constrained by product resources and launch assumptions.")}</p>
              </div>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-47", "Product strategy")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-48", "From delivery feature to medication-management experience.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">
                {copy("text-49", "Competitive research showed a gap in connecting prescription verification, live availability, checkout, fulfillment, family management, and repeat purchase in one coherent flow.")}
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {capabilities.map((item, index) => (
                <div key={item} className="flex min-h-24 gap-4 bg-surface p-5">
                  <span className="font-mono text-[10px] text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-50", "MVP → MLP → Scale")}</p>
              <h2 className="mt-4 max-w-4xl font-display text-3xl font-medium tracking-tight">
                {copy("text-51", "Do not automate an unvalidated behavior.")}
              </h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-3">
              {phases.map(([number, title, goal, text]) => (
                <div key={number} className="min-h-80 bg-background p-6">
                  <span className="font-mono text-[10px] text-accent">{number}</span>
                  <h3 className="mt-10 font-display text-2xl font-medium">{title}</h3>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-accent">{goal}</p>
                  <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
            <p className="mt-7 max-w-4xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {copy("text-52", "The Concierge MVP deliberately kept prescription verification manual. The first goal was to prove that users would trust the marketplace with the prescription journey before investing in expensive healthcare integrations and automation.")}
            </p>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-53", "Secure handover")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-54", "The last meter is part of the product.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>
                {copy("text-55", "Prescription delivery introduced a recipient-verification problem that does not exist in normal marketplace fulfillment. The concept therefore included a secure handover layer such as QR-based verification or another approved identity-control mechanism.")}
              </p>
              <p>
                {copy("text-56", "Alternative medications were also treated as a trust-sensitive flow: the system could explain and propose an alternative, but not silently replace the medication prescribed by the clinician.")}
              </p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-57", "Product analytics")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-58", "Connect user behavior to business viability.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">
                {copy("text-59", "I used a learning dataset to work through cohort retention, ARPU, LTV, CAC, and ROI. These values are modeled analytical outputs, not claimed production results.")}
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {economics.map(([value, label]) => (
                <div key={label} className="min-h-44 bg-surface p-6">
                  <p className="font-display text-3xl font-medium tracking-tight text-accent">{value}</p>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-60", "Experimentation")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-61", "Use small tests to protect large investments.")}</h2>
            </div>
            <div>
              <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {copy("text-62", "I designed a HADI / A-B experiment model to validate expensive functionality with a limited audience before full development. In one modeled scenario, a small experiment represented roughly 5% of full development cost while protecting against a materially larger downside if the hypothesis was wrong.")}
              </p>
              <div className="mt-7 overflow-hidden rounded-lg border border-border bg-surface p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">{copy("text-63", "Progressive rollout")}</p>
                <p className="mt-5 font-display text-3xl font-medium tracking-tight sm:text-4xl">10% → 30% → 50% → 70% → 99% → 100%</p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy("text-64", "Monitor conversion, revenue behavior, errors, and user feedback at every stage before expanding exposure.")}</p>
              </div>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-65", "Business model")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-66", "Transaction revenue first. Retention economics second.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">
                {copy("text-67", "The modeled monetization layer combined a transaction commission with an optional subscription layer for frequent users. Subscription benefits focused on delivery, reminders, recurring orders, and loyalty rather than replacing transaction revenue.")}
              </p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-border bg-surface p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">{copy("text-68", "Year 1 modeled GMV")}</p>
                <p className="mt-6 font-display text-4xl font-medium">{copy("text-69", "~16.55M")}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy("text-70", "Based on modeled traffic × conversion × average order value.")}</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">{copy("text-71", "3-year modeled GMV")}</p>
                <p className="mt-6 font-display text-4xl font-medium">{copy("text-72", "~57.7M")}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy("text-73", "A planning model for evaluating scale, not a production revenue claim.")}</p>
              </div>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-74", "Risk management")}</p>
              <h2 className="mt-4 max-w-4xl font-display text-3xl font-medium tracking-tight">
                {copy("text-75", "Healthcare trust depends on what happens when something goes wrong.")}
              </h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {riskGroups.map(([title, text]) => (
                <div key={title} className="min-h-60 bg-background p-6">
                  <h3 className="font-display text-xl font-medium">{title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-76", "Go-to-market")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-77", "Use existing intent before buying new traffic.")}</h2>
            </div>
            <div className="max-w-3xl space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>
                {copy("text-78", "Because the product lived inside an existing marketplace ecosystem, the launch strategy emphasized internal discovery points: search, relevant category surfaces, contextual banners, account recommendations, push notifications, and loyalty.")}
              </p>
              <p>
                {copy("text-79", "The key principle was to surface prescription delivery when medication intent already existed instead of treating the feature as a generic awareness campaign.")}
              </p>
            </div>
          </section>

          <section className="border-b border-border py-14 lg:py-20">
            <div className="mb-10 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-80", "Roadmap")}</p>
                <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-81", "Manual validation → retention → automation.")}</h2>
              </div>
              <p className="max-w-2xl text-muted-foreground">{copy("text-82", "The roadmap intentionally postponed complex infrastructure until after the core user behavior was validated.")}</p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-3">
              <div className="bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">{copy("text-83", "Months 1–3")}</span>
                <h3 className="mt-8 font-display text-xl font-medium">{copy("text-84", "Concierge MVP")}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy("text-85", "Validate prescription trust, ordering behavior, and operational feasibility.")}</p>
              </div>
              <div className="bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">{copy("text-86", "Months 4–6")}</span>
                <h3 className="mt-8 font-display text-xl font-medium">{copy("text-87", "MLP")}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy("text-88", "Strengthen repeat use through account history, family profiles, reminders, and support.")}</p>
              </div>
              <div className="bg-surface p-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent">{copy("text-89", "Months 7–9")}</span>
                <h3 className="mt-8 font-display text-xl font-medium">{copy("text-90", "Target product")}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{copy("text-91", "Automate prescription and inventory flows, add live comparison, personalization, and AI support.")}</p>
              </div>
            </div>
          </section>

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-92", "My contribution")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-93", "Full-cycle product work.")}</h2>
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

          <section className="grid gap-10 border-b border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:py-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{copy("text-94", "Case integrity")}</p>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">{copy("text-95", "What this case does—and does not—claim.")}</h2>
            </div>
            <div className="max-w-3xl space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                {copy("text-96", "This project represents product research, validation, strategy, launch design, analytics practice, and business modeling for a regulated marketplace category.")}
              </p>
              <p>
                {copy("text-97", "Survey findings are real research outputs from the project. Financial, cohort, LTV/CAC, ROI, experiment, and GMV figures are modeling exercises used to support product decisions. A production launch of a prescription-medication marketplace is not claimed as an outcome.")}
              </p>
            </div>
          </section>

          <section className="py-20 text-center sm:py-28">
            <p className="mx-auto max-w-5xl font-display text-4xl font-medium leading-tight tracking-[-0.035em] sm:text-6xl">
              {copy("text-98", "Validate trust before automating complexity.")}
              <br />
              <span className="text-accent">{copy("text-99", "Research first. Concierge MVP next. Scale only after evidence.")}</span>
            </p>
          </section>
          {editorial?.body && <section className="border-t border-border py-14 whitespace-pre-wrap"><h2 className="font-display text-2xl">Case study update</h2><p>{editorial.body}</p></section>}
        </article>
      </div>
    </main>
  );
}

export async function generateMetadata(){return metadataForPath("/work/prescription-medication-marketplace");}

export const dynamic="force-dynamic";
