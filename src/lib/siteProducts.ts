import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Img } from "@/content/images";
import { products, type Product } from "@/content/products";
import { ZONE_KEYS, ZONE_TITLES, zonesFromCode, type StoredZones, type ZoneKey } from "./productCards";
import type { ProductText } from "./productText";
import { db, storeConfigured } from "./quoteStore";
import { photoUrl } from "./siteCases";

export const PRODUCT_COLUMNS = "slug,path,alt";
export const TEXT_COLUMNS = "slug,summary,features,sections";
export type ProductPhotoRow = { slug: string; path: string; alt: string };
export type ProductTextRow = ProductText & { slug: string };
export type ProductCardsRow = { slug: string; zones: StoredZones };

/** 제품 페이지에 그리는 구역 (카드가 있는 구역만) */
export type RenderZone = { key: ZoneKey; title: string; lead: string; groups: { title: string; items: { label: string; note: string; img?: Img }[] }[] };
export type SiteProduct = Product & { zones: RenderZone[] };

async function rows<T>(path: string): Promise<T[]> {
  const res = await db(path);
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

/** 관리 화면에서 바꾼 대표 사진·소개 글·사진 카드. 읽지 못하면 코드의 원래 값을 쓴다 */
async function overrides() {
  "use cache";
  cacheTag("products");
  cacheLife("minutes");
  const photos: Record<string, { src: string; alt: string }> = {};
  const texts: Record<string, ProductText> = {};
  const cards: Record<string, StoredZones> = {};
  if (!storeConfigured()) return { photos, texts, cards };
  const load = async <T,>(what: string, path: string, each: (r: T) => void) => {
    try {
      (await rows<T>(path)).forEach(each);
    } catch (error) {
      console.error(`${what} 읽기 실패`, error);
    }
  };
  await load<ProductPhotoRow>("제품 사진", `/rest/v1/site_product_photos?select=${PRODUCT_COLUMNS}`, (r) => (photos[r.slug] = { src: photoUrl(r.path), alt: r.alt }));
  await load<ProductTextRow>("제품 글", `/rest/v1/site_product_texts?select=${TEXT_COLUMNS}`, (r) => (texts[r.slug] = { summary: r.summary, features: r.features, sections: r.sections }));
  await load<ProductCardsRow>("제품 카드", "/rest/v1/site_product_cards?select=slug,zones", (r) => (cards[r.slug] = r.zones));
  return { photos, texts, cards };
}

const renderZones = (z: StoredZones): RenderZone[] =>
  ZONE_KEYS.flatMap((key) => {
    const groups = z[key].groups
      .filter((g) => g.items.length > 0)
      .map((g) => ({
        title: g.title,
        items: g.items.map((c) => ({ label: c.label, note: c.note, img: c.src || c.path ? { src: c.src ?? photoUrl(c.path!), alt: c.alt } : undefined })),
      }));
    return groups.length ? [{ key, title: ZONE_TITLES[key], lead: z[key].lead, groups }] : [];
  });

/** 관리 화면에서 바꾼 사진·글·카드를 반영한 제품 목록 */
export async function allProducts(): Promise<SiteProduct[]> {
  const { photos, texts, cards } = await overrides();
  return products.map((p) => ({
    ...p,
    ...texts[p.slug],
    ...(photos[p.slug] ? { image: photos[p.slug] } : {}),
    zones: renderZones(cards[p.slug] ?? zonesFromCode(p)),
  }));
}
export const productBySlug = async (slug: string) => (await allProducts()).find((p) => p.slug === slug);
