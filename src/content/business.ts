// 업체 정보는 이 파일 한 곳에서만 관리한다 (Phase 2에서 DB business_settings로 이전).
// "[미확정]" 값은 사업주 확인 전 자리표시자다. `npm run check:launch`가 남은 자리표시자를 찾아낸다.
export const TBD = "[미확정]";

/** 화면 표시용: 미확정 값은 손님에게 "[미확정]" 대신 안내 문구로 보여 준다. 원본 TBD는 그대로 두어 check:launch가 계속 잡아낸다. */
export const isTBD = (v: string) => v.includes(TBD);
export const orElse = (v: string, fallback: string) => (isTBD(v) ? fallback : v);
export const CONSULT = "상담 시 안내해 드립니다.";

export const business = {
  name: "대한앵글산업",
  shortName: "대한앵글산업",
  tagline: "앵글·랙 맞춤 제작, 출장 설치",
  phone: "01054069806", // 대표번호(휴대폰) — 비어 있으면 전화 버튼 대신 안내 문구 표시
  phoneDisplay: "010-5406-9806",
  address: "대전광역시 대덕구 대전로 1086",
  addressDetail: "(지번: 오정동 439-16)",
  mapUrlNaver: "https://map.naver.com/p/entry/place/16006303", // 네이버 지도 장소 링크
  mapUrlKakao: "", // 카카오맵 장소 링크
  // 카카오맵 JavaScript 키. 브라우저에 공개되는 키이며, 카카오에 등록한 도메인에서만 동작한다
  kakaoJsKey: "601b13d3b4d326ecf54de7ad9f255414",
  hours: [
    { label: "평일", value: "08:00 ~ 17:00" },
    { label: "토요일", value: "08:00 ~ 12:00" },
    { label: "일요일", value: "휴무" },
  ],
  ownerName: "공영우",
  bizRegNo: TBD,
  email: "kyw86700@hanmail.net", // 사업주 요청으로 사이트에 표시 (2026-12-01). 견적 알림도 이 주소(.env.local QUOTE_NOTIFY_EMAIL)
  serviceArea: TBD,
  // 업체 소개 문구 — 사실인 내용만. 1995년 3월 설립과 취급 품목은 사업주 확인(2026-12-14)
  intro: "1995년 3월부터 대전에서 앵글과 랙을 만들어 왔습니다. 조립식앵글, 무볼트앵글, 경량랙, 중량랙부터 공장 작업대와 매장 진열대까지, 쓰실 공간에 맞춰 제작하고 설치해 드립니다.",
  privacyOfficer: "대표 공영우", // 2026-12-04 결정
  retentionMonths: "12", // 2026-12-04 결정. 자동 삭제 없음 — 지난 문의는 직접 지워야 한다
};

// 사이트 주소: 직접 지정(NEXT_PUBLIC_SITE_URL) > Vercel 운영 주소(자동) > 로컬. 서버에서만 쓰인다(sitemap·robots·메타데이터)
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");

/**
 * 검색엔진 노출 여부. Vercel에 올리면 기본으로 막고(미확정 정보가 남은 확인용),
 * 공개 준비가 끝나면 Vercel 환경변수 SITE_INDEXABLE=true 로 연다. 로컬·테스트에서는 항상 허용.
 */
export const indexable = !process.env.VERCEL || process.env.SITE_INDEXABLE === "true";

/** 지도 링크: 등록된 장소 링크가 있으면 그것, 없으면 주소 검색 링크 */
export function mapUrl(): string | null {
  if (business.mapUrlNaver) return business.mapUrlNaver;
  if (business.mapUrlKakao) return business.mapUrlKakao;
  if (business.address && business.address !== TBD)
    return `https://map.naver.com/p/search/${encodeURIComponent(business.address)}`;
  return null;
}
