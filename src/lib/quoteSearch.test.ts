import { expect, it } from "vitest";
import { matchesQuote } from "./quoteSearch";

it("이름·업체명·전화번호로 찾는다", () => {
  const r = { name: "김시험", company: "예시물류", phone: "01012345678" };
  for (const q of ["", "김시", "예시", "1234-5678", "010 1234"]) expect(matchesQuote(r, q), q).toBe(true);
  for (const q of ["박", "9999", "-"]) expect(matchesQuote(r, q), q).toBe(false);
});
