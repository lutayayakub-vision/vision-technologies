import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { currencyCodes, deviceTypes, issues, regions } from "./site-content";
 
const quoteInput = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(160),
  deviceType: z.enum(deviceTypes),
  issue: z.enum(issues),
  region: z.enum(regions),
  currency: z.enum(currencyCodes),
  trap: z.string().max(200),
});
 
export const submitQuote = createServerFn({ method: "POST" })
  .inputValidator((input) => quoteInput.parse(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    // Bot submissions fill the hidden field: accept quietly, save nothing.
    if (data.trap) return { ok: true as const, id };
 
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("quote_submissions").insert({
      id,
      name: data.name,
      email: data.email,
      device_type: data.deviceType,
      issue: data.issue,
      region: data.region,
      currency: data.currency,
    });
 
    if (error) {
      return { ok: false as const, message: "We couldn't save your request. Please try again." };
    }
 
    const { notifyOwner } = await import("@lovable.dev/email-js");
    const notification = await notifyOwner(
      {
        subject: "New international repair quote request",
        text: `Name: ${data.name}\nEmail: ${data.email}\nDevice: ${data.deviceType}\nIssue: ${data.issue}\nRegion / service: ${data.region}\nPreferred currency: ${data.currency}\nReference: ${id}`,
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `quote-${id}` },
    );
    console.log("owner notification", JSON.stringify(notification));
 
    return { ok: true as const, id };
  });
 
