// 업체 정보는 이 파일 한 곳에서만 관리한다 (Phase 2에서 DB business_settings로 이전).
// "[미확정]" 값은 사업주 확인 전 자리표시자다. `npm run check:launch`가 남은 자리표시자를 찾아낸다.
export const TBD = "[미확정]";

/** 화면 표시용: 미확정 값은 손님에게 "[미확정]" 대신 안내 문구로 보여 준다. 원본 TBD는 그대로 두어 check:launch가 계속 잡아낸다. */
export const isTBD = (v: string) => v.includes(TBD);
export const orElse = (v: string, fallback: string) => (isTBD(v) ? fallback : v);
export const CONSULT = "상담 시 안내해 드립니다.";

export const business = {
  name: "대한앵글",
  shortName: "대한앵글",
  tagline: "앵글·랙 맞춤 제작, 출장 설치",
  phone: "01054069806", // 대표번호(휴대폰) — 비어 있으면 전화 버튼 대신 안내 문구 표시
  phoneDisplay: "010-5406-9806",
  address: "대전광역시 대덕구 대전로 1086",
  addressDetail: "(지번: 오정동 439-16)",
  mapUrlNaver: "https://map.naver.com/p/entry/place/16006303", // 네이버 지도 장소 링크
  mapUrlKakao: "", // 카카오맵 장소 링크
  hours: [
    { label: "평일", value: TBD },
    { label: "토요일", value: TBD },
    { label: "일요일·공휴일", value: TBD },
  ],
  ownerName: "공영우",
  bizRegNo: TBD,
  email: "kyw86700@hanmail.net", // 사업주 요청으로 사이트에 표시 (2026-12-01). 견적 알림도 이 주소(.env.local QUOTE_NOTIFY_EMAIL)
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
