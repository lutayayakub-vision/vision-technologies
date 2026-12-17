import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { withSignedPublicProductImages } from "@/lib/products.server";

const row = {
  id: "published-product", name: "Phone", description: "", category: "Phones",
  price_cents: 1999, currency: "USD", image_path: "owner/published.jpg",
  in_stock: true, published: true,
};

function storageClient() {
  const createSignedUrls = vi.fn(async (paths: string[]) => ({
    data: paths.map((path) => ({ signedUrl: `https://example.test/${path}` })), error: null,
  }));
  const client = { storage: { from: vi.fn(() => ({ createSignedUrls })) } } as unknown as SupabaseClient<Database>;
  return { client, createSignedUrls };
}

describe("public product photo access", () => {
  it("signs published photos without signing or returning hidden products", async () => {
    const { client, createSignedUrls } = storageClient();
    const result = await withSignedPublicProductImages(client, [row, {
      ...row, id: "hidden-product", image_path: "owner/hidden.jpg", published: false,
    }]);
    expect(createSignedUrls).toHaveBeenCalledWith(["owner/published.jpg"], 3600);
    expect(result.map((product) => product.id)).toEqual(["published-product"]);
    expect(result[0]?.imageUrl).toBe("https://example.test/owner/published.jpg");
  });

  it("does not call storage when no published photos are available", async () => {
    const { client, createSignedUrls } = storageClient();
    expect(await withSignedPublicProductImages(client, [{ ...row, published: false }])).toEqual([]);
    expect(createSignedUrls).not.toHaveBeenCalled();
  });
});