import { purposes } from "../content/cases";
import { productBySlug, type ProductSlug } from "../content/products";

export const MAX_CASE_PHOTOS = 5;
export const MAX_CASE_PHOTO_BYTES = 1.5 * 1024 * 1024; // 브라우저에서 줄여 보내므로 보통 수백 KB

export type CaseInput = { title: string; product: ProductSlug | null; kind: string; purpose: string; region: string; work: string };
export type CaseFields = Record<"title" | "product" | "kind" | "purpose" | "region" | "work", string>;

/** 관리 화면 입력을 사례 한 건으로. 제목을 비우면 "창고 중량랙 설치"처럼 만든다 */
export function parseCase(f: CaseFields): { ok: true; value: CaseInput } | { ok: false; error: string } {
  const t = (s: string, max: number) => s.trim().slice(0, max);
  const product = productBySlug(f.product);
  const kind = product ? product.name : t(f.kind, 20);
  if (!kind) return { ok: false, error: "제품 종류를 골라 주세요. 목록에 없으면 이름을 직접 적어 주세요." };
  if (!(purposes as readonly string[]).includes(f.purpose)) return { ok: false, error: "설치 장소(용도)를 골라 주세요." };
  return {
    ok: true,
    value: {
      title: t(f.title, 60) || `${f.purpose} ${kind} 설치`,
      product: product?.slug ?? null,
      kind,
      purpose: f.purpose,
      region: t(f.region, 30),
      work: t(f.work, 500),
    },
  };
}
