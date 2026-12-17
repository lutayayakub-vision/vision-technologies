import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import phone from "../assets/phone.png.asset.json";
import laptop from "../assets/laptop.png.asset.json";
import bench from "../assets/bench.png.asset.json";
import { ArrowRight, Check, CircuitBoard, Clock3, Laptop, PackageCheck, PackageOpen, ShieldCheck, ShoppingBag, Smartphone } from "lucide-react";
import { QuoteDialog } from "@/components/quote-dialog";
import { CinematicPhoto } from "@/components/cinematic-photo";
import { formatProductPrice } from "@/lib/product-pricing";
import { publicProductsQueryOptions } from "@/lib/products";
import {
  navigation,
  processSteps,
  services,
  trustItems,
  type DeviceType,
} from "@/lib/site-content";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicProductsQueryOptions()),
  errorComponent: () => <main className="grid min-h-screen place-items-center bg-background p-6 text-center"><div className="glass max-w-md rounded-3xl p-8"><h1 className="font-display text-2xl font-bold">The website could not be loaded</h1><p className="mt-3 text-sm text-muted-foreground">Refresh the page to try again.</p></div></main>,
  notFoundComponent: () => <main className="grid min-h-screen place-items-center bg-background"><p>Page not found.</p></main>,
  head: () => ({
    meta: [
      { title: "Vision Technologies & Repair — Uganda & Global Device Repair" },
      { name: "description", content: "Uganda-based phone, laptop and PC repair with same-day walk-in, express international mail-in, multi-currency quotes and 90-day warranty coverage." },
      { property: "og:title", content: "Vision Technologies & Repair — Uganda & Global Device Repair" },
      { property: "og:description", content: "Expert device repair in Uganda and for international mail-in customers, with clear timing and multi-currency quotes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function useCursorParallax() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        el.style.setProperty("--mx", x.toFixed(3));
        el.style.setProperty("--my", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return ref;
}

const depth = (n: number, extra = ""): CSSProperties => ({
  transform: `translate3d(calc(var(--mx, 0) * ${n}px), calc(var(--my, 0) * ${n}px), 0) ${extra}`,
  transition: "transform 0.25s ease-out",
});

function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const springX = useSpring(pointerX, { stiffness: 220, damping: 24, mass: 0.5 });
  const springY = useSpring(pointerY, { stiffness: 220, damping: 24, mass: 0.5 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-7, 7]);
  const glow = useMotionTemplate`radial-gradient(26rem circle at ${glowX}% ${glowY}%, color-mix(in oklab, var(--primary) 24%, transparent), transparent 62%)`;

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    pointerX.set(x - 0.5);
    pointerY.set(y - 0.5);
    glowX.set(x * 100);
    glowY.set(y * 100);
  };

  const leave = () => {
    pointerX.set(0);
    pointerY.set(0);
    glowX.set(50);
    glowY.set(50);
  };

  return (
    <motion.div
      onPointerMove={move}
      onPointerLeave={leave}
      whileHover={reduceMotion ? { y: 0 } : { y: -5 }}
      whileTap={reduceMotion ? { scale: 1 } : { scale: 0.99 }}
      style={{
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 900,
        transformStyle: "preserve-3d",
      }}
      className={`glass group relative overflow-hidden rounded-3xl ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
}

type ShowcaseLayerProps = {
  x: MotionValue<number>;
  y: MotionValue<number>;
  depth: number;
  tilt: number;
  idle: boolean;
  className: string;
  children: ReactNode;
  testId: string;
  floatDuration?: number;
  floatDelay?: number;
};

function ShowcaseLayer({
  x,
  y,
  depth,
  tilt,
  idle,
  className,
  children,
  testId,
  floatDuration = 6,
  floatDelay = 0,
}: ShowcaseLayerProps) {
  const reduceMotion = useReducedMotion();
  const layerX = useTransform(x, [-0.5, 0.5], [-depth, depth]);
  const layerY = useTransform(y, [-0.5, 0.5], [-depth, depth]);
  const rotateX = useTransform(y, [-0.5, 0.5], [tilt, -tilt]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-tilt, tilt]);

  return (
    <motion.div
      data-testid={testId}
      className={`absolute ${className}`}
      style={{
        x: reduceMotion ? 0 : layerX,
        y: reduceMotion ? 0 : layerY,
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 1000,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.div
        animate={!reduceMotion && idle ? { y: [0, -9, 0] } : { y: 0 }}
        transition={
          !reduceMotion && idle
            ? { duration: floatDuration, repeat: Infinity, ease: "easeInOut", delay: floatDelay }
            : { duration: 0.35 }
        }
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function HeroSection({ onQuote }: { onQuote: () => void }) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 95, damping: 19, mass: 0.65 });
  const springY = useSpring(pointerY, { stiffness: 95, damping: 19, mass: 0.65 });
  const spotlightX = useTransform(springX, [-0.5, 0.5], ["16%", "84%"]);
  const spotlightY = useTransform(springY, [-0.5, 0.5], ["12%", "88%"]);
  const spotlight = useMotionTemplate`radial-gradient(34rem circle at ${spotlightX} ${spotlightY}, color-mix(in oklab, var(--primary) 17%, transparent), transparent 72%)`;
  const reduceMotion = useReducedMotion();
  const [idle, setIdle] = useState(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  const move = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
    setIdle(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), 1600);
  };

  const leave = () => {
    pointerX.set(0);
    pointerY.set(0);
    setIdle(true);
    if (idleTimer.current) clearTimeout(idleTimer.current);
  };

  return (
    <section
      data-testid="hero-section"
      onPointerMove={move}
      onPointerLeave={leave}
      className="relative mx-auto grid w-[min(1200px,calc(100%-2rem))] items-center gap-10 py-20 lg:grid-cols-2 lg:py-28"
    >
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-10 -z-10 opacity-80"
          style={{ background: spotlight }}
        />
      )}

      <div className="relative z-20">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold shadow-lg shadow-primary/10">
          <span className="h-2 w-2 rounded-full bg-secondary shadow-[0_0_12px_var(--secondary)]" />
          Uganda walk-ins • Global express mail-in
        </span>
        <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          Broken tech? <br />
          <span className="text-gradient">We bring it back to life.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg font-medium text-muted-foreground">
          Based in Uganda, Vision Technologies & Repair fixes phones, laptops and PCs fast — with clear international quotes, insured mail-in options and a warranty on every completed job.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={onQuote}
            className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl shadow-primary/25 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10">Get a free quote</span>
          </button>
          <a
            href="#services"
            className="glass action-sheen rounded-full px-7 py-3.5 font-semibold transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10">Explore services</span>
          </a>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          {[
            ["10k+", "Devices fixed"],
            ["30 min", "Avg. screen fix"],
            ["4.9★", "Customer rating"],
          ].map(([value, label]) => (
            <div
              key={label}
              className="glass action-sheen min-w-28 rounded-2xl px-4 py-3 transition-transform duration-300 hover:-translate-y-1.5 hover:scale-[1.02]"
            >
              <div className="relative z-10 font-display text-2xl font-bold text-gradient">{value}</div>
              <div className="relative z-10 text-xs font-medium text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative h-[500px] sm:h-[600px]" style={{ perspective: "1200px" }}>
        <ShowcaseLayer
          x={springX}
          y={springY}
          depth={34}
          tilt={5}
          idle={idle}
          testId="laptop-showcase"
          className="right-0 top-0 z-10 w-[66%] sm:w-[62%] lg:w-[70%]"
          floatDuration={7}
        >
          <div className="relative">
            <div aria-hidden="true" className="absolute -inset-8 rounded-full bg-primary/25 blur-3xl" />
            <div className="glass-showcase relative rounded-[2rem] p-3">
              <div className="flex items-center justify-between px-2 pb-3 pt-1 text-xs font-semibold">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" /> Laptop repair
                </span>
                <span className="text-muted-foreground">01</span>
              </div>
              <div className="overflow-hidden rounded-[1.35rem] border border-glass-highlight bg-glass">
                <CinematicPhoto
                  src={laptop.url}
                  alt="Laptop with glowing circuits"
                  fetchPriority="high"
                  width={1254}
                  height={1254}
                  className="aspect-square w-full object-cover"
                />
              </div>
              <div className="px-2 pb-1 pt-3 text-xs font-medium text-muted-foreground">Diagnose. Repair. Restore.</div>
            </div>
          </div>
        </ShowcaseLayer>

        <ShowcaseLayer
          x={springX}
          y={springY}
          depth={-48}
          tilt={7}
          idle={idle}
          testId="phone-showcase"
          className="bottom-0 left-0 z-20 w-[43%]"
          floatDuration={6}
          floatDelay={-2}
        >
          <div className="relative">
            <div aria-hidden="true" className="absolute -inset-7 rounded-full bg-secondary/25 blur-3xl" />
            <div className="glass-showcase relative rounded-[1.75rem] p-2.5">
              <div className="flex items-center gap-2 px-1.5 pb-2.5 pt-1 text-[0.7rem] font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary" /> Phone repair
              </div>
              <div className="overflow-hidden rounded-[1.15rem] border border-glass-highlight bg-glass">
                <CinematicPhoto
                  src={phone.url}
                  alt="Smartphone being repaired"
                  fetchPriority="high"
                  width={1145}
                  height={1374}
                  className="aspect-[1145/1374] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </ShowcaseLayer>

        <ShowcaseLayer
          x={springX}
          y={springY}
          depth={62}
          tilt={10}
          idle={idle}
          testId="repair-status-pill"
          className="left-[38%] top-[46%] z-30"
          floatDuration={5}
          floatDelay={-1}
        >
          <div className="glass-showcase rounded-2xl px-4 py-3 whitespace-nowrap">
            <div className="text-xs font-medium text-muted-foreground">Repair status</div>
            <div className="font-display font-bold">Screen replaced <span className="text-primary">✓</span></div>
          </div>
        </ShowcaseLayer>

        <ShowcaseLayer
          x={springX}
          y={springY}
          depth={-26}
          tilt={8}
          idle={idle}
          testId="warranty-pill"
          className="bottom-8 right-1 z-30"
          floatDuration={6.5}
          floatDelay={-3}
        >
          <div className="glass-showcase rounded-2xl px-4 py-3 whitespace-nowrap">
            <div className="text-xs font-medium text-muted-foreground">Warranty</div>
            <div className="font-display font-bold text-gradient">90 days</div>
          </div>
        </ShowcaseLayer>
      </div>
    </section>
  );
}

const serviceIcons = {
  phone: Smartphone,
  laptop: Laptop,
  circuit: CircuitBoard,
  shipping: PackageCheck,
};

function ProductsSection() {
  const { data: products } = useSuspenseQuery(publicProductsQueryOptions());

  return (
    <section id="shop" className="mx-auto w-[min(1200px,calc(100%-2rem))] scroll-mt-36 py-20">
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Vision product collection</span>
      <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Tech you can <span className="text-gradient">make yours.</span></h2>
      <p className="mt-4 max-w-2xl text-muted-foreground">Explore products selected by the Vision team. Contact the shop directly to confirm availability, pricing and delivery.</p>
      {products.length === 0 ? (
        <div className="glass mt-12 rounded-3xl p-10 text-center"><PackageOpen className="mx-auto h-10 w-10 text-primary" /><h3 className="mt-4 font-display text-xl font-bold">New products are being prepared</h3><p className="mt-2 text-sm text-muted-foreground">Check back soon or send a repair quote request today.</p></div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <TiltCard key={product.id} className="h-full">
              <div className="flex h-full flex-col p-4">
                <div className="relative overflow-hidden rounded-2xl bg-primary/10">
                  {product.imageUrl ? <CinematicPhoto src={product.imageUrl} alt={product.name} loading="lazy" width={640} height={480} className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center"><ShoppingBag className="h-12 w-12 text-primary" /></div>}
                  <span className="glass-showcase absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold">{product.category}</span>
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <div className="flex items-start justify-between gap-3"><h3 className="font-display text-xl font-bold">{product.name}</h3><span className="shrink-0 font-display text-lg font-bold text-gradient">{formatProductPrice(product.priceCents, product.currency)}</span></div>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{product.description || "Contact the team for full product details."}</p>
                  <div className="mt-auto pt-5">
                    <p className="mb-3 text-xs font-semibold text-primary">{product.inStock ? "In stock" : "Ask about availability"}</p>
                    <a href="#shop-contact" className="glass action-sheen flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"><span className="relative z-10">Contact the shop</span><ArrowRight className="relative z-10 h-4 w-4" /></a>
                  </div>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </section>
  );
}

function Index() {
  const scene = useCursorParallax();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteDevice, setQuoteDevice] = useState<DeviceType>("Smartphone & Tablet");
  const openQuote = (device: DeviceType = "Smartphone & Tablet") => {
    setQuoteDevice(device);
    setQuoteOpen(true);
  };

  return (
    <div ref={scene} className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* animated color blobs */}
      <div className="pointer-events-none fixed inset-0 -z-0">
        <div style={depth(-40)} className="absolute -left-32 top-0 h-[32rem] w-[32rem]">
          <div className="animate-blob h-full w-full rounded-full bg-primary opacity-40 blur-3xl" />
        </div>
        <div style={depth(50)} className="absolute right-0 top-40 h-[28rem] w-[28rem]">
          <div className="animate-blob h-full w-full rounded-full bg-secondary opacity-35 blur-3xl" style={{ animationDelay: "-5s" }} />
        </div>
        <div style={depth(-30)} className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem]">
          <div className="animate-blob h-full w-full rounded-full bg-accent opacity-50 blur-3xl" style={{ animationDelay: "-9s" }} />
        </div>
      </div>

      <header className="sticky top-2 z-50 mx-auto mt-3 w-[min(1200px,calc(100%-2rem))] md:top-4">
        <nav aria-label="Main navigation" className="glass flex flex-wrap items-center justify-between gap-x-4 rounded-[1.75rem] px-4 py-3 md:rounded-full md:px-5">
          <a href="#top" className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="bg-brand grid h-9 w-9 place-items-center rounded-full text-primary-foreground">V</span>
            <span className="hidden sm:inline">Vision <span className="text-gradient">Tech & Repair</span></span>
          </a>
          <div className="order-3 flex w-full flex-wrap justify-center gap-x-5 gap-y-2 border-t border-glass-highlight/70 pt-3 text-xs font-semibold text-muted-foreground md:order-2 md:w-auto md:gap-7 md:border-0 md:pt-0 md:text-sm">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} className="transition-colors hover:text-foreground">{item.label}</a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => openQuote()}
            className="bg-brand action-sheen order-2 rounded-full px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5 md:order-3"
          >
            <span className="relative z-10">Free quote</span>
          </button>
        </nav>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero */}
        <HeroSection onQuote={() => openQuote()} />

        {/* Services */}
        <section id="services" className="mx-auto scroll-mt-36 w-[min(1200px,calc(100%-2rem))] py-20">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">International repair services</span>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Expert care, <span className="text-gradient">wherever you are.</span></h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">Walk in for same-day help where available, or choose our express mail-in path. Every card shows the expected timing and coverage before you request a quote.</p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service) => {
              const Icon = serviceIcons[service.icon];
              return (
                <TiltCard key={service.title} className="h-full">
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
                    <button
                      type="button"
                      onClick={() => openQuote(service.device)}
                      className="glass action-sheen mt-7 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
                    >
                      <span className="relative z-10">Quick quote</span><ArrowRight className="relative z-10 h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </section>

        <ProductsSection />
        <section id="shop-contact" className="mx-auto w-[min(1200px,calc(100%-2rem))] scroll-mt-36 pb-12">
          <div className="glass-showcase rounded-3xl p-8">
            <h2 className="font-display text-2xl font-bold">Contact the shop</h2>
            <p className="mt-3 text-muted-foreground">Vision Technologies & Repair is based in Uganda. Phone, WhatsApp and email details will be added here soon. Purchases are arranged directly with the Vision team; no payment is taken on this website.</p>
          </div>
        </section>

        {/* Global process */}
        <section id="global-process" className="mx-auto grid w-[min(1200px,calc(100%-2rem))] scroll-mt-36 items-center gap-12 py-20 lg:grid-cols-2">
          <TiltCard className="p-3">
            <div className="relative overflow-hidden rounded-2xl">
              <CinematicPhoto src={bench.url} alt="Technician repairing a phone motherboard" loading="lazy" width={1200} height={800} className="aspect-[3/2] w-full object-cover" />
              <div className="glass-showcase absolute bottom-4 left-4 right-4 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-sm font-bold"><PackageCheck className="h-5 w-5 text-primary" aria-hidden="true" /> Global Express & Walk-In Service</div>
                <p className="mt-1 text-xs text-muted-foreground">24–72h express courier turnaround alongside same-day walk-in where available.</p>
              </div>
            </div>
          </TiltCard>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Global trust, step by step</span>
            <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">From your hands to ours, <span className="text-gradient">and safely back.</span></h2>
            <div className="mt-10 grid gap-4">
              {processSteps.map((step) => (
                <div key={step.n} className="glass grid grid-cols-[auto_minmax(0,1fr)] gap-5 rounded-2xl p-5 transition-transform duration-300 hover:translate-x-1.5">
                  <span className="font-display text-2xl font-bold text-gradient">{step.n}</span>
                  <div className="min-w-0">
                    <div className="font-semibold">{step.title}</div>
                    <div className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Warranty & trust */}
        <section id="warranty-trust" className="mx-auto w-[min(1200px,calc(100%-2rem))] scroll-mt-36 py-16">
          <div className="glass-showcase rounded-[2.5rem] p-6 md:p-10">
            <div className="grid gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Warranty & trust</span>
                <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Clear terms. Global thinking. <span className="text-gradient">No guesswork.</span></h2>
              </div>
              <p className="text-sm leading-6 text-muted-foreground md:text-base">Your quote identifies the service region, currency, turnaround and repair coverage before you commit. International mail-in availability is confirmed for your location during booking.</p>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {trustItems.map((item, index) => {
                const icons = [ShieldCheck, PackageCheck, Check];
                const Icon = icons[index] ?? Check;
                return (
                  <div key={item.title} className="glass rounded-3xl p-6">
                    <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    <h3 className="mt-4 font-display text-lg font-bold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quote CTA */}
        <section id="quote" className="mx-auto w-[min(1200px,calc(100%-2rem))] scroll-mt-36 py-20">
          <div className="bg-brand relative overflow-hidden rounded-[2.5rem] p-10 text-primary-foreground md:p-16">
            <div style={depth(30)} className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-background/20 blur-2xl" />
            <span className="relative inline-flex rounded-full border border-primary-foreground/50 bg-background/15 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] backdrop-blur-md">Multi-currency • USD ($) default</span>
            <h2 className="relative mt-5 max-w-3xl font-display text-4xl font-bold md:text-6xl">One repair quote. Built around your world.</h2>
            <p className="relative mt-4 max-w-xl text-lg opacity-90">Choose your device, issue, service region and preferred currency. Your request goes directly to the repair team for a clear next step.</p>
            <div className="relative mt-8 flex flex-wrap gap-4">
              <button type="button" onClick={() => openQuote()} className="action-sheen rounded-full bg-background px-7 py-3.5 font-semibold text-foreground shadow-xl transition-transform hover:-translate-y-1">
                <span className="relative z-10">Start my free quote</span>
              </button>
              <a href="#global-process" className="action-sheen rounded-full border border-primary-foreground/60 bg-background/15 px-7 py-3.5 font-semibold backdrop-blur-md transition-transform hover:-translate-y-1">
                <span className="relative z-10">See the global process</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="glass relative z-10 mx-auto mb-6 flex w-[min(1200px,calc(100%-2rem))] flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-[1.75rem] px-6 py-5 text-center text-sm text-muted-foreground md:rounded-full">
        <span>© {new Date().getFullYear()} Vision Technologies & Repair. All rights reserved.</span>
        <Link to="/products/manage" className="font-semibold text-primary transition-colors hover:text-foreground">Product manager</Link>
      </footer>
      <QuoteDialog open={quoteOpen} onOpenChange={setQuoteOpen} initialDevice={quoteDevice} />
    </div>
  );
}
