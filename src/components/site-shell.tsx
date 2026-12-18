import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { navigation } from "@/lib/site-content";

function useCursorParallax() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        el.style.setProperty("--mx", x.toFixed(3));
        el.style.setProperty("--my", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return ref;
}

const depth = (amount: number): CSSProperties => ({
  transform: `translate3d(calc(var(--mx, 0) * ${amount}px), calc(var(--my, 0) * ${amount}px), 0)`,
  transition: "transform 0.25s ease-out",
});

export function SiteShell({ children, onQuote }: { children: ReactNode; onQuote?: () => void }) {
  const scene = useCursorParallax();

  return (
    <div ref={scene} className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-0" aria-hidden="true">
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
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold" aria-label="Vision Technologies and Repair home">
            <span className="bg-brand grid h-9 w-9 place-items-center rounded-full text-primary-foreground">V</span>
            <span className="hidden sm:inline">Vision <span className="text-gradient">Tech & Repair</span></span>
          </Link>
          <div className="order-3 flex w-full flex-wrap justify-center gap-x-5 gap-y-2 border-t border-glass-highlight/70 pt-3 text-xs font-semibold text-muted-foreground md:order-2 md:w-auto md:gap-7 md:border-0 md:pt-0 md:text-sm">
            {navigation.map((item) => (
              <Link key={item.to} to={item.to} activeProps={{ className: "text-foreground" }} className="transition-colors hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </div>
          {onQuote ? (
            <button
              type="button"
              onClick={onQuote}
              className="bg-brand action-sheen order-2 rounded-full px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5 md:order-3"
            >
              <span className="relative z-10">Free quote</span>
            </button>
          ) : (
            <Link to="/quote" className="bg-brand action-sheen order-2 rounded-full px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5 md:order-3">
              <span className="relative z-10">Free quote</span>
            </Link>
          )}
        </nav>
      </header>

      {children}

      <footer className="glass relative z-10 mx-auto mb-6 flex w-[min(1200px,calc(100%-2rem))] flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-[1.75rem] px-6 py-5 text-center text-sm text-muted-foreground md:rounded-full">
        <span>© {new Date().getFullYear()} Vision Technologies & Repair. All rights reserved.</span>
        <Link to="/products/manage" className="font-semibold text-primary transition-colors hover:text-foreground">Product manager</Link>
      </footer>
    </div>
  );
}
