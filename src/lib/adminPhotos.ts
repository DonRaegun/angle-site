import "server-only";
import type { CasePhoto } from "./adminCases";
import { MAX_CASE_PHOTO_BYTES } from "./caseInput";

const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"];

/** 폼의 사진 파일을 읽는다. 사진 종류와 크기가 맞지 않으면 안내 문구를 돌려준다 */
export async function readPhotos(formData: FormData, max: number): Promise<{ ok: true; photos: CasePhoto[] } | { ok: false; error: string }> {
  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > max) return { ok: false, error: `사진은 ${max}장까지 올릴 수 있어요.` };
  if (files.some((f) => !PHOTO_TYPES.includes(f.type) || f.size > MAX_CASE_PHOTO_BYTES)) return { ok: false, error: "사진 파일을 확인해 주세요. 사진(JPG·PNG·WEBP)만 올릴 수 있어요." };
  return { ok: true, photos: await Promise.all(files.map(async (f) => ({ type: f.type, bytes: Buffer.from(await f.arrayBuffer()) }))) };
}
