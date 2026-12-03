// 설계 도구(/design)의 계산 — 입력 문자열을 그림 크기와 견적 문의 주소로 바꾼다.
export type Design = { product: string; layout: "single" | "connected"; bays: string; width: string; depth: string; height: string; tiers: string; angleSize: string; color: string };

const clamp = (raw: string, fallback: number, min: number, max: number) => {
  const n = Number(raw.replace(/[,\s]/g, ""));
  return Number.isInteger(n) && n > 0 ? Math.min(max, Math.max(min, n)) : fallback;
};

/** 그림용 값. 비었거나 이상한 입력은 기본값, 너무 크거나 작으면 그릴 수 있는 범위로 */
export function drawingSize(d: Design) {
  return {
    width: clamp(d.width, 1200, 200, 20000),
    depth: clamp(d.depth, 450, 100, 3000),
    height: clamp(d.height, 1800, 200, 10000),
    tiers: clamp(d.tiers, 4, 1, 30),
    bays: d.layout === "connected" ? clamp(d.bays, 2, 1, 10) : 1,
  };
}

/** 적은 값만 견적 양식으로 넘긴다 (검사는 양식을 보낼 때 서버가 한다) */
export function quoteHref(d: Design) {
  const q = new URLSearchParams({ type: "custom", layout: d.layout });
  for (const k of ["product", "bays", "width", "depth", "height", "tiers"] as const) {
    if (d[k].trim() && (k !== "bays" || d.layout === "connected")) q.set(k, d[k].trim());
  }
  // 규격·색상은 조립식앵글에만 있다
  if (d.product === "assembly-angle") for (const k of ["angleSize", "color"] as const) if (d[k]) q.set(k, d[k]);
  return `/quote?${q}`;
}

export const PITCH = 0.35; // 위에서 내려다보는 각도(라디안)

/** 선반 중심을 원점으로 한 3차원 점(y는 아래가 +, z는 뒤가 +)을 화면 좌표와 깊이(클수록 멀다)로 */
export function project(x: number, y: number, z: number, yaw: number) {
  const rx = x * Math.cos(yaw) - z * Math.sin(yaw);
  const rz = x * Math.sin(yaw) + z * Math.cos(yaw);
  return { x: rx, y: y * Math.cos(PITCH) - rz * Math.sin(PITCH), far: rz * Math.cos(PITCH) + y * Math.sin(PITCH) };
}

/** 조립식앵글 큰 구멍: 50mm 간격 (사업주 확인 2026-12-03: 2개당 약 100mm). 구멍 길이 30mm는 사진을 보고 잡은 그림용 값 */
export function slots(length: number): [number, number][] {
  return Array.from({ length: Math.floor(length / 50) }, (_, i) => [i * 50 + 10, i * 50 + 40]);
}
