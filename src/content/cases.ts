import type { ProductSlug } from "./products";

// 시공사례. 사업주 제공 실제 설치 사진 (2026-12-01 등록).
// 지역·규격·작업 내용은 확인 전이라 비워 두면 화면에서 숨긴다.
export type InstallationCase = {
  slug: string;
  title: string;
  /** 4종 제품 중 하나일 때만. 파레트랙이나 종류를 모르는 랙은 null */
  product: ProductSlug | null;
  /** 화면에 보이는 제품 이름 (예: 파레트랙, 랙, 조립식앵글) */
  kind: string;
  purpose: string;
  region: string;
  spec: string;
  work: string;
  images: { src: string; alt: string }[]; // 첫 번째가 대표 이미지
  date: string; // YYYY-MM-DD 등록일
  isSample: boolean;
};

export const purposes = ["창고", "가정", "매장", "사무실", "공장", "기타"] as const;

const real = (c: Omit<InstallationCase, "region" | "spec" | "work" | "date" | "isSample">): InstallationCase => ({
  region: "",
  spec: "",
  work: "",
  date: "2026-12-01",
  isSample: false,
  ...c,
});

// 등록일이 같으면 이 순서대로 보인다 — 메인 첫 3건이 창고·가정·다른 종류로 섞이게 배치
export const cases: InstallationCase[] = [
  {
    ...real({
      slug: "office-assembly-angle-620",
      title: "청회색 조립식앵글 620 합판 선반 설치",
      product: "assembly-angle",
      kind: "조립식앵글",
      purpose: "사무실",
      images: [
        { src: "/cases/office-assembly-angle-620.webp", alt: "실내에 두 줄로 설치한 청회색 조립식앵글 3단 합판 선반" },
        { src: "/cases/office-assembly-angle-620-room.webp", alt: "벽면을 따라 청회색 조립식앵글 선반을 둘러 설치한 실내" },
        { src: "/cases/office-assembly-angle-620-side.webp", alt: "청회색 조립식앵글 선반의 기둥과 합판 선반 근접 모습" },
      ],
    }),
    date: "2026-12-05",
  },
  real({
    slug: "cold-storage-pallet-rack",
    title: "저온창고 파레트랙 설치",
    product: null,
    kind: "파레트랙",
    purpose: "창고",
    images: [{ src: "/cases/cold-storage-pallet-rack.webp", alt: "저온창고에 설치한 파란 기둥·주황 빔의 파레트랙" }],
  }),
  real({
    slug: "balcony-assembly-angle",
    title: "아파트 베란다 조립식앵글 선반 설치",
    product: "assembly-angle",
    kind: "조립식앵글",
    purpose: "가정",
    images: [{ src: "/cases/balcony-assembly-angle.webp", alt: "아파트 베란다 벽 사이에 맞춰 설치한 백색 조립식앵글 4단 선반" }],
  }),
  real({
    // 경량·중량 구분: 받침대 양끝 체결 구멍 2개 = 경량랙, 3개 = 중량랙 (사진 확대 판독, 2026-12-07)
    slug: "cold-storage-white-rack",
    title: "저온창고 백색 중량랙 설치",
    product: "heavy-rack",
    kind: "중량랙",
    purpose: "창고",
    images: [{ src: "/cases/cold-storage-white-rack.webp", alt: "저온창고 벽면을 따라 이어 설치한 백색 중량랙" }],
  }),
  real({
    slug: "cold-storage-assembly-angle",
    title: "저온창고 조립식앵글 선반 설치",
    product: "assembly-angle",
    kind: "조립식앵글",
    purpose: "창고",
    images: [{ src: "/cases/cold-storage-assembly-angle.webp", alt: "저온창고에 아연 조립식앵글로 만든 선반" }],
  }),
  real({
    slug: "white-rack",
    title: "백색 중량랙 설치",
    product: "heavy-rack",
    kind: "중량랙",
    purpose: "창고",
    images: [{ src: "/cases/white-rack.webp", alt: "실내 보관실 벽면에 이어 설치한 백색 3단 중량랙" }],
  }),
  real({
    slug: "storage-room-assembly-angle",
    title: "보관실 조립식앵글 선반 설치",
    product: "assembly-angle",
    kind: "조립식앵글",
    purpose: "창고",
    images: [{ src: "/cases/storage-room-assembly-angle.webp", alt: "보관실 벽면에 설치한 백색 조립식앵글 5단 합판 선반" }],
  }),
  real({
    slug: "white-steel-rack",
    title: "백색 철판 선반 경량랙 설치",
    product: "light-rack",
    kind: "경량랙",
    purpose: "창고",
    images: [{ src: "/cases/white-steel-rack.webp", alt: "타일 벽 보관 공간에 설치한 백색 철판 선반 5단 경량랙" }],
  }),
  // 제품 대표 사진과 같은 실물 사진. 지역·용도는 확인 전
  real({
    slug: "boltless-angle-shelves",
    title: "무볼트앵글 합판 선반 제작",
    product: "boltless-angle",
    kind: "무볼트앵글",
    purpose: "기타",
    images: [{ src: "/cases/boltless-angle-lineup.webp", alt: "합판 선반을 끼운 백색 무볼트앵글 선반 여러 대" }],
  }),
  // 추가 사진(바퀴 달린 랙·경량랙·중량랙·곤돌라). 지역·규격·작업 내용은 확인 전
  real({
    slug: "wheeled-rack",
    title: "바퀴 달린 이동식 경량랙 설치",
    product: "light-rack",
    kind: "경량랙",
    purpose: "창고",
    images: [
      { src: "/cases/wheeled-rack.webp", alt: "하단에 바퀴를 단 백색 5단 이동식 랙을 이어 붙여 놓은 모습" },
      { src: "/cases/wheeled-rack-hall.webp", alt: "넓은 보관 공간에 줄지어 놓은 백색 랙과 바퀴 달린 랙" },
    ],
  }),
  real({
    slug: "light-rack-warehouse",
    title: "창고 경량랙 설치",
    product: "light-rack",
    kind: "경량랙",
    purpose: "창고",
    images: [{ src: "/cases/light-rack-warehouse.webp", alt: "블록 벽 창고에 이어 설치한 백색 경량랙 4단 선반" }],
  }),
  real({
    slug: "light-rack-office",
    title: "사무 공간 경량랙 설치",
    product: "light-rack",
    kind: "경량랙",
    purpose: "사무실",
    images: [{ src: "/cases/light-rack-office.webp", alt: "실내 보관 공간에 줄지어 설치한 백색 경량랙 선반" }],
  }),
  real({
    slug: "light-rack-room",
    title: "실내 보관실 경량랙 설치",
    product: "light-rack",
    kind: "경량랙",
    purpose: "사무실",
    images: [{ src: "/cases/light-rack-room.webp", alt: "실내 벽면을 따라 5대를 이어 설치한 백색 경량랙 6단 선반" }],
  }),
  real({
    slug: "heavy-rack-office",
    title: "사무실 중량랙 설치",
    product: "heavy-rack",
    kind: "중량랙",
    purpose: "사무실",
    images: [{ src: "/cases/heavy-rack-office.webp", alt: "사무실 바닥에 3대를 이어 설치한 백색 중량랙 4단 선반" }],
  }),
  real({
    slug: "gondola-shelves",
    title: "매장 곤돌라 선반 설치",
    product: null,
    kind: "곤돌라 선반",
    purpose: "매장",
    images: [
      { src: "/cases/gondola-shelves.webp", alt: "매장 통로 양쪽에 설치한 망 뒷판 곤돌라 선반" },
      { src: "/cases/gondola-shelves-window.webp", alt: "창가 벽을 따라 설치한 망 뒷판 곤돌라 선반" },
    ],
  }),
];

export const caseBySlug = (slug: string) => cases.find((c) => c.slug === slug);

export function filterCases(list: InstallationCase[], product?: string, purpose?: string) {
  return list
    .filter((c) => (!product || c.product === product) && (!purpose || c.purpose === purpose))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** 쪽 나누기. page는 1부터, 범위를 벗어나거나 숫자가 아니면 가까운 쪽으로 맞춘다 */
export function paginate<T>(list: T[], page: number, perPage: number) {
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(pages, Math.max(1, Math.floor(page) || 1));
  return { items: list.slice((current - 1) * perPage, current * perPage), page: current, pages };
}
