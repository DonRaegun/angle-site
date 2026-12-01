import { describe, expect, it } from "vitest";
import { filterCases, paginate, type InstallationCase } from "./cases";

const mk = (slug: string, product: InstallationCase["product"], purpose: string, date: string): InstallationCase => ({
  slug, product, kind: "", purpose, date, title: slug, region: "", spec: "", work: "", images: [], isSample: false,
});

const list = [
  mk("a", "boltless-angle", "가정", "2026-01-01"),
  mk("b", "heavy-rack", "창고", "2026-03-01"),
  mk("c", "heavy-rack", "가정", "2026-02-01"),
];

describe("filterCases", () => {
  it("필터 없으면 전체를 최신순으로", () => {
    expect(filterCases(list).map((c) => c.slug)).toEqual(["b", "c", "a"]);
  });
  it("제품으로 거른다", () => {
    expect(filterCases(list, "heavy-rack").map((c) => c.slug)).toEqual(["b", "c"]);
  });
  it("제품과 용도를 함께 거른다", () => {
    expect(filterCases(list, "heavy-rack", "가정").map((c) => c.slug)).toEqual(["c"]);
  });
  it("맞는 게 없으면 빈 배열", () => {
    expect(filterCases(list, "light-rack")).toEqual([]);
  });
});

describe("paginate", () => {
  const n = Array.from({ length: 8 }, (_, i) => i + 1);
  it("6개씩 나누면 2쪽, 2쪽에는 나머지 2개", () => {
    expect(paginate(n, 1, 6)).toEqual({ items: [1, 2, 3, 4, 5, 6], page: 1, pages: 2 });
    expect(paginate(n, 2, 6)).toEqual({ items: [7, 8], page: 2, pages: 2 });
  });
  it("범위 밖·잘못된 쪽 번호는 가까운 쪽으로", () => {
    expect(paginate(n, 99, 6).page).toBe(2);
    expect(paginate(n, 0, 6).page).toBe(1);
    expect(paginate(n, NaN, 6).page).toBe(1);
  });
  it("빈 목록도 1쪽", () => {
    expect(paginate([], 3, 6)).toEqual({ items: [], page: 1, pages: 1 });
  });
});
