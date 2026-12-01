import { describe, expect, it } from "vitest";
import { filterCases, type InstallationCase } from "./cases";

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
