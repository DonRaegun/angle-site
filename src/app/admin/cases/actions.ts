"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { addCase, editCase, removeCase } from "@/lib/adminCases";
import { MAX_CASE_PHOTO_BYTES, MAX_CASE_PHOTOS, parseCase } from "@/lib/caseInput";

export type CaseState = { status: "idle" } | { status: "done" } | { status: "error"; message: string };

const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"];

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

  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { status: "error", message: "사진을 한 장 이상 골라 주세요." };
  if (files.length > MAX_CASE_PHOTOS) return { status: "error", message: `사진은 ${MAX_CASE_PHOTOS}장까지 올릴 수 있어요.` };
  if (files.some((f) => !PHOTO_TYPES.includes(f.type) || f.size > MAX_CASE_PHOTO_BYTES)) return { status: "error", message: "사진 파일을 확인해 주세요. 사진(JPG·PNG·WEBP)만 올릴 수 있어요." };

  try {
    const photos = await Promise.all(files.map(async (f) => ({ type: f.type, bytes: Buffer.from(await f.arrayBuffer()) })));
    await addCase(parsed.value, photos);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return { status: "error", message: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  refresh();
  return { status: "done" };
}

export async function saveCase(slug: string, _: CaseState, formData: FormData): Promise<CaseState> {
  const parsed = fields(formData);
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    await editCase(slug, parsed.value);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return { status: "error", message: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  refresh();
  redirect("/admin/cases");
}

export async function deleteCase(formData: FormData) {
  await removeCase(String(formData.get("slug") ?? ""));
  refresh();
}
