import type { ProductSlug } from "./products";

// 시공사례. 현재는 화면 확인용 예시(isSample)뿐이며 공개 배포 전 반드시 삭제한다.
export type InstallationCase = {
  slug: string;
  title: string;
  product: ProductSlug;
  purpose: string;
  region: string;
  spec: string;
  work: string;
  images: { src: string; alt: string }[]; // 첫 번째가 대표 이미지
  date: string; // YYYY-MM-DD
  isSample: boolean;
};

export const purposes = ["창고", "가정", "매장", "사무실", "공장", "기타"] as const;

export const cases: InstallationCase[] = [
  {
    slug: "sample-1",
    title: "예시 사례 1 (화면 확인용)",
    product: "boltless-angle",
    purpose: "가정",
    region: "예시 지역",
    spec: "예시 규격",
    work: "실제 시공사례가 아닌 화면 확인용 예시입니다.",
    images: [],
    date: "2026-11-30",
    isSample: true,
  },
  {
    slug: "sample-2",
    title: "예시 사례 2 (화면 확인용)",
    product: "heavy-rack",
    purpose: "창고",
    region: "예시 지역",
    spec: "예시 규격",
    work: "실제 시공사례가 아닌 화면 확인용 예시입니다.",
    images: [],
    date: "2026-11-29",
    isSample: true,
  },
];

export const caseBySlug = (slug: string) => cases.find((c) => c.slug === slug);

export function filterCases(list: InstallationCase[], product?: string, purpose?: string) {
  return list
    .filter((c) => (!product || c.product === product) && (!purpose || c.purpose === purpose))
    .sort((a, b) => b.date.localeCompare(a.date));
}
