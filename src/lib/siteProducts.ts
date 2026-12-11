import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { products, type Product } from "@/content/products";
import { db, storeConfigured } from "./quoteStore";
import { photoUrl } from "./siteCases";

export const PRODUCT_COLUMNS = "slug,path,alt";
export type ProductPhotoRow = { slug: string; path: string; alt: string };

async function overrides(): Promise<Record<string, { src: string; alt: string }>> {
  "use cache";
  cacheTag("products");
  cacheLife("minutes");
  if (!storeConfigured()) return {};
  try {
    const res = await db(`/rest/v1/site_product_photos?select=${PRODUCT_COLUMNS}`);
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return Object.fromEntries(((await res.json()) as ProductPhotoRow[]).map((r) => [r.slug, { src: photoUrl(r.path), alt: r.alt }]));
  } catch (error) {
    console.error("제품 사진 읽기 실패", error);
    return {};
  }
}

/** 관리 화면에서 바꾼 대표 사진을 반영한 제품 목록 */
export async function allProducts(): Promise<Product[]> {
  const o = await overrides();
  return products.map((p) => (o[p.slug] ? { ...p, image: o[p.slug] } : p));
}
export const productBySlug = async (slug: string) => (await allProducts()).find((p) => p.slug === slug);
