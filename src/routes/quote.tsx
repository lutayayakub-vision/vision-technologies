import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Globe2, ShieldCheck } from "lucide-react";
import { QuoteForm } from "@/components/quote-form";
import { deviceTypes } from "@/lib/site-content";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/quote")({
  validateSearch: (search: Record<string, unknown>): { device?: string } => typeof search["device"] === "string" ? { device: search["device"] } : {},
  head: () => pageMeta("Get a Free Repair Quote", "Request a repair quote for Uganda walk-in or international mail-in service. Choose your device, issue, region and preferred currency."),
  component: QuotePage,
});
function QuotePage() {
  const { device } = Route.useSearch();
  const initialDevice = deviceTypes.find(item => item === device) ?? deviceTypes[0];
  return <main className="relative z-10 mx-auto grid w-[min(1200px,calc(100%-2rem))] items-start gap-10 py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
    <section className="lg:sticky lg:top-32"><span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">One clear next step</span><h1 className="mt-5 font-display text-4xl font-bold leading-tight md:text-6xl">A repair quote, <span className="text-gradient">built around you.</span></h1><p className="mt-6 text-lg leading-8 text-muted-foreground">Tell us what happened. We will use your device details, region and currency preference to confirm the right repair path before work begins.</p><div className="mt-8 grid gap-4">{[{ icon: Globe2, text: "Uganda walk-in & international mail-in" }, { icon: Check, text: "USD default, with major currencies supported" }, { icon: ShieldCheck, text: "Timing and repair coverage confirmed in your quote" }].map(({icon: Icon, text}) => <div key={text} className="glass flex items-center gap-4 rounded-2xl p-5"><Icon className="h-5 w-5 shrink-0 text-primary" /><span className="text-sm font-medium">{text}</span></div>)}</div><Link to="/global-process" className="mt-8 inline-block font-semibold text-primary">How the repair process works →</Link></section>
    <section className="glass-showcase rounded-[2rem] p-6 sm:p-8"><QuoteForm key={initialDevice} initialDevice={initialDevice} mode="page" /></section>
  </main>;
}
