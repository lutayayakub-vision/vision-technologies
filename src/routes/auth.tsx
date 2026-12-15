import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/products/manage" });
  },
  head: () => ({ meta: [
    { title: "Owner Sign In — Vision Technologies & Repair" },
    { name: "description", content: "Secure sign-in for the Vision Technologies & Repair product manager." },
    { property: "og:title", content: "Owner Sign In — Vision Technologies & Repair" },
    { property: "og:description", content: "Secure access to manage products for Vision Technologies & Repair." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AuthPage,
});

function GoogleLogo() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

function AuthPage() {
  const navigate = useNavigate();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");

  const signIn = async (provider: "google" | "lovable") => {
    setPending(provider);
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) {
      setError("Sign-in could not be completed. Please try again.");
      setPending(null);
      return;
    }
    if (result.redirected) return;
    await navigate({ to: "/products/manage" });
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-12">
      <div aria-hidden="true" className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-secondary/25 blur-3xl" />
      <section className="glass-showcase relative w-full max-w-md rounded-[2rem] p-7 sm:p-9">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to website</Link>
        <div className="bg-brand mt-8 grid h-12 w-12 place-items-center rounded-2xl font-display text-xl font-bold text-primary-foreground">V</div>
        <h1 className="mt-5 font-display text-3xl font-bold">Product manager sign-in</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">For approved shop managers only. Customers can browse and enquire without signing in.</p>
        {error && <p role="alert" className="mt-5 text-sm font-medium text-destructive">{error}</p>}
        <div className="mt-7 grid gap-3">
          <Button type="button" onClick={() => signIn("lovable")} disabled={pending !== null} variant="outline" className="h-12 w-full rounded-full text-sm font-semibold"><LovableMark className="h-[18px] w-[18px]" />{pending === "lovable" ? "Connecting…" : "Continue with Lovable"}</Button>
          <Button type="button" onClick={() => signIn("google")} disabled={pending !== null} className="h-12 w-full rounded-full border border-[#747775] bg-white px-3 text-sm font-medium leading-5 text-[#1F1F1F] hover:bg-white/90"><GoogleLogo />{pending === "google" ? "Connecting…" : "Continue with Google"}</Button>
        </div>
      </section>
    </main>
  );
}
