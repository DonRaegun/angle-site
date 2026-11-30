// 사이트 공용 사진. 실제 사진을 public/ 에 넣고 경로만 적으면 자리표시자가 사진으로 바뀐다.
// 실제 시공·매장 사진만 사용한다 (가짜·스톡 사진 금지 — docs/REQUIREMENTS.md 6장).
export type Img = { src: string; alt: string };

/** 메인 배너 대표 사진 (가로가 긴 사진 권장, 예: { src: "/photos/hero.webp", alt: "창고에 설치한 중량랙" }) */
export const heroImage: Img | null = null;
