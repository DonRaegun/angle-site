// 설계 도구(/design)의 계산 — 입력 문자열을 그림 크기와 견적 문의 주소로 바꾼다.
import { hasBoard, specSizes } from "../content/products";

export type Design = { product: string; layout: "single" | "connected"; bays: string; width: string; depth: string; height: string; tiers: string; angleSize: string; color: string; board?: string };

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

/** 담은 선반 목록을 보관하는 곳 (이 탭의 sessionStorage) */
export const CART_KEY = "design-cart";

/** 똑같은 선반은 한 줄에 개수로 묶는다 (담은 순서 유지) */
export function groupDesigns(designs: Design[]) {
  const groups = new Map<string, { design: Design; count: number }>();
  for (const d of designs) {
    const key = JSON.stringify(d);
    const g = groups.get(key);
    if (g) g.count++;
    else groups.set(key, { design: d, count: 1 });
  }
  return [...groups.values()];
}

/** 담은 선반들을 견적 양식 주소로. 칸 이름은 양식과 같은 width.0, width.1 … (검사는 서버가 한다) */
export function quoteHref(designs: Design[]) {
  const q = new URLSearchParams({ type: "custom" });
  groupDesigns(designs).forEach(({ design: d, count }, i) => {
    if (count > 1) q.set(`quantity.${i}`, String(count));
    q.set(`layout.${i}`, d.layout);
    for (const k of ["product", "bays", "width", "depth", "height", "tiers", "angleSize", "color", "board"] as const) {
      // 연결 개수는 연결형만, 규격·색상은 조립식앵글만
      if (k === "bays" && d.layout !== "connected") continue;
      if ((k === "angleSize" || k === "color") && d.product !== "assembly-angle") continue;
      if (k === "board" && !hasBoard(d.product)) continue;
      const value = d[k]?.trim();
      if (value) q.set(`${k}.${i}`, value);
    }
  });
  return `/quote?${q}`;
}

/** 이보다 작으면 cm로 적었거나 잘못 적은 것으로 본다 (mm) */
export const MIN_MM = { width: 200, depth: 100, height: 200 } as const;
export const tooSmall = (key: string, value: number) => value < (MIN_MM[key as keyof typeof MIN_MM] ?? 0);

