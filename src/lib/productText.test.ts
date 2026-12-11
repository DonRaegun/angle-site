import { describe, expect, it } from "vitest";
import { TBD } from "../content/business";
import { parseProductText } from "./productText";

const ok = { summary: "소개", features: "하나\n\n 둘 ", titles: ["규격", ""], bodies: ["620, 420", ""] };

describe("parseProductText", () => {
  it("특징은 줄마다 나누고 빈 줄은 뺀다, 빈 항목은 버린다", () => {
    expect(parseProductText(ok)).toEqual({ ok: true, value: { summary: "소개", features: ["하나", "둘"], sections: [{ title: "규격", body: "620, 420" }] } });
  });
  it("내용을 비운 항목은 미확정으로 저장한다", () => {
    const r = parseProductText({ ...ok, titles: ["두께"], bodies: [""] });
    expect(r).toMatchObject({ ok: true, value: { sections: [{ title: "두께", body: TBD }] } });
  });
  it("소개가 비면 막는다", () => {
    expect(parseProductText({ ...ok, summary: " " }).ok).toBe(false);
  });
  it("이름 없이 내용만 있으면 막는다", () => {
    expect(parseProductText({ ...ok, titles: [""], bodies: ["내용"] }).ok).toBe(false);
  });
});
