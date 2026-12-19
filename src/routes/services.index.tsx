import { createFileRoute, Link } from "@tanstack/react-router";
import { Smartphone, Laptop, CircuitBoard, PackageCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ServiceCard } from "@/components/service-card";
import { services } from "@/lib/site-content";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/services/")({
  head: () => pageMeta("Repair Services", "Phone, laptop, PC and board-level repair in Uganda, plus international mail-in diagnostics."),
  component: ServicesPage,
});
function ServicesPage() {
  const icons = [Smartphone, Laptop, CircuitBoard, PackageCheck];
  return <main className="relative z-10">
    <PageHero eyebrow="Choose your repair path" title={<>Expert care for <span className="text-gradient">every layer of tech.</span></>} description="From the screen in your hand to the circuits inside it, explore a repair path designed for your device. Walk in in Uganda or ask about international mail-in service." actions={<Link to="/quote" className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground">Get a free quote</Link>}>
      <div className="glass-showcase grid grid-cols-2 gap-4 rounded-[2.5rem] p-6 md:p-8">{services.map((service, index) => { const Icon = icons[index] ?? Smartphone; return <Link key={service.slug} to="/services/$serviceSlug" params={{ serviceSlug: service.slug }} className="glass rounded-3xl p-5 transition-transform hover:-translate-y-1"><Icon className="h-10 w-10 text-primary" /><p className="mt-5 font-display text-lg font-bold">{service.shortTitle}</p><span className="mt-2 block text-xs text-muted-foreground">Explore repair options →</span></Link>; })}</div>
    </PageHero>
    <section className="mx-auto w-[min(1200px,calc(100%-2rem))] pb-24"><h2 className="font-display text-3xl font-bold">Find the right service</h2><div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{services.map(service => <ServiceCard key={service.slug} service={service} />)}</div></section>
  </main>;
}