/** 담기 전에 꼭 적어야 하는 치수 중 비었거나 숫자가 아닌 것 */
export function missingSizes(d: Design) {
  return (["width", "depth", "height", "tiers"] as const).filter((k) => {
    const s = d[k].replace(/[,\s]/g, "");
    return !/^[1-9]\d*$/.test(s) || tooSmall(k, Number(s));
  });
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

// 조립식앵글 (사업주 확인 2026-12-03): 3000mm까지 취급, 한 칸 가로가 1800mm를 넘으면 연결형 권장
export const ASSEMBLY_MAX = 3000;
export const RECOMMENDED_SPAN = 1800;

const mm = (raw: string) => Number(raw.replace(/[,\s]/g, "")) || 0;
const bayCount = (d: Design) => (d.layout === "connected" ? drawingSize(d).bays : 1);

/** 조립식앵글이면 취급 길이를 넘는 값을 최대로 맞춘다 (연결형 가로는 한 칸 기준) */
export function limitDesign(d: Design): { design: Design; limited: boolean } {
  const design = { ...d };
  let limited = false;
  if (d.product === "assembly-angle") {
    // 20000: 견적 접수가 받는 최대 mm
    const max = { width: Math.min(ASSEMBLY_MAX * bayCount(d), 20000), depth: ASSEMBLY_MAX, height: ASSEMBLY_MAX };
    for (const k of ["width", "depth", "height"] as const) {
      if (mm(d[k]) > max[k]) {
        design[k] = String(max[k]);
        limited = true;
      }
    }
  }
  return { design, limited };
}

/**
 * 조립식앵글의 가로·깊이는 구멍 간격에 맞춰 50mm 단위로만 자른다 (작은 쪽). 높이는 그대로.
 * 규격 제품(무볼트·경량랙·중량랙) 연결형의 전체 가로는 규격 칸의 합으로 맞추고, 가장 작은 구성보다 짧으면 비운다.
 */
export function snapDesign(d: Design): { design: Design; snapped: boolean } {
  const design = { ...d };
  let snapped = false;
  if (d.product === "assembly-angle") {
    for (const k of ["width", "depth"] as const) {
      const value = mm(d[k]);
      if (value >= 50 && value % 50) {
        design[k] = String(value - (value % 50));
        snapped = true;
      }
    }
  }
  const spec = specSizes[d.product as keyof typeof specSizes]?.width;
  if (spec && d.layout === "connected" && mm(d.width)) {
    const total = specSpans(mm(d.width), bayCount(d), spec).reduce((a, b) => a + b, 0);
    if (total !== mm(d.width)) {
      design.width = total ? String(total) : "";
      snapped = true;
    }
  }
  return { design, snapped };
}

/**
 * 규격 칸 구성: 두 가지 이하의 규격을 긴 칸부터. 합이 전체 가로를 넘지 않는 구성 중
 * 가장 긴 것에서 100mm 안쪽이면 가장 고른 것을 고른다. 만들 수 없으면 빈 배열
 */
function specSpans(total: number, count: number, sizes: readonly number[]): number[] {
  if (count === 1) return [total];
  const all = sizes.flatMap((long) =>
    sizes
      .filter((short) => short <= long)
      .flatMap((short) =>
        Array.from({ length: count }, (_, i) => {
          const longs = i + 1; // 긴 칸 개수
          return { spread: long - short, sum: long * longs + short * (count - longs), spans: Array.from({ length: count }, (_, j) => (j < longs ? long : short)) };
        }),
      )
      .filter((c) => c.sum <= total),
  );
  const max = Math.max(...all.map((c) => c.sum));
  return all.filter((c) => c.sum > max - 100).sort((a, b) => a.spread - b.spread || b.sum - a.sum)[0]?.spans ?? [];
}

/** 칸별 가로. 조립식은 50mm 단위로 되도록 고르게 나누고 마지막 칸만 줄인다. 규격 제품은 규격 칸으로만 */
export function splitBays(total: number, count: number, product: string) {
  const spec = specSizes[product as keyof typeof specSizes]?.width;
  if (spec) {
    const spans = specSpans(total, count, spec);
    // 규격 합이 아닌 길이(견적 양식에 직접 적은 값)는 칸을 나누지 않는다
    return spans.reduce((a, b) => a + b, 0) === total ? spans : [];
  }
  const assembly = product === "assembly-angle";
  let each = assembly ? Math.ceil(total / count / 50) * 50 : total / count;
  if (total - each * (count - 1) <= 0) each = total / count;
  return Array.from({ length: count }, (_, i) => (i < count - 1 ? each : total - each * (count - 1)));
}

/** "한 칸 600mm × 3칸" 또는 "칸별 700 + 700 + 600mm" */
export function spanLabel(spans: number[]) {
  const whole = spans.every(Number.isInteger);
  return spans.every((v) => Math.abs(v - spans[0]) < 0.5) // 나눗셈 오차는 같은 칸으로
    ? `한 칸 ${whole ? "" : "약 "}${Math.round(spans[0])}mm × ${spans.length}칸`
    : `칸별 ${spans.map(Math.round).join(" + ")}mm`;
}

/** 한 칸이 권장 길이를 넘으면 권하는 연결 개수, 아니면 null */
export function suggestedBays(d: Design): number | null {
  if (d.product !== "assembly-angle" || mm(d.width) / bayCount(d) <= RECOMMENDED_SPAN) return null;
  return Math.min(10, Math.ceil(mm(d.width) / RECOMMENDED_SPAN));
}

/** "… = 전체 1800mm" — 연결형이고 가로를 적었을 때만 */
export function bayText(d: Design) {
  const total = mm(d.width);
  if (d.layout !== "connected" || !total) return null;
  const spans = splitBays(total, bayCount(d), d.product);
  return spans.length ? `${spanLabel(spans)} = 전체 ${total}mm` : null;
}
