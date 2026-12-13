import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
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
        <section className="mx-auto grid w-[min(1200px,calc(100%-2rem))] items-center gap-10 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium">
              <span className="h-2 w-2 rounded-full bg-secondary" /> Same-day repairs available
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
              Broken tech? <br />
              <span className="text-gradient">We bring it back to life.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Vision Technologies & Repair fixes phones, laptops and PCs fast — with genuine parts, honest prices and a warranty on every job.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#contact" className="bg-brand rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl transition-transform hover:scale-105">
                Get a free quote
              </a>
              <a href="#services" className="glass rounded-full px-7 py-3.5 font-semibold transition-transform hover:scale-105">
                Explore services
              </a>
            </div>
            <div className="mt-10 flex gap-8">
              {[["10k+", "Devices fixed"], ["30 min", "Avg. screen fix"], ["4.9★", "Customer rating"]].map(([a, b]) => (
                <div key={b}>
                  <div className="font-display text-3xl font-bold text-gradient">{a}</div>
                  <div className="text-sm text-muted-foreground">{b}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-[460px] md:h-[560px]">
            <div style={depth(25)} className="absolute right-0 top-0 w-[62%]">
              <img src={laptop.url} alt="Laptop with glowing circuits" fetchPriority="high" className="animate-floaty w-full rounded-[2rem] drop-shadow-2xl" />
            </div>
            <div style={depth(-45)} className="absolute bottom-0 left-0 w-[50%]">
              <img src={phone.url} alt="Smartphone being repaired" fetchPriority="high" className="animate-floaty w-full rounded-[2rem] drop-shadow-2xl" style={{ animationDelay: "-3s" }} />
            </div>
            <div style={depth(60)} className="glass absolute left-[42%] top-[38%] rounded-2xl px-4 py-3">
              <div className="text-xs text-muted-foreground">Repair status</div>
              <div className="font-display font-bold">Screen replaced ✓</div>
            </div>
            <div style={depth(-20)} className="glass absolute right-4 bottom-10 rounded-2xl px-4 py-3">
              <div className="text-xs text-muted-foreground">Warranty</div>
              <div className="font-display font-bold text-gradient">90 days</div>
            </div>
          </div>
        </section>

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
