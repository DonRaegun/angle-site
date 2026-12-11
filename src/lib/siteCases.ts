import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cases, type InstallationCase } from "@/content/cases";
import { db, storeConfigured } from "./quoteStore";

/** 저장소에 올린 사진은 path, 사이트 안에 있던 기존 사진은 src */
export type StoredImage = { path?: string; src?: string; alt: string };
export type CaseRow = {
  slug: string; date: string; title: string; product: InstallationCase["product"]; kind: string; purpose: string;
  region: string; work: string; images: StoredImage[];
};

export const CASE_COLUMNS = "slug,date,title,product,kind,purpose,region,work,images";
export const photoUrl = (path: string) => `${process.env.SUPABASE_URL}/storage/v1/object/public/case-photos/${path}`;
export const imageSrc = (i: StoredImage) => i.src ?? photoUrl(i.path!);
/** 사진을 구별하는 값 (수정 화면에서 순서·삭제를 서버로 보낼 때 쓴다) */
export const imageKey = (i: StoredImage) => i.path ?? i.src ?? "";

export const toCase = (r: CaseRow): InstallationCase => ({
  slug: r.slug, title: r.title, product: r.product, kind: r.kind, purpose: r.purpose, region: r.region, spec: "", work: r.work,
  images: r.images.map((i) => ({ src: imageSrc(i), alt: i.alt })), date: r.date, isSample: false,
});

/** 관리 화면에서 관리하는 사례. 읽지 못하면 null (코드의 기존 사례를 대신 보여 준다) */
async function managedCases(): Promise<InstallationCase[] | null> {
  "use cache";
  cacheTag("cases");
  cacheLife("minutes"); // 읽기에 실패해도 금방 다시 읽는다
  if (!storeConfigured()) return null;
  try {
    const res = await db(`/rest/v1/site_cases?select=${CASE_COLUMNS}&order=created_at.desc&limit=500`);
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return ((await res.json()) as CaseRow[]).map(toCase);
  } catch (error) {
    console.error("시공사례 읽기 실패", error);
    return null;
  }
}

// shortcut: 표가 비어 있으면 코드의 기존 사례를 보여 준다. 사례를 모두 지우면 기존 사례가 다시 보이니, 코드의 목록을 없앨 때 함께 정리한다
export const allCases = async () => {
  const managed = await managedCases();
  return managed?.length ? managed : cases;
};
export const caseBySlug = async (slug: string) => (await allCases()).find((c) => c.slug === slug);
