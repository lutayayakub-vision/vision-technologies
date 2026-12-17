import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, ImagePlus, LayoutDashboard, LogOut, MapPin, Package, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createProduct, deleteProduct, updateProductStatus } from "@/lib/products.functions";
import { productManagerQueryOptions } from "@/lib/products";
import { formatProductPrice } from "@/lib/product-pricing";
import { currencyCodes, currencyNames, currencySymbol } from "@/lib/site-content";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/products/manage")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productManagerQueryOptions()),
  head: () => ({ meta: [
    { title: "Product Manager — Vision Technologies & Repair" },
    { name: "description", content: "Upload and manage products for the Vision Technologies & Repair catalog." },
    { property: "og:title", content: "Product Manager — Vision Technologies & Repair" },
    { property: "og:description", content: "Private product catalog management." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  errorComponent: () => <main className="grid min-h-screen place-items-center bg-background p-6 text-center"><div className="glass max-w-md rounded-3xl p-8"><h1 className="font-display text-2xl font-bold">Products could not be loaded</h1><p className="mt-3 text-sm text-muted-foreground">Refresh the page to try again. Your saved products have not been changed.</p></div></main>,
  notFoundComponent: () => <main className="grid min-h-screen place-items-center bg-background"><p>Product manager page not found.</p></main>,
  component: ProductManagerPage,
});

const fieldClass = "mt-2 w-full glass rounded-xl px-4 py-3 text-sm outline-hidden transition focus:border-primary focus:ring-3 focus:ring-primary/20";

function ProductManagerPage() {
  const { data } = useSuspenseQuery(productManagerQueryOptions());
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const createFn = useServerFn(createProduct);
  const updateFn = useServerFn(updateProductStatus);
  const deleteFn = useServerFn(deleteProduct);

  const refreshProducts = async () => {
    await queryClient.invalidateQueries({ queryKey: ["products"] });
  };
  const createMutation = useMutation({
    mutationFn: createFn,
    onSuccess: async (result) => {
      if (!result.ok) return;
      formRef.current?.reset();
      setPhoto(null);
      await refreshProducts();
    },
  });
  const updateMutation = useMutation({ mutationFn: updateFn, onSuccess: refreshProducts });
  const deleteMutation = useMutation({ mutationFn: deleteFn, onSuccess: refreshProducts });

  useEffect(() => {
    if (!photo) { setPreview(""); return; }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createMutation.mutate({ data: new FormData(event.currentTarget) });
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-4 text-foreground sm:px-6 sm:py-6">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-32 h-[38rem] w-[38rem] rounded-full bg-primary/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-96 h-[34rem] w-[34rem] rounded-full bg-secondary/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-[1440px] items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="glass-showcase rounded-[2rem] p-5 lg:sticky lg:top-6 lg:flex lg:min-h-[calc(100vh-3rem)] lg:flex-col">
          <div className="border-b border-primary/10 pb-5">
            <p className="font-display text-2xl font-bold tracking-tight">Vision<span className="text-primary">.</span></p>
            <p className="mt-1 text-xs font-medium text-muted-foreground">Technologies & Repair</p>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-primary"><ShieldCheck className="h-3.5 w-3.5" /> Private workspace</span>
          </div>
          <nav aria-label="Product manager navigation" className="mt-5 flex flex-wrap gap-2 lg:flex-col">
            {data.isAdmin && <>
              <a href="#admin-overview" className="flex items-center gap-3 rounded-2xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary"><LayoutDashboard className="h-4 w-4" /> Overview</a>
              <a href="#add-product" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors hover:bg-primary/10"><Plus className="h-4 w-4" /> Add product</a>
              <a href="#catalog" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors hover:bg-primary/10"><Package className="h-4 w-4" /> Your products</a>
            </>}
            <Link to="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors hover:bg-primary/10"><ArrowUpRight className="h-4 w-4" /> View website</Link>
          </nav>
          <div className="mt-6 border-t border-primary/10 pt-5 lg:mt-auto">
            <p className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground"><MapPin className="h-3.5 w-3.5 text-primary" /> Based in Uganda</p>
            <button type="button" onClick={signOut} className="glass inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors hover:bg-primary/10"><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </aside>
        <div className="min-w-0">
          <header className="glass flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] px-6 py-4">
            <div><p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-primary">Vision workspace</p><p className="mt-1 font-display text-lg font-bold">Product manager</p></div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold"><ShieldCheck className="h-4 w-4 text-primary" /> {data.isAdmin ? "Admin access" : "Access pending"}</span>
          </header>

        {!data.isAdmin ? (
          <section className="glass-showcase mx-auto mt-16 max-w-xl rounded-[2rem] p-8 text-center">
            <h1 className="font-display text-3xl font-bold">Manager access needed</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">This signed-in account has not been approved to manage products. Sign in with the approved owner account.</p>
          </section>
        ) : (
          <>
          <section id="admin-overview" className="scroll-mt-6 py-8 sm:py-10">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div><span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Your shop, at a glance</span><h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Welcome to your <span className="text-gradient">control room.</span></h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">Great products deserve a great first impression. Keep your collection fresh, clear and ready for customers.</p></div>
              <a href="#add-product" className="bg-brand action-sheen inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-primary-foreground"><Plus className="relative z-10 h-4 w-4" /><span className="relative z-10">Add a product</span></a>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                { label: "Products loaded", count: data.products.length, icon: Package, detail: "Your current collection" },
                { label: "Published", count: data.products.filter((product) => product.published).length, icon: Eye, detail: "Visible to customers" },
                { label: "Hidden", count: data.products.filter((product) => !product.published).length, icon: EyeOff, detail: "Not on your website" },
                { label: "In stock", count: data.products.filter((product) => product.inStock).length, icon: Package, detail: "Marked as available" },
              ].map((stat) => <div key={stat.label} className="glass-showcase rounded-3xl p-4 sm:p-5"><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-muted-foreground">{stat.label}</p><stat.icon className="h-4 w-4 shrink-0 text-primary" /></div><p className="mt-4 font-display text-3xl font-bold">{stat.count}</p><p className="mt-2 text-[0.65rem] leading-4 text-muted-foreground">{stat.detail}</p></div>)}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Overview of the latest {data.products.length} loaded products (up to 100).</p>
          </section>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <section id="add-product" aria-labelledby="add-product-title" className="glass-showcase scroll-mt-6 rounded-[2rem] p-6 sm:p-7">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><ImagePlus className="h-5 w-5" /></span><div><span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-primary">Grow your collection</span><h2 id="add-product-title" className="mt-1 font-display text-2xl font-bold">Add a new product</h2></div></div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">Start with a clear photo, then add the details. Publish now or keep your product hidden until you’re ready.</p>
              <form ref={formRef} onSubmit={submit} className="mt-7 grid gap-5">
                <label className="text-sm font-semibold">Product photo <span className="text-muted-foreground">(JPG, PNG or WebP, max 5 MB)</span>
                  <span className="glass mt-2 grid min-h-48 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-primary/40 p-3 text-center transition-colors hover:bg-primary/10">
                    {preview ? <img src={preview} alt="Selected product preview" width={480} height={320} className="aspect-[3/2] w-full rounded-xl object-cover" /> : <span className="grid place-items-center gap-2 py-8 text-muted-foreground"><ImagePlus className="h-8 w-8 text-primary" /><span>Choose a product photo</span></span>}
                    <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required className="sr-only" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} />
                  </span>
                </label>
                <label className="text-sm font-semibold">Product name<input name="name" className={fieldClass} minLength={2} maxLength={100} placeholder="e.g. iPhone 13, 128 GB" required /></label>
                <label className="text-sm font-semibold">Category<input name="category" className={fieldClass} minLength={2} maxLength={60} placeholder="e.g. Smartphones" required /></label>
                <label className="text-sm font-semibold">Description<textarea name="description" className={`${fieldClass} min-h-24 resize-y`} maxLength={1000} placeholder="Condition, storage, accessories and other useful details" /></label>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-semibold">Price<input name="price" className={fieldClass} inputMode="decimal" pattern="\d+(\.\d{1,2})?" placeholder="199.99" required /></label>
                  <label className="text-sm font-semibold">Currency<select name="currency" className={fieldClass} defaultValue="USD">{currencyCodes.map((code) => <option key={code} value={code}>{code} ({currencySymbol(code)}) — {currencyNames[code]}</option>)}</select></label>
                </div>
                <div className="flex flex-wrap gap-5 text-sm font-semibold">
                  <label className="flex items-center gap-2"><input type="checkbox" name="inStock" defaultChecked className="h-4 w-4 accent-primary" /> In stock</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked className="h-4 w-4 accent-primary" /> Publish immediately</label>
                </div>
                {createMutation.data && !createMutation.data.ok && <p role="alert" className="text-sm font-medium text-destructive">{createMutation.data.message}</p>}
                {createMutation.isError && <p role="alert" className="text-sm font-medium text-destructive">The product could not be uploaded. Check every field and try again.</p>}
                {createMutation.data?.ok && <p role="status" className="text-sm font-semibold text-primary">Product uploaded successfully.</p>}
                <button type="submit" disabled={createMutation.isPending} className="bg-brand action-sheen inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl shadow-primary/25 disabled:opacity-60"><Plus className="relative z-10 h-4 w-4" /><span className="relative z-10">{createMutation.isPending ? "Uploading product…" : "Upload product"}</span></button>
              </form>
            </section>

            <section id="catalog" aria-labelledby="your-products" className="glass-showcase min-w-0 scroll-mt-6 rounded-[2rem] p-6 sm:p-7">
              <div className="flex items-end justify-between gap-4">
                <div><span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-primary">Manage your collection</span><h2 id="your-products" className="mt-2 font-display text-2xl font-bold">Your products</h2></div>
                <span className="glass rounded-full px-3 py-1.5 text-xs font-semibold">{data.products.length} {data.products.length === 1 ? "product" : "products"}</span>
              </div>
              {data.products.length === 0 ? (
                <div className="glass mt-6 rounded-3xl px-6 py-12 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-primary/10"><Package className="h-9 w-9 text-primary" /></span><h3 className="mt-6 font-display text-xl font-bold">Your collection starts here</h3><p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted-foreground">Upload your first product and give customers something to discover.</p><a href="#add-product" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"><Plus className="h-4 w-4" /> Add your first product</a></div>
              ) : (
                <div className="mt-6 grid gap-4">
                  {data.products.map((product) => (
                    <article key={product.id} className="glass grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-3xl p-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
                      {product.imageUrl ? <img src={product.imageUrl} alt="" width={112} height={112} className="aspect-square h-full min-h-24 w-full rounded-2xl object-cover" /> : <div className="grid min-h-24 place-items-center rounded-2xl bg-primary/10"><Package className="h-7 w-7 text-primary" /></div>}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-display text-lg font-bold">{product.name}</h3><p className="text-xs text-muted-foreground">{product.category}</p></div><strong className="text-sm text-primary">{formatProductPrice(product.priceCents, product.currency)}</strong></div>
                        <div className="mt-2 flex flex-wrap gap-2 text-[0.7rem] font-semibold"><span className={`rounded-full px-2.5 py-1 ${product.published ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{product.published ? "Published" : "Hidden"}</span><span className="glass rounded-full px-2.5 py-1">{product.inStock ? "In stock" : "Out of stock"}</span></div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate({ data: { id: product.id, published: !product.published, inStock: product.inStock } })} className="glass rounded-full px-3 py-1.5 text-xs font-semibold">{product.published ? "Hide product" : "Publish product"}</button>
                          <button type="button" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate({ data: { id: product.id, published: product.published, inStock: !product.inStock } })} className="glass rounded-full px-3 py-1.5 text-xs font-semibold">{product.inStock ? "Mark out of stock" : "Mark in stock"}</button>
                          <button type="button" aria-label={`Remove ${product.name}`} disabled={deleteMutation.isPending} onClick={() => { if (window.confirm(`Remove ${product.name}? This cannot be undone.`)) deleteMutation.mutate({ data: { id: product.id } }); }} className="glass grid h-8 w-8 place-items-center rounded-full text-destructive"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
          </>
        )}
        <footer className="flex flex-wrap items-center justify-between gap-3 px-2 py-8 text-xs text-muted-foreground"><span>Vision Technologies & Repair · Uganda</span><Link to="/" className="inline-flex items-center gap-1.5 font-semibold text-primary"><ArrowLeft className="h-3.5 w-3.5" /> Back to website</Link></footer>
        </div>
      </div>
    </main>
  );
}
