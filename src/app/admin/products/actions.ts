"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { resetProductCards, resetProductPhoto, resetProductText, saveProductCards, setProductPhoto, setProductText } from "@/lib/adminProducts";
import { LIMITS, parseCards } from "@/lib/productCards";
import { parseProductText } from "@/lib/productText";
import { readPhotos } from "@/lib/adminPhotos";

export type ProductPhotoState = { status: "idle" } | { status: "done" } | { status: "error"; message: string };

function refresh() {
  updateTag("products"); // 사이트의 제품 사진이 바로 바뀌게
  revalidatePath("/admin/products");
}

export async function changeProductPhoto(slug: string, _: ProductPhotoState, formData: FormData): Promise<ProductPhotoState> {
  const read = await readPhotos(formData, 1);
  if (!read.ok) return { status: "error", message: read.error };
  if (read.photos.length !== 1) return { status: "error", message: "사진을 한 장 골라 주세요." };
  try {
    await setProductPhoto(slug, read.photos[0]);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return { status: "error", message: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  refresh();
  return { status: "done" };
}

export async function restoreProductPhoto(formData: FormData) {
  await resetProductPhoto(String(formData.get("slug") ?? ""));
  refresh();
}

/** 소개 문구·특징·상세 항목 저장 */
export async function saveProductText(slug: string, _: ProductPhotoState, formData: FormData): Promise<ProductPhotoState> {
  const text = (k: string) => String(formData.get(k) ?? "");
  const parsed = parseProductText({ summary: text("summary"), features: text("features"), titles: formData.getAll("title").map(String), bodies: formData.getAll("body").map(String) });
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    await setProductText(slug, parsed.value);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return { status: "error", message: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  refresh();
  redirect("/admin/products");
}

export async function restoreProductText(formData: FormData) {
  await resetProductText(String(formData.get("slug") ?? ""));
  refresh();
  redirect("/admin/products");
}

/** 규격 및 색상·부품 구성 카드 저장. data는 JSON, 새 사진 파일은 photos에 번호순으로 */
export async function saveCards(slug: string, _: ProductPhotoState, formData: FormData): Promise<ProductPhotoState> {
  const read = await readPhotos(formData, LIMITS.newPhotos);
  if (!read.ok) return { status: "error", message: read.error };
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("data") ?? ""));
  } catch {
    return { status: "error", message: "저장할 내용을 읽지 못했어요." };
  }
  const parsed = parseCards(raw, read.photos.length);
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    await saveProductCards(slug, parsed.value, read.photos);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return { status: "error", message: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  refresh();
  redirect("/admin/products");
}

export async function restoreCards(formData: FormData) {
  await resetProductCards(String(formData.get("slug") ?? ""));
  refresh();
  redirect("/admin/products");
}
