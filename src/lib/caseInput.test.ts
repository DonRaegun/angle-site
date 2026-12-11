import { describe, expect, it } from "vitest";
import { parseCase, type CaseFields } from "./caseInput";

const base: CaseFields = { title: "", product: "heavy-rack", kind: "", purpose: "창고", region: "", work: "" };

describe("parseCase", () => {
  it("제목을 비우면 용도와 제품으로 만든다", () => {
    expect(parseCase(base)).toMatchObject({ ok: true, value: { title: "창고 중량랙 설치", product: "heavy-rack", kind: "중량랙" } });
  });
  it("목록에 없는 제품은 적은 이름을 쓰고 제품 값은 비운다", () => {
    expect(parseCase({ ...base, product: "other", kind: " 파레트랙 " })).toMatchObject({ ok: true, value: { product: null, kind: "파레트랙" } });
  });
  it("제품 이름이 없으면 막는다", () => {
    expect(parseCase({ ...base, product: "other" }).ok).toBe(false);
  });
  it("용도가 목록에 없으면 막는다", () => {
    expect(parseCase({ ...base, purpose: "우주" }).ok).toBe(false);
  });
});
