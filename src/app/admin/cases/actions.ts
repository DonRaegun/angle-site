"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { addCase, editCase, removeCase } from "@/lib/adminCases";
import { readPhotos } from "@/lib/adminPhotos";
import { MAX_CASE_PHOTOS, parseCase } from "@/lib/caseInput";

export type CaseState = { status: "idle" } | { status: "done" } | { status: "error"; message: string };

const failed = (error: unknown): CaseState => {
  unstable_rethrow(error);
  console.error(error);
  return { status: "error", message: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
};

function refresh() {
  updateTag("cases"); // 사이트의 시공사례가 바로 바뀌게
  revalidatePath("/admin/cases");
}

const fields = (formData: FormData) => {
  const text = (k: string) => String(formData.get(k) ?? "");
  return parseCase({ title: text("title"), product: text("product"), kind: text("kind"), purpose: text("purpose"), region: text("region"), work: text("work") });
};

export async function submitCase(_: CaseState, formData: FormData): Promise<CaseState> {
  const parsed = fields(formData);
  if (!parsed.ok) return { status: "error", message: parsed.error };
  const read = await readPhotos(formData, MAX_CASE_PHOTOS);
  if (!read.ok) return { status: "error", message: read.error };
  if (read.photos.length === 0) return { status: "error", message: "사진을 한 장 이상 골라 주세요." };
  try {
    await addCase(parsed.value, read.photos);
  } catch (error) {
    return failed(error);
  }
  refresh();
  return { status: "done" };
}

/** 글과 사진(순서·추가·삭제)을 한 번에 저장 */
export async function saveCase(slug: string, _: CaseState, formData: FormData): Promise<CaseState> {
  const parsed = fields(formData);
  if (!parsed.ok) return { status: "error", message: parsed.error };
  const read = await readPhotos(formData, MAX_CASE_PHOTOS);
  if (!read.ok) return { status: "error", message: read.error };
  const order = formData.getAll("order").map(String);
  if (order.length < 1) return { status: "error", message: "사진은 한 장 이상 있어야 해요." };
  if (order.length > MAX_CASE_PHOTOS) return { status: "error", message: `사진은 ${MAX_CASE_PHOTOS}장까지 올릴 수 있어요.` };
  try {
    await editCase(slug, parsed.value, order, read.photos);
  } catch (error) {
    return failed(error);
  }
  refresh();
  redirect("/admin/cases");
}

export async function deleteCase(formData: FormData) {
  await removeCase(String(formData.get("slug") ?? ""));
  if (formData.get("back")) redirect("/admin/cases"); // 수정 화면에서 지우면 목록으로
  refresh();
}
