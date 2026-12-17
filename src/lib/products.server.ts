import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Product } from "./products";

export const productColumns = "id, name, description, category, price_cents, currency, image_path, in_stock, published, created_at";

type ProductRow = Pick<Database["public"]["Tables"]["products"]["Row"],
  "id" | "name" | "description" | "category" | "price_cents" | "currency" | "image_path" | "in_stock" | "published"
>;

export function createPublicProductClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Product storage is not configured.");

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function withSignedProductImages(
  client: SupabaseClient<Database>,
  rows: ProductRow[],
): Promise<Product[]> {
  const { data: signed, error } = rows.length
    ? await client.storage.from("product-images").createSignedUrls(rows.map((row) => row.image_path), 3600)
    : { data: [], error: null };
  if (error) console.error("Could not sign product image links", error.message);

  return rows.map((row, index) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    priceCents: row.price_cents,
    currency: row.currency,
    imageUrl: signed?.[index]?.signedUrl ?? "",
    inStock: row.in_stock,
    published: row.published,
  }));
}

// Only rows returned by the public, publication-filtered query may reach this helper.
// Recheck publication before using privileged storage signing; never accept paths from callers.
export async function withSignedPublicProductImages(
  client: SupabaseClient<Database>,
  rows: ProductRow[],
): Promise<Product[]> {
  return withSignedProductImages(client, rows.filter((row) => row.published === true));
}
