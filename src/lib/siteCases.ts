import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cases, type InstallationCase } from "@/content/cases";
import { db, storeConfigured } from "./quoteStore";

export type CaseRow = {
  slug: string; date: string; title: string; product: InstallationCase["product"]; kind: string; purpose: string;
  region: string; work: string; images: { path: string; alt: string }[];
};

export const CASE_COLUMNS = "slug,date,title,product,kind,purpose,region,work,images";
export const photoUrl = (path: string) => `${process.env.SUPABASE_URL}/storage/v1/object/public/case-photos/${path}`;

export const toCase = (r: CaseRow): InstallationCase => ({
  slug: r.slug, title: r.title, product: r.product, kind: r.kind, purpose: r.purpose, region: r.region, spec: "", work: r.work,
  images: r.images.map((i) => ({ src: photoUrl(i.path), alt: i.alt })), date: r.date, isSample: false,
});

/** 관리 화면에서 올린 사례. 올리거나 지울 때 'cases' 태그를 새로 고친다. 읽지 못하면 코드의 기존 사례만 보이게 빈 목록 */
async function uploadedCases(): Promise<InstallationCase[]> {
  "use cache";
  cacheTag("cases");
  cacheLife("minutes"); // 읽기에 실패해 빈 목록이 저장돼도 금방 다시 읽는다
  if (!storeConfigured()) return [];
  try {
    const res = await db(`/rest/v1/site_cases?select=${CASE_COLUMNS}&order=created_at.desc&limit=500`);
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return ((await res.json()) as CaseRow[]).map(toCase);
  } catch (error) {
    console.error("시공사례 읽기 실패", error);
    return [];
  }
}

/** 올린 사례가 먼저(같은 날이면 앞에), 그다음 코드의 기존 사례 */
export const allCases = async () => [...(await uploadedCases()), ...cases];
export const caseBySlug = async (slug: string) => (await allCases()).find((c) => c.slug === slug);
