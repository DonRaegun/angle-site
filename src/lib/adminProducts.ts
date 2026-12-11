import "server-only";
import { randomBytes } from "node:crypto";
import { productBySlug } from "@/content/products";
import { requireAdmin } from "./admin";
import { photoExt, removeFiles, uploadPhoto, type CasePhoto } from "./adminCases";
import { db } from "./quoteStore";
import { cardKey, ZONE_KEYS, zonesFromCode, type StoredCard, type StoredZones, type ZonesInput } from "./productCards";
import type { ProductText } from "./productText";
import { PRODUCT_COLUMNS, TEXT_COLUMNS, type ProductPhotoRow, type ProductTextRow } from "./siteProducts";

const json = { "Content-Type": "application/json" };

/** 관리 화면용: 바꿔 둔 대표 사진 목록 (캐시 없이) */
export async function listProductPhotos(): Promise<ProductPhotoRow[]> {
  await requireAdmin();
  const res = await db(`/rest/v1/site_product_photos?select=${PRODUCT_COLUMNS}`);
  if (!res.ok) throw new Error(`제품 사진 읽기 실패 ${res.status} ${await res.text()}`);
  return res.json();
}

export async function setProductPhoto(slug: string, photo: CasePhoto) {
  await requireAdmin();
  const product = productBySlug(slug);
  if (!product) throw new Error("없는 제품");
  const before = (await listProductPhotos()).find((r) => r.slug === slug);
  const path = `products/${slug}-${randomBytes(4).toString("hex")}.${photoExt(photo.type)}`;
  await uploadPhoto(path, photo);
  const res = await db("/rest/v1/site_product_photos?on_conflict=slug", {
    method: "POST",
    headers: { ...json, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ slug, path, alt: `${product.name} 대표 사진`, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) {
    await removeFiles([path]);
    throw new Error(`제품 사진 저장 실패 ${res.status} ${await res.text()}`);
  }
  if (before) await removeFiles([before.path]);
}

/** 바꿔 둔 사진을 지워 코드에 적힌 원래 사진으로 되돌린다 */
export async function resetProductPhoto(slug: string) {
  await requireAdmin();
  if (!productBySlug(slug)) return;
  const res = await db(`/rest/v1/site_product_photos?slug=eq.${slug}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!res.ok) throw new Error(`제품 사진 되돌리기 실패 ${res.status} ${await res.text()}`);
  await removeFiles(((await res.json()) as ProductPhotoRow[]).map((r) => r.path));
}

/** 관리 화면용: 고쳐 둔 소개 글 (없으면 undefined = 코드의 원래 문구를 쓰는 중) */
export async function getProductText(slug: string): Promise<ProductText | undefined> {
  await requireAdmin();
  if (!productBySlug(slug)) return undefined;
  const res = await db(`/rest/v1/site_product_texts?select=${TEXT_COLUMNS}&slug=eq.${slug}`);
  if (!res.ok) throw new Error(`제품 글 읽기 실패 ${res.status} ${await res.text()}`);
  const r = ((await res.json()) as ProductTextRow[])[0];
  return r && { summary: r.summary, features: r.features, sections: r.sections };
}

export async function listProductTextSlugs(): Promise<string[]> {
  await requireAdmin();
  const res = await db("/rest/v1/site_product_texts?select=slug");
  if (!res.ok) throw new Error(`제품 글 읽기 실패 ${res.status} ${await res.text()}`);
  return ((await res.json()) as { slug: string }[]).map((r) => r.slug);
}

export async function setProductText(slug: string, text: ProductText) {
  await requireAdmin();
  if (!productBySlug(slug)) throw new Error("없는 제품");
  const res = await db("/rest/v1/site_product_texts?on_conflict=slug", {
    method: "POST",
    headers: { ...json, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ slug, ...text, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`제품 글 저장 실패 ${res.status} ${await res.text()}`);
}

/** 고쳐 둔 글을 지워 코드의 원래 문구로 되돌린다 */
export async function resetProductText(slug: string) {
  await requireAdmin();
  if (!productBySlug(slug)) return;
  const res = await db(`/rest/v1/site_product_texts?slug=eq.${slug}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`제품 글 되돌리기 실패 ${res.status} ${await res.text()}`);
}

/** 관리 화면용: 사진 카드 (고쳐 둔 것이 없으면 코드에 적힌 묶음을 기본값으로) */
export async function getProductCards(slug: string): Promise<{ zones: StoredZones; changed: boolean } | undefined> {
  await requireAdmin();
  const product = productBySlug(slug);
  if (!product) return undefined;
  const res = await db(`/rest/v1/site_product_cards?select=zones&slug=eq.${slug}`);
  if (!res.ok) throw new Error(`제품 카드 읽기 실패 ${res.status} ${await res.text()}`);
  const row = ((await res.json()) as { zones: StoredZones }[])[0];
  return row ? { zones: row.zones, changed: true } : { zones: zonesFromCode(product), changed: false };
}

const storedPaths = (z: StoredZones) => ZONE_KEYS.flatMap((k) => z[k].groups.flatMap((g) => g.items.flatMap((c) => (c.path ? [c.path] : []))));

/** 카드 저장. 새 사진을 올리고, 더 이상 쓰지 않는 사진은 저장소에서 지운다. 저장에 실패하면 올린 사진도 지운다 */
export async function saveProductCards(slug: string, input: ZonesInput, files: CasePhoto[]) {
  const product = productBySlug(slug);
  const current = await getProductCards(slug);
  if (!product || !current) throw new Error("없는 제품");
  const existing = new Map<string, StoredCard>();
  for (const k of ZONE_KEYS) for (const g of current.zones[k].groups) for (const c of g.items) if (cardKey(c)) existing.set(cardKey(c), c);

  const uploaded: string[] = [];
  try {
    const zones = {} as StoredZones;
    for (const k of ZONE_KEYS) {
      zones[k] = { lead: input[k].lead, groups: [] };
      for (const g of input[k].groups) {
        const items: StoredCard[] = [];
        for (const c of g.items) {
          const alt = `${product.name} ${c.label}`;
          if (c.photo && "keep" in c.photo) {
            const old = existing.get(c.photo.keep);
            if (!old) throw new Error("유지할 사진을 찾지 못함");
            items.push({ label: c.label, note: c.note, ...(old.path ? { path: old.path } : { src: old.src }), alt });
          } else if (c.photo) {
            const f = files[c.photo.new];
            const path = `products/cards/${slug}-${randomBytes(4).toString("hex")}.${photoExt(f.type)}`;
            await uploadPhoto(path, f);
            uploaded.push(path);
            items.push({ label: c.label, note: c.note, path, alt });
          } else items.push({ label: c.label, note: c.note, alt: "" });
        }
        zones[k].groups.push({ title: g.title, items });
      }
    }
    const res = await db("/rest/v1/site_product_cards?on_conflict=slug", {
      method: "POST",
      headers: { ...json, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ slug, zones, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`제품 카드 저장 실패 ${res.status} ${await res.text()}`);
    const kept = new Set(storedPaths(zones));
    await removeFiles(storedPaths(current.zones).filter((p) => !kept.has(p)));
  } catch (error) {
    await removeFiles(uploaded);
    throw error;
  }
}

/** 고쳐 둔 카드를 지워 코드에 적힌 원래 묶음으로 되돌린다 */
export async function resetProductCards(slug: string) {
  await requireAdmin();
  if (!productBySlug(slug)) return;
  const res = await db(`/rest/v1/site_product_cards?slug=eq.${slug}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!res.ok) throw new Error(`제품 카드 되돌리기 실패 ${res.status} ${await res.text()}`);
  await removeFiles(((await res.json()) as { zones: StoredZones }[]).flatMap((r) => storedPaths(r.zones)));
}
