import { Link } from "@tanstack/react-router";
import { ArrowRight, CircuitBoard, Clock3, Laptop, PackageCheck, ShieldCheck, Smartphone } from "lucide-react";
import { TiltCard } from "@/components/tilt-card";
import type { DeviceType, Service } from "@/lib/site-content";

const serviceIcons = {
  phone: Smartphone,
  laptop: Laptop,
  circuit: CircuitBoard,
  shipping: PackageCheck,
};

export function ServiceCard({ service, onQuote }: { service: Service; onQuote?: (device: DeviceType) => void }) {
  const Icon = serviceIcons[service.icon];

  return (
    <TiltCard className="h-full">
      <div className="flex h-full flex-col p-7">
        <div className="bg-brand grid h-14 w-14 place-items-center rounded-2xl text-primary-foreground shadow-lg shadow-primary/20">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-display text-xl font-bold">{service.title}</h3>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.text}</p>
        <div className="mt-6 space-y-3 text-xs font-medium">
          <div className="flex items-start gap-2"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><span>{service.turnaround}</span></div>
          <div className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" /><span>{service.warranty}</span></div>
        </div>
        <div className="mt-auto grid gap-3 pt-7">
          <Link
            to="/services/$serviceSlug"
            params={{ serviceSlug: service.slug }}
            className="bg-brand action-sheen flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            <span className="relative z-10">Explore this service</span><ArrowRight className="relative z-10 h-4 w-4" aria-hidden="true" />
          </Link>
          {onQuote ? (
            <button
              type="button"
              onClick={() => onQuote(service.device)}
              className="glass action-sheen flex w-full items-center justify-center rounded-full px-4 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
            >
              <span className="relative z-10">Quick quote</span>
            </button>
          ) : (
            <Link to="/quote" search={{ device: service.device }} className="glass action-sheen flex w-full items-center justify-center rounded-full px-4 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5">
              <span className="relative z-10">Request this repair</span>
            </Link>
          )}
        </div>
      </div>
    </TiltCard>
  );
}
