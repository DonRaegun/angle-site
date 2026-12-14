import { expect, test } from "vitest";
import { bayText, snapDesign, splitBays, drawingSize, limitDesign, missingSizes, suggestedBays, project, quoteHref, slots, type Design } from "./design";

const empty: Design = { product: "", layout: "single", bays: "", width: "", depth: "", height: "", tiers: "", angleSize: "", color: "" };

test("그림 값: 빈 입력은 기본값, 벗어난 값은 범위 안으로", () => {
  expect(drawingSize(empty)).toEqual({ width: 1200, depth: 450, height: 1800, tiers: 4, bays: 1 });
  expect(drawingSize({ ...empty, width: "1,500", tiers: "999", depth: "abc" })).toMatchObject({ width: 1500, tiers: 30, depth: 450 });
});

test("견적 주소: 적은 값만, 단독이면 연결 개수 제외, 여러 개는 순번", () => {
  expect(quoteHref([{ ...empty, width: "900", bays: "3" }])).toBe("/quote?type=custom&layout.0=single&width.0=900");
  expect(quoteHref([empty, { ...empty, layout: "connected", bays: "3" }])).toBe("/quote?type=custom&layout.0=single&layout.1=connected&bays.1=3");
});

test("견적 주소: 규격·색상은 조립식앵글일 때만", () => {
  const d = { ...empty, angleSize: "620", color: "zinc" };
  expect(quoteHref([d])).not.toContain("color");
  expect(quoteHref([{ ...d, product: "assembly-angle" }])).toContain("angleSize.0=620&color.0=zinc");
});

test("3D 투영: 정면에서는 가로가 그대로, 뒤쪽 점은 더 멀고 위에 보인다", () => {
  expect(project(100, 0, 0, 0).x).toBe(100);
  const back = project(0, 0, 100, 0);
  expect(back.far).toBeGreaterThan(0);
  expect(back.y).toBeLessThan(0);
});

test("조립식앵글 구멍: 100mm에 2개", () => {
  expect(slots(100)).toEqual([[10, 40], [60, 90]]);
  expect(slots(1800)).toHaveLength(36);
});

test("조립식앵글: 3000 제한과 1800 초과 연결 권장", () => {
  const a = { ...empty, product: "assembly-angle" };
  expect(limitDesign({ ...a, width: "5000", height: "3000" }).design).toMatchObject({ width: "3000", height: "3000" });
  expect(limitDesign({ ...a, layout: "connected", bays: "2", width: "5000" }).limited).toBe(false);
  expect(limitDesign({ ...empty, width: "5000" }).limited).toBe(false);
  expect(suggestedBays({ ...a, width: "1800" })).toBeNull();
  expect(suggestedBays({ ...a, width: "2400" })).toBe(2);
  expect(suggestedBays({ ...a, layout: "connected", bays: "2", width: "3600" })).toBeNull();
});

test("담기 필수 치수: 빈칸·0·글자는 빠진 것", () => {
  expect(missingSizes({ ...empty, width: "1,200", depth: "0", height: "abc" })).toEqual(["depth", "height", "tiers"]);
  expect(missingSizes({ ...empty, width: "900", depth: "450", height: "1800", tiers: "4" })).toEqual([]);
});

test("취급 길이 검사는 띄어쓰기를 무시하고, 가로는 견적 접수 한도를 넘지 않는다", () => {
  const base = { product: "assembly-angle", layout: "connected", bays: "8", width: "24 000", depth: "450", height: "1800", tiers: "4", angleSize: "", color: "" } as const;
  expect(limitDesign(base).design.width).toBe("20000");
});

test("무볼트 연결형: 전체 가로를 규격 칸으로 나눔", () => {
  const base: Design = { ...empty, product: "boltless-angle", layout: "connected", bays: "3", width: "1800" };
  expect(bayText(base)).toBe("한 칸 600mm × 3칸 = 전체 1800mm");
  expect(bayText({ ...base, layout: "single" })).toBeNull();
  expect(splitBays(2000, 3, "boltless-angle")).toEqual([700, 700, 600]);
  expect(splitBays(2800, 3, "boltless-angle")).toEqual([1000, 900, 900]);
  expect(splitBays(1350, 3, "boltless-angle")).toEqual([450, 450, 450]);
  expect(snapDesign(base).snapped).toBe(false);
  expect(snapDesign({ ...base, width: "2050" }).design.width).toBe("2000");
  expect(snapDesign({ ...base, width: "9000" }).design.width).toBe("3600");
  expect(snapDesign({ ...base, width: "800" }).design.width).toBe("");
});

test("조립식: 가로·깊이만 50mm 단위, 칸은 고르게 나누고 마지막 칸을 줄임", () => {
  const assembly: Design = { ...empty, product: "assembly-angle", layout: "connected", bays: "3", width: "2024", depth: "449", height: "1833" };
  expect(snapDesign(assembly).design).toMatchObject({ width: "2000", depth: "400", height: "1833" });
  expect(snapDesign({ ...assembly, width: "2000", depth: "450" }).snapped).toBe(false);
  expect(splitBays(2000, 3, "assembly-angle")).toEqual([700, 700, 600]);
  expect(splitBays(1950, 3, "assembly-angle")).toEqual([650, 650, 650]);
  expect(splitBays(100, 3, "assembly-angle").every((v) => v > 0)).toBe(true);
  expect(bayText({ ...assembly, width: "2000" })).toBe("칸별 700 + 700 + 600mm = 전체 2000mm");
});

test("경량·중량랙 연결형: 제품별 규격 칸으로 나눔", () => {
  const rack: Design = { ...empty, product: "light-rack", layout: "connected", bays: "2", width: "2000" };
  expect(bayText(rack)).toBe("한 칸 1000mm × 2칸 = 전체 2000mm");
  expect(snapDesign({ ...rack, width: "2150" }).design.width).toBe("2100");
  expect(splitBays(3000, 2, "heavy-rack")).toEqual([1500, 1500]);
  expect(splitBays(2700, 2, "heavy-rack")).toEqual([1500, 1200]);
  expect(snapDesign({ ...rack, product: "heavy-rack", width: "1500" }).design.width).toBe("");
});

test("견적 주소: 똑같은 선반은 한 줄에 수량으로", () => {
  const d = { product: "boltless-angle", layout: "single" as const, bays: "", width: "900", depth: "450", height: "1800", tiers: "4", angleSize: "", color: "" };
  const q = new URL(quoteHref([d, { ...d, width: "600" }, d]), "http://x").searchParams;
  expect([q.get("width.0"), q.get("quantity.0"), q.get("width.1"), q.get("quantity.1"), q.get("width.2")]).toEqual(["900", "2", "600", null, null]);
});
