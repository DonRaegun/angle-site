import { TBD } from "./business";
import type { Img } from "./images";

// 제품군 4종. 섹션 구성은 기획서 5.2 그대로이며 제품마다 다르다.
// 설명 문구는 기획서에 적힌 일반 구조만 사용했다. 규격·두께·하중 등 수치는 사업주 확인 전까지 TBD.
export type ProductSlug = "assembly-angle" | "boltless-angle" | "light-rack" | "heavy-rack";

export type Product = {
  slug: ProductSlug;
  name: string;
  summary: string;
  /** 기획서에 적힌 구조상 특징만 (수치·하중 금지) */
  features: string[];
  /** 대표 사진 — 없으면 자리표시자 */
  image?: Img;
  sections: { title: string; body: string }[];
  /** 규격별 색상 사진 묶음 (있는 제품만). note: 실물 사진이 아닐 때 표시 */
  variantGroups?: { title: string; items: { label: string; img: Img; note?: string }[] }[];
  variantsNote?: string;
  /** 사진 묶음 제목. 구역 이름은 모든 제품이 "규격 및 색상" 또는 "부품 구성" 둘 중 하나 (없으면 "규격 및 색상") */
  variantsTitle?: string;
};

// 조립식앵글 규격·색상 (사업주 확인 2026-12-01). 620·420은 길이가 아니라 앵글 크기 규격. 아연은 620만.
export const assemblyAngle = {
  sizes: ["620", "420"],
  colors: [
    { value: "bluegray", label: "청회색", note: "기본" },
    { value: "white", label: "백색" },
    { value: "zinc", label: "아연", note: "620만" },
  ],
  zincSizes: ["620"],
} as const;

// 무볼트앵글 가로·깊이 규격 mm (사업주 확인 2026-12-03): 300~1200 100 단위 + 450
export const boltlessSizes = [300, 400, 450, 500, 600, 700, 800, 900, 1000, 1100, 1200] as const;

const rackHeights = [900, 1200, 1500, 1800, 2100, 2400];
/** 규격에서 고르는 치수 mm. 없는 치수(무볼트 높이 등)는 직접 입력. 경량·중량랙은 사업주 제공 사양표(2026-12-07) */
/** 선반에 까는 판 (사업주 쪽 확인 2026-12-14: 주로 쓰는 3가지). 무볼트·조립식만 고른다 — 랙은 규격품 */
export const boards = [
  { value: "plywood", label: "합판" },
  { value: "film", label: "시트지 합판" },
  { value: "black", label: "검은색 코팅 합판" },
] as const;
export const hasBoard = (product: string) => product === "assembly-angle" || product === "boltless-angle";

export const specSizes: Partial<Record<ProductSlug, { width: readonly number[]; depth: readonly number[]; height?: readonly number[] }>> = {
  "boltless-angle": { width: boltlessSizes, depth: boltlessSizes },
  "light-rack": { width: [600, 800, 900, 1000, 1200], depth: [300, 400, 450, 600], height: rackHeights },
  "heavy-rack": { width: [900, 1200, 1500, 1800], depth: [450, 600, 900], height: rackHeights },
};

