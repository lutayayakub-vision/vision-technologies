import { queryOptions } from "@tanstack/react-query";
import { getProductManager, getPublicProducts } from "./products.functions";

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  currency: string;
  imageUrl: string;
  inStock: boolean;
  published: boolean;
};

export const publicProductsQueryOptions = () => queryOptions({
  queryKey: ["products", "public"],
  queryFn: () => getPublicProducts(),
  staleTime: 30_000,
});

export const productManagerQueryOptions = () => queryOptions({
  queryKey: ["products", "manager"],
  queryFn: () => getProductManager(),
  staleTime: 0,
});
