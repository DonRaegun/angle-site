import { describe, expect, it } from "vitest";
import { formatPhone, validateQuote } from "./quote";

const slugs = ["assembly-angle", "heavy-rack"];
const form = (v: Record<string, string>) => (k: string) => v[k] ?? "";
const base = { name: "홍길동", phone: "010-1234-5678", inquiryType: "custom", consent: "on" };

it("연락처에 - 넣기", () => {
  const cases = { "010": "010", "0101234": "010-1234", "01012345678": "010-1234-5678", "021234567": "02-123-4567", "0212345678": "02-1234-5678", "0421234567": "042-123-4567", "010-1234-": "010-1234" };
  for (const [raw, shown] of Object.entries(cases)) expect(formatPhone(raw)).toBe(shown);
});

describe("validateQuote", () => {
  it("필수 4개만 있으면 접수 가능, 전화번호는 숫자만 남김", () => {
    const r = validateQuote(form(base), slugs);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.phone).toBe("01012345678");
      expect(r.value.items).toEqual([]);
      expect(r.value.customerType).toBe("personal");
    }
  });

  it("필수 누락·동의 안 함은 항목별 오류", () => {
    const r = validateQuote(form({}), slugs);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["consent", "inquiryType", "name", "phone"]);
  });

  it("잘못된 전화번호·유형은 거부", () => {
    const r = validateQuote(form({ ...base, phone: "1234", inquiryType: "hack" }), slugs);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toMatchObject({ phone: expect.any(String), inquiryType: expect.any(String) });
  });

  it("치수: 쉼표 허용, 문자·0·범위 초과는 그 줄 칸에 오류", () => {
    expect(validateQuote(form({ ...base, "width.0": "1,200" }), slugs)).toMatchObject({
      ok: true,
      value: { items: [{ width: 1200 }] },
    });
    for (const bad of ["12a", "0", "999999", "-5"]) {
      const r = validateQuote(form({ ...base, "width.1": bad }), slugs);
      expect(r.ok, bad).toBe(false);
      if (!r.ok) expect(r.errors["width.1"], bad).toBeDefined();
    }
  });

  it("여러 제품 줄: 빈 줄은 빼고, 연결형만 연결 개수를 남김, 모르는 제품은 빈 값", () => {
    const r = validateQuote(
      form({
        ...base,
        "product.0": "heavy-rack",
        "layout.0": "connected",
        "bays.0": "3",
        "width.0": "4500",
        // 1번 줄은 비어 있음
        "product.2": "x",
        "layout.2": "single",
        "bays.2": "2",
        "quantity.2": "2",
      }),
      slugs,
    );
    expect(r).toMatchObject({
      ok: true,
      value: {
        items: [
          { product: "heavy-rack", layout: "connected", bays: 3, width: 4500 },
          { product: "", layout: "single", bays: null, quantity: 2 },
        ],
      },
    });
  });

  it("조립식앵글: 규격·색상을 받고, 420+아연은 오류, 다른 제품이면 무시", () => {
    const slugs2 = [...slugs, "assembly-angle"];
    expect(
      validateQuote(form({ ...base, "product.0": "assembly-angle", "angleSize.0": "620", "color.0": "zinc" }), slugs2),
    ).toMatchObject({ ok: true, value: { items: [{ angleSize: "620", color: "zinc" }] } });

    const bad = validateQuote(form({ ...base, "product.0": "assembly-angle", "angleSize.0": "420", "color.0": "zinc" }), slugs2);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors["color.0"]).toContain("420");

    expect(
      validateQuote(form({ ...base, "product.0": "heavy-rack", "angleSize.0": "420", "color.0": "zinc" }), slugs2),
    ).toMatchObject({ ok: true, value: { items: [{ product: "heavy-rack", angleSize: "", color: "" }] } });
  });

  it("개인/사업체: 각자 설치 장소만 받고, 업체명·세금계산서·납기는 사업체만", () => {
    const biz = validateQuote(
      form({ ...base, customerType: "business", place: "cold-storage", company: "가나상사", taxInvoice: "on", dueDate: "12월 20일" }),
      slugs,
    );
    expect(biz).toMatchObject({
      ok: true,
      value: { customerType: "business", place: "cold-storage", company: "가나상사", taxInvoice: true, dueDate: "12월 20일" },
    });

    // 사업체에서 개인으로 바꾸면 숨겨진 사업체 칸·사업체용 장소는 무시
    const home = validateQuote(form({ ...base, place: "cold-storage", company: "가나상사", taxInvoice: "on", dueDate: "x" }), slugs);
    expect(home).toMatchObject({ ok: true, value: { customerType: "personal", place: "", company: "", taxInvoice: false, dueDate: "" } });
    expect(validateQuote(form({ ...base, place: "balcony" }), slugs)).toMatchObject({ ok: true, value: { place: "balcony" } });
  });

  it("'기타' 문의는 숨겨진 제품·크기 값(잘못된 값 포함)을 무시", () => {
    expect(validateQuote(form({ ...base, inquiryType: "other", "width.0": "abc", "tiers.0": "4" }), slugs)).toMatchObject({
      ok: true,
      value: { items: [] },
    });
  });

  it("이메일: 사업체만 받고, 형식이 틀리면 오류, 개인이면 무시", () => {
    expect(validateQuote(form({ ...base, customerType: "business", email: "a@b.co" }), slugs)).toMatchObject({
      ok: true,
      value: { email: "a@b.co" },
    });
    const bad = validateQuote(form({ ...base, customerType: "business", email: "abc" }), slugs);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.email).toBeDefined();
    expect(validateQuote(form({ ...base, email: "abc" }), slugs)).toMatchObject({ ok: true, value: { email: "" } });
  });

  it("설치 지역·층수·엘리베이터는 출장 설치일 때만 받음", () => {
    const install = validateQuote(form({ ...base, receiveMode: "install", region: "대덕구", floor: "3층", elevator: "no" }), slugs);
    expect(install).toMatchObject({ ok: true, value: { region: "대덕구", floor: "3층", elevator: "no" } });
    const pickup = validateQuote(form({ ...base, receiveMode: "pickup", region: "대덕구", floor: "3층", elevator: "no" }), slugs);
    expect(pickup).toMatchObject({ ok: true, value: { region: "", floor: "", elevator: "" } });
    expect(validateQuote(form({ ...base, receiveMode: "install", elevator: "maybe" }), slugs)).toMatchObject({
      ok: true,
      value: { elevator: "" },
    });
  });

  it("문의 유형 '출장 설치'는 더 받지 않음 (받는 방법에서 고름)", () => {
    expect(validateQuote(form({ ...base, inquiryType: "install" }), slugs)).toMatchObject({ ok: false });
  });

  it("목록에 없는 받는 방법은 빈 값으로", () => {
    expect(validateQuote(form({ ...base, receiveMode: "y" }), slugs)).toMatchObject({ ok: true, value: { receiveMode: "" } });
  });
});

it("선반판은 무볼트·조립식만, cm로 적은 치수는 되돌려 보낸다", () => {
  expect(validateQuote(form({ ...base, "product.0": "assembly-angle", "board.0": "black" }), slugs)).toMatchObject({ ok: true, value: { items: [{ board: "black" }] } });
  expect(validateQuote(form({ ...base, "product.0": "heavy-rack", "board.0": "black" }), slugs)).toMatchObject({ ok: true, value: { items: [{ board: "" }] } });
  expect(validateQuote(form({ ...base, "width.0": "120", "height.0": "1800" }), slugs)).toMatchObject({ ok: false, errors: { "width.0": expect.stringContaining("mm") } });
});
