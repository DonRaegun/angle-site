// 제공 서비스 3종. 메인·업체 소개에서 같이 쓴다.
// 미리 만들어 둔 기성 제품은 팔지 않는다 — 모두 앵글을 잘라 맞춤 제작한다.
export const services = [
  {
    no: "01",
    title: "맞춤 제작",
    body: "설치할 공간과 보관할 물건에 맞춰 앵글을 필요한 길이로 잘라 가로·깊이·높이와 단수를 정해 제작합니다.",
    href: "/quote?type=custom",
    link: "제작 문의",
  },
  {
    no: "02",
    title: "출장 조립·설치",
    body: "현장에 방문해 조립하고 설치합니다. 가능 지역은 전화로 확인해 주세요.",
    href: "/quote?type=install",
    link: "설치 문의",
  },
  {
    no: "03",
    title: "방문·출장 상담",
    body: "가게에 오시거나 현장으로 찾아가 공간을 보고 상담해 드립니다. 방문 전에 전화로 일정을 확인해 주세요.",
    href: "/about#location",
    link: "오시는 길",
  },
] as const;
