// 사진 타입. 실제 사진을 public/ 에 넣고 products.ts(image)·cases.ts(images)에 경로만 적으면 자리표시자가 사진으로 바뀐다.
// 실제 시공·매장 사진만 사용한다 (가짜·스톡 사진 금지 — docs/REQUIREMENTS.md 6장).
export type Img = { src: string; alt: string };

