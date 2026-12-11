import "server-only";
import { randomBytes } from "node:crypto";
import { requireAdmin } from "./admin";
import type { CaseInput } from "./caseInput";
import { MAX_CASE_PHOTOS } from "./caseInput";
import { db } from "./quoteStore";
import { CASE_COLUMNS, imageKey, type CaseRow, type StoredImage } from "./siteCases";

export type CasePhoto = { type: string; bytes: Buffer };

export const photoExt = (type: string) => (type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp");
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const json = { "Content-Type": "application/json" };

export async function removeFiles(paths: string[]) {
  if (!paths.length) return;
  const res = await db("/storage/v1/object/case-photos", { method: "DELETE", headers: json, body: JSON.stringify({ prefixes: paths }) });
  if (!res.ok) console.error("사진 삭제 실패", res.status, await res.text());
}
/** 저장소에 올린 사진만 지울 수 있다 (사이트 안의 기존 사진은 파일을 그대로 둔다) */
const stored = (images: StoredImage[]) => images.flatMap((i) => (i.path ? [i.path] : []));

export async function uploadPhoto(path: string, p: CasePhoto) {
  const res = await db(`/storage/v1/object/case-photos/${path}`, { method: "POST", headers: { "Content-Type": p.type, "x-upsert": "true" }, body: new Uint8Array(p.bytes) });
  if (!res.ok) throw new Error(`사진 올리기 실패 ${res.status} ${await res.text()}`);
}

/** 관리 화면용: 사례 전체 (캐시 없이 바로 읽는다) */
export async function listCases(): Promise<CaseRow[]> {
  await requireAdmin();
  const res = await db(`/rest/v1/site_cases?select=${CASE_COLUMNS}&order=created_at.desc&limit=500`);
  if (!res.ok) throw new Error(`시공사례 읽기 실패 ${res.status} ${await res.text()}`);
  return res.json();
}

export async function getCase(slug: string): Promise<CaseRow | undefined> {
  await requireAdmin();
  if (!SLUG.test(slug)) return undefined;
  const res = await db(`/rest/v1/site_cases?select=${CASE_COLUMNS}&slug=eq.${slug}`);
  if (!res.ok) throw new Error(`시공사례 읽기 실패 ${res.status} ${await res.text()}`);
  return ((await res.json()) as CaseRow[])[0];
}

/** 사진을 올리고 사례 한 건을 저장한다. 저장에 실패하면 올린 사진도 지운다 */
export async function addCase(input: CaseInput, photos: CasePhoto[]) {
  await requireAdmin();
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); // YYYY-MM-DD
  const slug = `c${date.replaceAll("-", "")}-${randomBytes(3).toString("hex")}`;
  const images = photos.map((p, i) => ({ path: `${slug}/${i + 1}.${photoExt(p.type)}`, alt: i === 0 ? input.title : `${input.title} ${i + 1}` }));
  const done: string[] = [];
  try {
    for (const [i, p] of photos.entries()) {
      await uploadPhoto(images[i].path, p);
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

/**
 * 글과 사진을 고친다. order는 사진 순서(첫 번째가 대표): 기존 사진은 imageKey, 새 사진은 "new:번호"(photos의 번호).
 * order에 없는 기존 사진은 지운다.
 */
export async function editCase(slug: string, input: CaseInput, order: string[], photos: CasePhoto[]) {
  const row = await getCase(slug);
  if (!row) throw new Error("수정할 사례를 찾지 못함");
  const alt = (i: number) => (i === 0 ? input.title : `${input.title} ${i + 1}`);
  const uploaded: string[] = [];
  const images: StoredImage[] = [];
  const seen = new Set<string>();
  try {
    for (const token of order) {
      if (seen.has(token)) continue;
      seen.add(token);
      const n = token.startsWith("new:") ? Number(token.slice(4)) : -1;
      if (n >= 0) {
        const p = photos[n];
        if (!p) continue;
        const path = `${slug}/${randomBytes(4).toString("hex")}.${photoExt(p.type)}`;
        await uploadPhoto(path, p);
        uploaded.push(path);
        images.push({ path, alt: alt(images.length) });
      } else {
        const old = row.images.find((i) => imageKey(i) === token);
        if (old) images.push({ ...old, alt: alt(images.length) });
      }
    }
    if (images.length < 1 || images.length > MAX_CASE_PHOTOS) throw new Error("사진 수가 맞지 않음");
    const res = await db(`/rest/v1/site_cases?slug=eq.${slug}`, {
      method: "PATCH",
      headers: { ...json, Prefer: "return=minimal" },
      body: JSON.stringify({ title: input.title, product: input.product, kind: input.kind, purpose: input.purpose, region: input.region, work: input.work, images }),
    });
    if (!res.ok) throw new Error(`사례 수정 실패 ${res.status} ${await res.text()}`);
  } catch (error) {
    await removeFiles(uploaded);
    throw error;
  }
  const kept = new Set(images.map(imageKey));
  await removeFiles(stored(row.images.filter((i) => !kept.has(imageKey(i)))));
}

export async function removeCase(slug: string) {
  await requireAdmin();
  if (!SLUG.test(slug)) return;
  const res = await db(`/rest/v1/site_cases?slug=eq.${slug}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!res.ok) throw new Error(`사례 삭제 실패 ${res.status} ${await res.text()}`);
  const rows = (await res.json()) as Pick<CaseRow, "images">[];
  await removeFiles(rows.flatMap((r) => stored(r.images)));
}
