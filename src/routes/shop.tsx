import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, PackageCheck, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductsSection, ShopContactSection } from "@/components/products-section";
import { publicProductsQueryOptions } from "@/lib/products";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/shop")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicProductsQueryOptions()),
  head: () => pageMeta("Shop", "Explore products sold by Vision Technologies & Repair in Uganda. Contact the team directly to arrange your purchase."),
  errorComponent: () => <main className="relative z-10 p-12 text-center"><h1 className="font-display text-3xl font-bold">The collection could not be loaded</h1><p className="mt-4">Refresh the page to try again.</p></main>,
  notFoundComponent: () => <main className="relative z-10 p-12">Collection not found.</main>,
  component: ShopPage,
});
function ShopPage() { return <main className="relative z-10">
  <PageHero eyebrow="Vision shop · Uganda" title={<>Your next piece of tech, <span className="text-gradient">chosen with care.</span></>} description="Browse the Vision collection and talk directly with our team about availability, product details and delivery. Purchases are arranged with the shop; no online payment is taken." actions={<a href="#catalog" className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground">Explore the collection</a>}>
    <div className="glass-showcase rounded-[2.5rem] p-8"><ShoppingBag className="h-16 w-16 text-primary" /><h2 className="mt-6 font-display text-3xl font-bold">Direct from Vision.</h2><div className="mt-8 grid gap-4"><div className="glass flex items-center gap-4 rounded-2xl p-5"><PackageCheck className="shrink-0 text-primary" /><span>Confirm stock and product details</span></div><div className="glass flex items-center gap-4 rounded-2xl p-5"><MessageCircle className="shrink-0 text-secondary" /><span>Arrange your purchase with the team</span></div></div><Link to="/services" className="mt-8 inline-block font-semibold text-primary">Need a repair instead? →</Link></div>
  </PageHero><ProductsSection variant="page" /><ShopContactSection />
</main>; }
