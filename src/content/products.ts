import { TBD } from "./business";
import type { Img } from "./images";

// 제품군 4종. 섹션 구성은 기획서 5.2 그대로이며 제품마다 다르다.
// 설명 문구는 기획서에 적힌 일반 구조만 사용했다. 규격·두께·하중 등 수치는 사업주 확인 전까지 TBD.
export type ProductSlug = "perforated-angle" | "boltless-angle" | "light-rack" | "heavy-rack";

export type Product = {
  slug: ProductSlug;
  name: string;
  summary: string;
  /** 기획서에 적힌 구조상 특징만 (수치·하중 금지) */
  features: string[];
  /** 대표 사진 — 없으면 자리표시자 */
  image?: Img;
  sections: { title: string; body: string }[];
};

export const products: Product[] = [
  {
    slug: "perforated-angle",
    name: "조립식앵글",
    summary: "구멍이 뚫린 앵글을 볼트·너트로 체결하는 방식. 원하는 길이로 절단해 맞춤 제작합니다.",
    features: ["볼트·너트 체결 구조", "원하는 길이로 절단 가공", "맞춤 제작에 적합"],
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "앵글 규격", body: TBD },
      { title: "자재 두께", body: TBD },
      { title: "볼트·너트 체결 방식", body: "앵글과 앵글을 볼트·너트로 고정해 조립합니다. 세부 체결 방식은 " + TBD },
      { title: "절단 및 맞춤 가공", body: "필요한 길이에 맞춰 절단·가공합니다. 가공 범위는 " + TBD },
      { title: "선반 재질", body: TBD },
      { title: "보강 부품", body: TBD },
      { title: "활용 사례", body: TBD },
    ],
  },
  {
    slug: "boltless-angle",
    name: "무볼트앵글",
    summary: "볼트 없이 부품을 끼워 조립하는 앵글 선반. 선반 높이를 단별로 조절할 수 있습니다.",
    features: ["볼트 없이 끼워 조립", "선반 높이 단별 조절", "가정·사무실 수납"],
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "끼움 방식의 조립 구조", body: "볼트 없이 기둥에 부품을 끼워 조립합니다. 세부 구조는 " + TBD },
      { title: "가로·깊이·높이", body: TBD },
      { title: "프레임 색상", body: TBD },
      { title: "선반 단수", body: TBD },
      { title: "선반 재질", body: TBD },
      { title: "단별 높이 조절", body: "선반마다 높이를 조절할 수 있습니다. 조절 간격은 " + TBD },
      { title: "활용 사례", body: TBD },
    ],
  },
  {
    slug: "light-rack",
    name: "경량랙",
    summary: "기둥 프레임과 빔으로 구성된 랙. 독립형과 연결형으로 구성할 수 있습니다.",
    features: ["기둥 프레임과 빔 구조", "독립형·연결형 구성", "창고·매장 보관"],
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "독립형·연결형", body: "한 대만 쓰는 독립형과 옆으로 이어 붙이는 연결형이 있습니다. 연결 방식은 " + TBD },
      { title: "기둥 및 빔 구조", body: TBD },
      { title: "선반 규격", body: TBD },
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
    sections: [
      { title: "제품 특징", body: TBD },
      { title: "독립형·연결형", body: TBD },
      { title: "기둥 및 빔 구조", body: TBD },
      { title: "보강 구조", body: TBD },
      { title: "선반 규격", body: TBD },
      { title: "적재하중 정보", body: "적재하중은 제품 규격과 설치 조건에 따라 다르므로 상담 시 안내해 드립니다." },
      { title: "설치 환경", body: TBD },
      { title: "활용 사례", body: TBD },
    ],
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
