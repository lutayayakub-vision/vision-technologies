import { describe, expect, it } from "vitest";
import { formatProductPrice, priceToCents } from "@/lib/product-pricing";

describe("product pricing", () => {
  it("stores decimal prices as exact cents", () => {
    expect(priceToCents("19.99")).toBe(1999);
    expect(priceToCents("250")).toBe(25000);
  });

  it("rejects negative and over-precise prices", () => {
    expect(() => priceToCents("-10")).toThrow();
    expect(() => priceToCents("10.999")).toThrow();
  });

  it("formats the stored cents in the selected currency", () => {
    expect(formatProductPrice(1999, "USD")).toBe("$19.99");
  });
});
