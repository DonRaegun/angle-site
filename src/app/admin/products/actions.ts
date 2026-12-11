"use server";

import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { resetProductPhoto, setProductPhoto } from "@/lib/adminProducts";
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
