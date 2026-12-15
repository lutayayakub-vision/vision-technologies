import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ImagePlus, LogOut, Package, Trash2 } from "lucide-react";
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
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-6 text-foreground">
      <div aria-hidden="true" className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-32 top-1/2 h-96 w-96 rounded-full bg-secondary/20 blur-3xl" />
      <div className="relative mx-auto w-full max-w-6xl">
        <nav aria-label="Product manager navigation" className="glass flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] px-5 py-3">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft className="h-4 w-4" /> View website</Link>
          <span className="font-display text-lg font-bold">Product <span className="text-gradient">manager</span></span>
          <button type="button" onClick={signOut} className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"><LogOut className="h-4 w-4" /> Sign out</button>
        </nav>

        {!data.isAdmin ? (
          <section className="glass-showcase mx-auto mt-16 max-w-xl rounded-[2rem] p-8 text-center">
            <h1 className="font-display text-3xl font-bold">Manager access needed</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">This signed-in account has not been approved to manage products. Sign in with the approved owner account.</p>
          </section>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className="glass-showcase rounded-[2rem] p-6 sm:p-8">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">New product</span>
              <h1 className="mt-2 font-display text-3xl font-bold">Upload something customers will love.</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Add one clear product photo and the details customers need. You can hide it until you are ready.</p>
              <form ref={formRef} onSubmit={submit} className="mt-7 grid gap-5">
                <label className="text-sm font-semibold">Product photo <span className="text-muted-foreground">(JPG, PNG or WebP, max 5 MB)</span>
                  <span className="glass mt-2 grid min-h-48 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-primary/40 p-3 text-center">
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
                <button type="submit" disabled={createMutation.isPending} className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl shadow-primary/25 disabled:opacity-60"><span className="relative z-10">{createMutation.isPending ? "Uploading product…" : "Upload product"}</span></button>
              </form>
            </section>

            <section aria-labelledby="your-products" className="min-w-0">
              <div className="flex items-end justify-between gap-4">
                <div><span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Catalog</span><h2 id="your-products" className="mt-2 font-display text-3xl font-bold">Your products</h2></div>
                <span className="glass rounded-full px-3 py-1.5 text-xs font-semibold">{data.products.length} {data.products.length === 1 ? "product" : "products"}</span>
              </div>
              {data.products.length === 0 ? (
                <div className="glass mt-6 rounded-3xl p-8 text-center"><Package className="mx-auto h-9 w-9 text-primary" /><h3 className="mt-4 font-display text-xl font-bold">No products yet</h3><p className="mt-2 text-sm text-muted-foreground">Your first uploaded product will appear here.</p></div>
              ) : (
                <div className="mt-6 grid gap-4">
                  {data.products.map((product) => (
                    <article key={product.id} className="glass grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-3xl p-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
                      {product.imageUrl ? <img src={product.imageUrl} alt="" width={112} height={112} className="aspect-square h-full min-h-24 w-full rounded-2xl object-cover" /> : <div className="grid min-h-24 place-items-center rounded-2xl bg-primary/10"><Package className="h-7 w-7 text-primary" /></div>}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-display text-lg font-bold">{product.name}</h3><p className="text-xs text-muted-foreground">{product.category}</p></div><strong className="text-sm text-primary">{formatProductPrice(product.priceCents, product.currency)}</strong></div>
                        <div className="mt-2 flex flex-wrap gap-2 text-[0.7rem] font-semibold"><span className="glass rounded-full px-2.5 py-1">{product.published ? "Published" : "Hidden"}</span><span className="glass rounded-full px-2.5 py-1">{product.inStock ? "In stock" : "Out of stock"}</span></div>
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
        )}
      </div>
    </main>
  );
}
