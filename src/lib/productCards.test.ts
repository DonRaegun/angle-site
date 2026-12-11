import { describe, expect, it } from "vitest";
import { parseCards, zonesFromCode } from "./productCards";
import { products } from "../content/products";

const zone = (groups: unknown[], lead = "") => ({ lead, groups });
const card = (label: string, photo: unknown = null) => ({ label, note: "", photo });

describe("zonesFromCode", () => {
  it("조립식앵글은 규격 및 색상 구역, 무볼트앵글은 부품 구성 구역", () => {
    const [assembly, boltless] = [products[0], products[1]].map(zonesFromCode);
    expect(assembly.spec.groups.map((g) => g.title)).toEqual(["620 규격", "420 규격"]);
    expect(assembly.parts.groups).toEqual([]);
    expect(boltless.parts.groups[0].items.map((i) => i.label)).toEqual(["기둥 앵글", "가로·깊이 받침대", "연결대"]);
    expect(boltless.spec.groups).toEqual([]);
  });
  it("사진 묶음이 없는 제품은 두 구역 모두 비어 있다", () => {
    expect(zonesFromCode(products[2])).toEqual({ spec: { lead: "", groups: [] }, parts: { lead: "", groups: [] } });
  });
});

describe("parseCards", () => {
  const ok = { spec: zone([{ title: "620 규격", items: [card("청회색", { keep: "/a.webp" }), card("백색", { new: 0 })] }]), parts: zone([]) };
  it("정상 입력은 그대로 통과", () => {
    const r = parseCards(ok, 1);
    expect(r).toMatchObject({ ok: true, value: { spec: { groups: [{ title: "620 규격", items: [{ label: "청회색" }, { label: "백색", photo: { new: 0 } }] }] } } });
  });
  it("이름 없는 카드는 버린다", () => {
    const r = parseCards({ ...ok, parts: zone([{ title: "", items: [card(" ")] }]) }, 1);
    expect(r).toMatchObject({ ok: true, value: { parts: { groups: [] } } });
  });
  it("없는 파일 번호나 같은 번호 재사용은 막는다", () => {
    expect(parseCards({ ...ok, spec: zone([{ title: "a", items: [card("x", { new: 3 })] }]) }, 1).ok).toBe(false);
    expect(parseCards({ ...ok, spec: zone([{ title: "a", items: [card("x", { new: 0 }), card("y", { new: 0 })] }]) }, 1).ok).toBe(false);
  });
  it("모양이 틀리면 막는다", () => {
    expect(parseCards(null, 0).ok).toBe(false);
    expect(parseCards({ spec: {}, parts: {} }, 0).ok).toBe(false);
  });
  it("카드가 있는데 소제목 이름이 없으면 막는다", () => {
    expect(parseCards({ ...ok, spec: zone([{ title: "", items: [card("x")] }]) }, 0).ok).toBe(false);
  });
});
