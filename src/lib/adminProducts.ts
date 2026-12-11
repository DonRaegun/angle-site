import "server-only";
import { randomBytes } from "node:crypto";
import { productBySlug } from "@/content/products";
import { requireAdmin } from "./admin";
import { photoExt, removeFiles, uploadPhoto, type CasePhoto } from "./adminCases";
import { db } from "./quoteStore";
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
