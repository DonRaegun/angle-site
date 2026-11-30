// 업체 정보는 이 파일 한 곳에서만 관리한다 (Phase 2에서 DB business_settings로 이전).
// "[미확정]" 값은 사업주 확인 전 자리표시자다. `npm run check:launch`가 남은 자리표시자를 찾아낸다.
export const TBD = "[미확정]";

export const business = {
  name: "대한앵글",
  shortName: "대한앵글",
  tagline: "앵글·랙 제작, 자재 판매, 출장 설치",
  phone: "", // 예: "0212345678" — 비어 있으면 전화 버튼 대신 안내 문구 표시
  phoneDisplay: TBD,
  address: TBD,
  addressDetail: "",
  mapUrlNaver: "https://map.naver.com/p/entry/place/16006303", // 네이버 지도 장소 링크
  mapUrlKakao: "", // 카카오맵 장소 링크
  hours: [
    { label: "평일", value: TBD },
    { label: "토요일", value: TBD },
    { label: "일요일·공휴일", value: TBD },
  ],
  ownerName: TBD,
  bizRegNo: TBD,
  email: "",
  serviceArea: TBD,
  intro: TBD, // 업체 소개 문구 — 사실인 내용만
  privacyOfficer: TBD,
  retentionMonths: TBD,
};

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** 지도 링크: 등록된 장소 링크가 있으면 그것, 없으면 주소 검색 링크 */
export function mapUrl(): string | null {
  if (business.mapUrlNaver) return business.mapUrlNaver;
  if (business.mapUrlKakao) return business.mapUrlKakao;
  if (business.address && business.address !== TBD)
    return `https://map.naver.com/p/search/${encodeURIComponent(business.address)}`;
  return null;
}
