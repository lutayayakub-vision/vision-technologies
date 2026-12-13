import { createFileRoute } from "@tanstack/react-router";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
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

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vision Technologies & Repair — Phone, Laptop & PC Repair" },
      { name: "description", content: "Fast, expert repair for phones, laptops and PCs. Same-day fixes, genuine parts, warranty on every job." },
      { property: "og:title", content: "Vision Technologies & Repair" },
      { property: "og:description", content: "Fast, expert repair for phones, laptops and PCs." },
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
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 12}deg) rotateY(${(x - 0.5) * 12}deg) translateY(-4px)`;
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      className={`glass group relative overflow-hidden rounded-3xl transition-transform duration-200 ease-out ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: "radial-gradient(400px circle at var(--gx) var(--gy), color-mix(in oklab, var(--primary) 25%, transparent), transparent 60%)" }}
      />
      <div className="relative">{children}</div>
    </div>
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

function HeroSection() {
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
          Same-day repairs available
        </span>
        <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          Broken tech? <br />
          <span className="text-gradient">We bring it back to life.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg font-medium text-muted-foreground">
          Vision Technologies & Repair fixes phones, laptops and PCs fast — with genuine parts, honest prices and a warranty on every job.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href="#contact"
            className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl shadow-primary/25 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10">Get a free quote</span>
          </a>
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
                <img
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
                <img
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

const services = [
  { icon: "📱", title: "Phone Repair", text: "Cracked screens, batteries, charging ports, cameras and water damage — iPhone, Samsung and more." },
  { icon: "💻", title: "Laptop Repair", text: "Screens, keyboards, hinges, overheating, motherboard and battery replacements for every brand." },
  { icon: "🖥️", title: "PC Repair & Builds", text: "Diagnostics, upgrades, virus removal, custom gaming builds and data recovery." },
  { icon: "⚡", title: "Same-Day Fixes", text: "Most repairs finished while you wait, with genuine and high-grade parts." },
];

const steps = [
  { n: "01", t: "Bring it in", d: "Walk in or book — we run a free diagnostic." },
  { n: "02", t: "Clear quote", d: "You get an honest price before any work starts." },
  { n: "03", t: "Expert fix", d: "Certified technicians repair it with precision tools." },
  { n: "04", t: "Back to you", d: "Tested, cleaned and covered by our warranty." },
];

function Index() {
  const scene = useCursorParallax();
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

      <header className="sticky top-4 z-50 mx-auto mt-4 w-[min(1200px,calc(100%-2rem))]">
        <nav className="glass flex items-center justify-between rounded-full px-5 py-3">
          <a href="#top" className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="bg-brand grid h-9 w-9 place-items-center rounded-full text-primary-foreground">V</span>
            <span className="hidden sm:inline">Vision <span className="text-gradient">Tech & Repair</span></span>
          </a>
          <div className="hidden gap-8 text-sm font-medium text-muted-foreground md:flex">
            <a href="#services" className="hover:text-foreground">Services</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#contact" className="hover:text-foreground">Contact</a>
          </div>
          <a href="#contact" className="bg-brand rounded-full px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105">
            Book a repair
          </a>
        </nav>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero */}
        <HeroSection />

        {/* Services */}
        <section id="services" className="mx-auto w-[min(1200px,calc(100%-2rem))] py-20">
          <h2 className="font-display text-4xl font-bold md:text-5xl">What we <span className="text-gradient">fix</span></h2>
          <p className="mt-3 max-w-xl text-muted-foreground">From a cracked screen to a dead motherboard — if it powers on (or doesn't), we can help.</p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <TiltCard key={s.title} className="p-7">
                <div className="bg-brand grid h-14 w-14 place-items-center rounded-2xl text-2xl">{s.icon}</div>
                <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* How */}
        <section id="how" className="mx-auto grid w-[min(1200px,calc(100%-2rem))] items-center gap-12 py-20 lg:grid-cols-2">
          <TiltCard className="p-3">
            <img src={bench.url} alt="Technician repairing a phone motherboard" loading="lazy" className="aspect-[3/2] w-full rounded-2xl object-cover" />
          </TiltCard>
          <div>
            <h2 className="font-display text-4xl font-bold md:text-5xl">Simple. Fast. <span className="text-gradient">Guaranteed.</span></h2>
            <div className="mt-10 grid gap-4">
              {steps.map((s) => (
                <div key={s.n} className="glass flex items-start gap-5 rounded-2xl p-5 transition-transform hover:translate-x-2">
                  <span className="font-display text-2xl font-bold text-gradient">{s.n}</span>
                  <div>
                    <div className="font-semibold">{s.t}</div>
                    <div className="text-sm text-muted-foreground">{s.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="mx-auto w-[min(1200px,calc(100%-2rem))] py-20">
          <div className="bg-brand relative overflow-hidden rounded-[2.5rem] p-10 text-primary-foreground md:p-16">
            <div style={depth(30)} className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-background/20 blur-2xl" />
            <h2 className="relative font-display text-4xl font-bold md:text-6xl">Let's fix it today.</h2>
            <p className="relative mt-4 max-w-lg text-lg opacity-90">Call, message or walk in — free diagnostics on every device.</p>
            <div className="relative mt-8 flex flex-wrap gap-4">
              <a href="tel:+000000000" className="rounded-full bg-background px-7 py-3.5 font-semibold text-foreground transition-transform hover:scale-105">📞 Call us now</a>
              <a href="mailto:hello@visiontech.repair" className="rounded-full border border-primary-foreground/60 bg-background/15 px-7 py-3.5 font-semibold backdrop-blur-md transition-transform hover:scale-105">✉️ Email us</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 py-10 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Vision Technologies & Repair. All rights reserved.
      </footer>
    </div>
  );
}
