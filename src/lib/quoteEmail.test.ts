import { describe, expect, it } from "vitest";
import type { QuoteInput } from "./quote";
import { buildQuoteEmail } from "./quoteEmail";

const base: QuoteInput = {
  customerType: "business",
  name: "홍길동",
  phone: "01012345678",
  place: "cold-storage",
  company: "가나상사",
  email: "a@b.co",
  taxInvoice: true,
  dueDate: "12월 20일",
  inquiryType: "custom",
  items: [
    { product: "assembly-angle", layout: "connected", bays: 3, angleSize: "620", color: "zinc", board: "black", width: 4500, depth: 450, height: 1800, tiers: 4, quantity: 1 },
  ],
  receiveMode: "install",
  region: "대덕구 오정동",
  floor: "3층",
  elevator: "no",
  message: "아래 칸은 높게",
};

describe("buildQuoteEmail", () => {
  it("예전 '출장 설치' 유형 문의도 제작 견적으로 표시", () => {
    const m = buildQuoteEmail({ ...base, inquiryType: "install" as never }, "20261201-002", 0);
    expect(m.subject).toContain("홍길동 제작 견적");
  });

  it("제목에 이름·유형·장소·접수번호, 본문에 전화 버튼과 제품 줄", () => {
    const m = buildQuoteEmail(base, "20261201-001", 2);
    expect(m.subject).toBe("[대한앵글산업 견적 문의] 홍길동 제작 견적 · 저온창고 (20261201-001)");
    expect(m.html).toContain('href="tel:01012345678"');
    expect(m.html).toContain("010-1234-5678");
    expect(m.text).toContain("조립식앵글 · 620 규격 · 아연 · 선반판 검은색 코팅 합판 · 연결형 3개 연결 (한 칸 1500mm × 3칸) · 가로 4500 × 깊이 450 × 높이 1800mm · 4단 · 1개");
    expect(m.text).toContain("층수·엘리베이터: 3층 · 엘리베이터 없음");
    expect(m.text).toContain("세금계산서: 발행 필요");
    expect(m.text).toContain("사진: 2장 첨부");
  });

  it("손님이 쓴 HTML은 글자로만 들어간다", () => {
    const m = buildQuoteEmail({ ...base, name: "<b>x</b>", message: '<script>alert("1")</script>' }, "1", 0);
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.html).toContain("&lt;b&gt;x&lt;/b&gt;");
  });

  it("빈 항목은 빼고, 제품 줄이 없으면 제품 목록도 없음", () => {
    const m = buildQuoteEmail(
      { ...base, customerType: "personal", company: "", email: "", place: "", items: [], floor: "", elevator: "", dueDate: "", taxInvoice: false, message: "" },
      "1",
      0,
    );
    expect(m.text).not.toContain("이메일:");
    expect(m.text).not.toContain("원하는 제품");
    expect(m.text).not.toContain("세금계산서");
  });
});
