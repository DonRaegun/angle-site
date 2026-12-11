import "server-only";
import { randomBytes } from "node:crypto";
import { requireAdmin } from "./admin";
import type { CaseInput } from "./caseInput";
import { db } from "./quoteStore";
import { CASE_COLUMNS, type CaseRow } from "./siteCases";

export type CasePhoto = { type: string; bytes: Buffer };

const ext = (type: string) => (type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp");
const SLUG = /^c\d{8}-[0-9a-f]{6}$/;
const json = { "Content-Type": "application/json" };

async function removeFiles(paths: string[]) {
  if (!paths.length) return;
  const res = await db("/storage/v1/object/case-photos", { method: "DELETE", headers: json, body: JSON.stringify({ prefixes: paths }) });
  if (!res.ok) console.error("사례 사진 삭제 실패", res.status, await res.text());
}

/** 관리 화면용: 올린 사례 전체 (캐시 없이 바로 읽는다) */
export async function listUploadedCases(): Promise<CaseRow[]> {
  await requireAdmin();
  const res = await db(`/rest/v1/site_cases?select=${CASE_COLUMNS}&order=created_at.desc&limit=500`);
  if (!res.ok) throw new Error(`시공사례 읽기 실패 ${res.status} ${await res.text()}`);
  return res.json();
}

/** 사진을 올리고 사례 한 건을 저장한다. 저장에 실패하면 올린 사진도 지운다 */
export async function addCase(input: CaseInput, photos: CasePhoto[]) {
  await requireAdmin();
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); // YYYY-MM-DD
  const slug = `c${date.replaceAll("-", "")}-${randomBytes(3).toString("hex")}`;
  const images = photos.map((p, i) => ({ path: `${slug}/${i + 1}.${ext(p.type)}`, alt: i === 0 ? input.title : `${input.title} ${i + 1}` }));
  const done: string[] = [];
  try {
    for (const [i, p] of photos.entries()) {
      const res = await db(`/storage/v1/object/case-photos/${images[i].path}`, { method: "POST", headers: { "Content-Type": p.type }, body: new Uint8Array(p.bytes) });
      if (!res.ok) throw new Error(`사진 올리기 실패 ${res.status} ${await res.text()}`);
      done.push(images[i].path);
    }
    const res = await db("/rest/v1/site_cases", {
      method: "POST",
      headers: { ...json, Prefer: "return=minimal" },
      body: JSON.stringify({ slug, date, title: input.title, product: input.product, kind: input.kind, purpose: input.purpose, region: input.region, work: input.work, images }),
    });
    if (!res.ok) throw new Error(`사례 저장 실패 ${res.status} ${await res.text()}`);
  } catch (error) {
    await removeFiles(done);
    throw error;
  }
}

export async function removeCase(slug: string) {
  await requireAdmin();
  if (!SLUG.test(slug)) return;
  const res = await db(`/rest/v1/site_cases?slug=eq.${slug}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!res.ok) throw new Error(`사례 삭제 실패 ${res.status} ${await res.text()}`);
  const rows = (await res.json()) as Pick<CaseRow, "images">[];
  await removeFiles(rows.flatMap((r) => r.images.map((i) => i.path)));
}

export async function getUploadedCase(slug: string): Promise<CaseRow | undefined> {
  await requireAdmin();
  if (!SLUG.test(slug)) return undefined;
  const res = await db(`/rest/v1/site_cases?select=${CASE_COLUMNS}&slug=eq.${slug}`);
  if (!res.ok) throw new Error(`시공사례 읽기 실패 ${res.status} ${await res.text()}`);
  return ((await res.json()) as CaseRow[])[0];
}

/** 글 내용을 고친다. 사진은 그대로 (사진 설명은 제목을 따라간다) */
export async function editCase(slug: string, input: CaseInput) {
  const row = await getUploadedCase(slug);
  if (!row) throw new Error("수정할 사례를 찾지 못함");
  const images = row.images.map((im, i) => ({ path: im.path, alt: i === 0 ? input.title : `${input.title} ${i + 1}` }));
  const res = await db(`/rest/v1/site_cases?slug=eq.${slug}`, {
    method: "PATCH",
    headers: { ...json, Prefer: "return=minimal" },
    body: JSON.stringify({ title: input.title, product: input.product, kind: input.kind, purpose: input.purpose, region: input.region, work: input.work, images }),
  });
  if (!res.ok) throw new Error(`사례 수정 실패 ${res.status} ${await res.text()}`);
}
