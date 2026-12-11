import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { products, type Product } from "@/content/products";
import type { ProductText } from "./productText";
import { db, storeConfigured } from "./quoteStore";
import { photoUrl } from "./siteCases";

export const PRODUCT_COLUMNS = "slug,path,alt";
export const TEXT_COLUMNS = "slug,summary,features,sections";
export type ProductPhotoRow = { slug: string; path: string; alt: string };
export type ProductTextRow = ProductText & { slug: string };

async function rows<T>(path: string): Promise<T[]> {
  const res = await db(path);
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

/** 관리 화면에서 바꾼 대표 사진과 소개 글. 읽지 못하면 코드의 원래 값을 쓴다 */
async function overrides() {
  "use cache";
  cacheTag("products");
  cacheLife("minutes");
  const photos: Record<string, { src: string; alt: string }> = {};
  const texts: Record<string, ProductText> = {};
  if (!storeConfigured()) return { photos, texts };
  try {
    for (const r of await rows<ProductPhotoRow>(`/rest/v1/site_product_photos?select=${PRODUCT_COLUMNS}`)) photos[r.slug] = { src: photoUrl(r.path), alt: r.alt };
  } catch (error) {
    console.error("제품 사진 읽기 실패", error);
  }
  try {
    for (const r of await rows<ProductTextRow>(`/rest/v1/site_product_texts?select=${TEXT_COLUMNS}`)) texts[r.slug] = { summary: r.summary, features: r.features, sections: r.sections };
  } catch (error) {
    console.error("제품 글 읽기 실패", error);
  }
  return { photos, texts };
}

/** 관리 화면에서 바꾼 사진·글을 반영한 제품 목록 */
export async function allProducts(): Promise<Product[]> {
  const { photos, texts } = await overrides();
  return products.map((p) => ({ ...p, ...texts[p.slug], ...(photos[p.slug] ? { image: photos[p.slug] } : {}) }));
}
export const productBySlug = async (slug: string) => (await allProducts()).find((p) => p.slug === slug);
