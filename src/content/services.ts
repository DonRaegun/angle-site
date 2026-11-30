// 제공 서비스 4종 (기획서 기준). 메인·업체 소개에서 같이 쓴다.
export const services = [
  {
    no: "01",
    title: "기성 제품 판매",
    body: "조립식앵글, 무볼트앵글, 경량랙, 중량랙 기성 제품을 판매합니다.",
    href: "/products",
    link: "제품 보기",
  },
  {
    no: "02",
    title: "맞춤 제작",
    body: "설치할 공간과 보관할 물건에 맞춰 가로·깊이·높이와 단수를 정해 제작합니다.",
    href: "/quote?type=custom",
    link: "제작 문의",
  },
  {
    no: "03",
    title: "자재 판매·가공",
    body: "앵글과 관련 자재를 판매하고 필요한 길이로 절단·가공합니다.",
    href: "/materials",
    link: "자재 안내",
  },
  {
    no: "04",
    title: "출장 조립·설치",
    body: "현장에 방문해 조립하고 설치합니다. 가능 지역은 전화로 확인해 주세요.",
    href: "/quote?type=install",
    link: "설치 문의",
  },
] as const;