export const products: Product[] = [
  {
    slug: "assembly-angle",
    name: "조립식앵글",
    summary: "구멍이 뚫린 앵글을 볼트·너트로 체결하는 방식. 원하는 길이로 절단해 맞춤 제작합니다.",
    features: ["볼트·너트 체결 구조", "원하는 길이로 절단 가공", "620은 청회색·백색·아연, 420은 청회색·백색"],
    image: { src: "/cases/office-assembly-angle-620.webp", alt: "실내에 두 줄로 설치한 청회색 조립식앵글 합판 선반 (실제 시공 사진)" },
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "앵글 규격", body: "620, 420 두 가지 규격이 있습니다. 숫자는 길이가 아니라 앵글 크기 규격이며, 길이는 필요한 만큼 잘라 드립니다." },
      { title: "색상", body: "청회색(기본), 백색, 아연이 있습니다. 아연은 620 규격만 있습니다." },
      { title: "자재 두께", body: TBD },
      { title: "볼트·너트 체결 방식", body: "앵글과 앵글을 볼트·너트로 고정해 조립합니다. 세부 체결 방식은 " + TBD },
      { title: "절단 및 맞춤 가공", body: "필요한 길이에 맞춰 절단·가공합니다. 가공 범위는 " + TBD },
      { title: "선반 재질", body: TBD },
      { title: "보강 부품", body: TBD },
      { title: "활용 사례", body: TBD },
    ],
    // 사업주 제공 사진 (2026-12-01). 420 청회색은 실물 사진(2026-12-05)의 배경을 바꾼 것
    variantGroups: [
      {
        title: "620 규격",
        items: [
          { label: "청회색", img: { src: "/products/assembly-angle/620-bluegray.webp", alt: "조립식앵글 620 규격 청회색" } },
          { label: "백색", img: { src: "/products/assembly-angle/620-white.webp", alt: "조립식앵글 620 규격 백색" } },
          { label: "아연", img: { src: "/products/assembly-angle/620-zinc.webp", alt: "조립식앵글 620 규격 아연" } },
        ],
      },
      {
        title: "420 규격",
        items: [
          { label: "청회색", img: { src: "/products/assembly-angle/420-bluegray.webp", alt: "조립식앵글 420 규격 청회색 (실물 사진, 배경 교체)" } },
          { label: "백색", img: { src: "/products/assembly-angle/420-white.webp", alt: "조립식앵글 420 규격 백색" } },
        ],
      },
    ],
    variantsNote: "620·420은 길이가 아니라 앵글 크기 규격입니다. 아연은 620 규격만 있습니다.",
  },
  {
    slug: "boltless-angle",
    name: "무볼트앵글",
    summary: "볼트 없이 부품을 끼워 조립하는 앵글 선반. 선반 높이를 단별로 조절할 수 있습니다.",
    // 사업주 확인(2026-12-01): 가로·깊이는 보통 100mm 단위 규격, 높이는 단별 조절. 프레임은 백색 단일. 최소·최대는 미확인
    // 문구는 불리한 표현 없이 "고를 수 있다"로 쓴다 (사업주 요청)
    features: ["볼트 없이 끼워 조립", "선반 높이 단별 조절", "가로·깊이 300~1200mm(100mm 단위), 450mm"],
    image: { src: "/products/boltless-angle/lineup.webp", alt: "합판 선반을 끼운 백색 무볼트앵글 선반 여러 대 (실제 제품 사진)" },
    variantsTitle: "부품 구성",
    variantsNote: "기둥 앵글에 가로·깊이 받침대를 끼워 조립합니다.",
    variantGroups: [
      {
        title: "백색 부품",
        items: [
          { label: "기둥 앵글", img: { src: "/products/boltless-angle/post-white.webp", alt: "백색 무볼트앵글 기둥 (실물 사진 보정)" } },
          { label: "가로·깊이 받침대", img: { src: "/products/boltless-angle/beam-white.webp", alt: "백색 무볼트앵글 받침대 끝 끼움 부분 (실물 사진 보정)" } },
          { label: "연결대", img: { src: "/products/boltless-angle/tie-white.webp", alt: "백색 무볼트앵글 연결대 (실제 제품 사진, 배경만 교체)" } },
        ],
      },
    ],
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "끼움 방식의 조립 구조", body: "볼트 없이 기둥에 부품을 끼워 조립합니다. 세부 구조는 " + TBD },
      { title: "가로·깊이", body: "300~1200mm (100mm 단위), 450mm" },
      { title: "높이", body: "선반 간격을 단별로 조절합니다." },
      { title: "프레임 색상", body: "백색" },
      { title: "선반 단수", body: TBD },
      { title: "선반 재질", body: TBD },
      { title: "활용 사례", body: TBD },
    ],
  },
  {
    slug: "light-rack",
    name: "경량랙",
    summary: "기둥 프레임과 빔으로 구성된 랙. 독립형과 연결형으로 구성할 수 있습니다.",
    features: ["기둥 프레임과 빔 구조", "독립형·연결형 구성", "창고·매장 보관"],
    image: { src: "/cases/light-rack-office.webp", alt: "실내 보관 공간에 줄지어 설치한 백색 경량랙 선반 (실제 시공 사진)" },
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "독립형·연결형", body: "한 대만 쓰는 독립형과 옆으로 이어 붙이는 연결형이 있습니다. 연결 방식은 " + TBD },
      { title: "기둥 및 빔 구조", body: TBD },
      { title: "선반 규격", body: "가로 600·800·900·1000·1200mm, 깊이 300·400·450·600mm, 높이 900~2400mm(300mm 단위) 중에서 골라 맞춰 드립니다." },
      { title: "선반 단수", body: TBD },
      { title: "연결 구성", body: TBD },
      // 하중은 출처가 확인된 값만 게시한다 (REQUIREMENTS 4장 #1)
      { title: "적재하중 정보", body: "적재하중은 제품 규격과 설치 조건에 따라 다르므로 상담 시 안내해 드립니다." },
      { title: "활용 사례", body: TBD },
    ],
  },
  {
    slug: "heavy-rack",
    name: "중량랙",
    summary: "무거운 물품 보관용 랙. 기둥·빔·보강 구조로 구성되며 독립형과 연결형이 있습니다.",
    features: ["무거운 물품 보관용", "기둥·빔·보강 구조", "독립형·연결형 구성"],
    image: { src: "/cases/heavy-rack-office.webp", alt: "사무실 바닥에 3대를 이어 설치한 백색 중량랙 4단 선반 (실제 시공 사진)" },
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "독립형·연결형", body: TBD },
      { title: "기둥 및 빔 구조", body: TBD },
      { title: "보강 구조", body: TBD },
      { title: "선반 규격", body: "가로 900·1200·1500·1800mm, 깊이 450·600·900mm, 높이 900~2400mm(300mm 단위) 중에서 골라 맞춰 드립니다." },
      { title: "적재하중 정보", body: "적재하중은 제품 규격과 설치 조건에 따라 다르므로 상담 시 안내해 드립니다." },
      { title: "설치 환경", body: TBD },
      { title: "활용 사례", body: TBD },
    ],
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
