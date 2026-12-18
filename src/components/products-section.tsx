import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, PackageOpen, ShoppingBag } from "lucide-react";
import { CinematicPhoto } from "@/components/cinematic-photo";
import { TiltCard } from "@/components/tilt-card";
import { formatProductPrice } from "@/lib/product-pricing";
import { publicProductsQueryOptions } from "@/lib/products";

export function ProductsSection({ variant }: { variant: "home" | "page" }) {
  const { data: products } = useSuspenseQuery(publicProductsQueryOptions());
  const isHome = variant === "home";

  return (
    <section id={isHome ? "shop" : "catalog"} className="mx-auto w-[min(1200px,calc(100%-2rem))] scroll-mt-36 py-20">
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Vision product collection</span>
      <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
        {isHome ? <>Tech you can <span className="text-gradient">make yours.</span></> : <>Available from the <span className="text-gradient">Vision team.</span></>}
      </h2>
      <p className="mt-4 max-w-2xl text-muted-foreground">Explore products selected by the Vision team. Contact the shop directly to confirm availability, pricing and delivery.</p>
      {products.length === 0 ? (
        <div className="glass mt-12 rounded-3xl p-10 text-center">
          <PackageOpen className="mx-auto h-10 w-10 text-primary" />
          <h3 className="mt-4 font-display text-xl font-bold">New products are being prepared</h3>
          <p className="mt-2 text-sm text-muted-foreground">Check back soon or send a repair quote request today.</p>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <TiltCard key={product.id} className="h-full">
              <div className="flex h-full flex-col p-4">
                <div className="relative overflow-hidden rounded-2xl bg-primary/10">
                  {product.imageUrl ? (
                    <CinematicPhoto src={product.imageUrl} alt={product.name} loading="lazy" width={640} height={480} className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center"><ShoppingBag className="h-12 w-12 text-primary" /></div>
                  )}
                  <span className="glass-showcase absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold">{product.category}</span>
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-bold">{product.name}</h3>
                    <span className="shrink-0 font-display text-lg font-bold text-gradient">{formatProductPrice(product.priceCents, product.currency)}</span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{product.description || "Contact the team for full product details."}</p>
                  <div className="mt-auto pt-5">
                    <p className="mb-3 text-xs font-semibold text-primary">{product.inStock ? "In stock" : "Ask about availability"}</p>
                    <a href="#shop-contact" className="glass action-sheen flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5">
                      <span className="relative z-10">Contact the shop</span><ArrowRight className="relative z-10 h-4 w-4" />
                    </a>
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

export function ShopContactSection() {
  return (
    <section id="shop-contact" className="mx-auto w-[min(1200px,calc(100%-2rem))] scroll-mt-36 pb-12">
      <div className="glass-showcase rounded-3xl p-8">
        <h2 className="font-display text-2xl font-bold">Contact the shop</h2>
        <p className="mt-3 text-muted-foreground">Vision Technologies & Repair is based in Uganda. Phone, WhatsApp and email details will be added here soon. Purchases are arranged directly with the Vision team; no payment is taken on this website.</p>
      </div>
    </section>
  );
}
