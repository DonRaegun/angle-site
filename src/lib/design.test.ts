import { expect, test } from "vitest";
import { drawingSize, limitDesign, missingSizes, suggestedBays, project, quoteHref, slots, type Design } from "./design";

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
