import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { currencyCodes } from "./site-content";
import { priceToCents } from "./product-pricing";
import { createPublicProductClient, productColumns, withSignedProductImages } from "./products.server";

async function assertAdmin(supabase: Parameters<typeof withSignedProductImages>[0], userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("Could not verify product-manager access.");
  if (!data) throw new Error("This account does not have product-manager access.");
}

export const getPublicProducts = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicProductClient();
  const { data, error } = await supabase
    .from("products")
    .select(productColumns)
    .eq("published", true)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(24);
  if (error) {
    console.error("Could not load public products", error.message);
    throw new Error("Products are temporarily unavailable.");
  }
  return withSignedProductImages(supabase, data);
});

export const getProductManager = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Could not verify product-manager access.");
    if (!isAdmin) return { isAdmin: false as const, products: [] };

    const { data, error } = await context.supabase
      .from("products")
      .select(productColumns)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (error) throw new Error("Could not load your products.");
    return { isAdmin: true as const, products: await withSignedProductImages(context.supabase, data) };
  });

const productForm = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000),
  category: z.string().trim().min(2).max(60),
  price: z.string().trim().refine((value) => {
    try { priceToCents(value); return true; } catch { return false; }
  }, "Enter a valid price with up to two decimal places."),
  currency: z.enum(currencyCodes),
  inStock: z.boolean(),
  published: z.boolean(),
  image: z.file().max(5 * 1024 * 1024, "Choose an image smaller than 5 MB.").mime(["image/jpeg", "image/png", "image/webp"], "Choose a JPG, PNG or WebP image."),
});

export const createProduct = createServerFn({ method: "POST" })
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Invalid product form.");
    return productForm.parse({
      name: input.get("name"),
      description: input.get("description") ?? "",
      category: input.get("category"),
      price: input.get("price"),
      currency: input.get("currency"),
      inStock: input.get("inStock") === "on",
      published: input.get("published") === "on",
      image: input.get("image"),
    });
  })
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const extension = data.image.type === "image/png" ? "png" : data.image.type === "image/webp" ? "webp" : "jpg";
    const imagePath = `${context.userId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await context.supabase.storage
      .from("product-images")
      .upload(imagePath, data.image, { contentType: data.image.type, upsert: false });
    if (uploadError) {
      console.error("Product image upload failed", uploadError.message);
      return { ok: false as const, message: "The photo could not be uploaded. Try a JPG, PNG or WebP under 5 MB." };
    }

    const { error } = await context.supabase.from("products").insert({
      created_by: context.userId,
      name: data.name,
      description: data.description,
      category: data.category,
      price_cents: priceToCents(data.price),
      currency: data.currency,
      image_path: imagePath,
      in_stock: data.inStock,
      published: data.published,
    });
    if (error) {
      await context.supabase.storage.from("product-images").remove([imagePath]);
      console.error("Product save failed", error.message);
      return { ok: false as const, message: "The product could not be saved. Please try again." };
    }
    return { ok: true as const };
  });

const productStatusInput = z.object({ id: z.uuid(), published: z.boolean(), inStock: z.boolean() });
export const updateProductStatus = createServerFn({ method: "POST" })
  .inputValidator((input) => productStatusInput.parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("products").update({
      published: data.published,
      in_stock: data.inStock,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) return { ok: false as const, message: "The product status could not be changed." };
    return { ok: true as const };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ id: z.uuid() }).parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: product, error: readError } = await context.supabase
      .from("products").select("image_path").eq("id", data.id).single();
    if (readError) return { ok: false as const, message: "The product could not be found." };
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) return { ok: false as const, message: "The product could not be removed." };
    await context.supabase.storage.from("product-images").remove([product.image_path]);
    return { ok: true as const };
  });

const enquiryInput = z.object({
  productId: z.uuid(),
  name: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  message: z.string().trim().max(1000),
  trap: z.string().max(200),
});

export const submitProductEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input) => enquiryInput.parse(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    if (data.trap) return { ok: true as const, id };
    const publicClient = createPublicProductClient();
    const { data: product, error: productError } = await publicClient
      .from("products").select("id, name").eq("id", data.productId).eq("published", true).maybeSingle();
    if (productError || !product) return { ok: false as const, message: "This product is no longer available." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("product_enquiries").insert({
      id,
      product_id: product.id,
      product_name: product.name,
      name: data.name,
      email: data.email,
      message: data.message,
    });
    if (error) return { ok: false as const, message: "Your enquiry could not be saved. Please try again." };

    const { notifyOwner } = await import("@lovable.dev/email-js");
    await notifyOwner({
      subject: `Product enquiry: ${product.name}`,
      text: `Product: ${product.name}\nName: ${data.name}\nEmail: ${data.email}\nMessage: ${data.message || "No additional message"}\nReference: ${id}`,
      replyTo: data.email,
    }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `product-enquiry-${id}` });
    return { ok: true as const, id };
  });
