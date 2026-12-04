import { expect, test } from "vitest";
import type { Row } from "./admin";
import { quotesCsv } from "./quoteCsv";

const row: Row = {
  request_no: "20261204-001", created_at: "2026-12-03T15:30:00Z", status: "new",
  customer_type: "business", name: '=HYPERLINK("x")', phone: "01012345678", company: "시험, 상사", email: "",
  inquiry_type: "custom", place: "office", items: [], receive_mode: "pickup",
  region: "", floor: "", elevator: "", due_date: "", tax_invoice: true, message: "첫 줄\n둘째 줄", photo_paths: ["a"],
};

test("CSV: 한글 BOM, 수식 막기, 쉼표·따옴표·줄바꿈, 한국 시간", () => {
  const csv = quotesCsv([row]);
  expect(csv.startsWith('\uFEFF"접수번호"')).toBe(true);
  expect(csv).toContain('"\'=HYPERLINK(""x"")"');
  expect(csv).toContain('"시험, 상사"');
  expect(csv).toContain('"첫 줄\n둘째 줄"');
  expect(csv).toContain('"2026-12-04 00:30:00"');
  expect(csv).toContain('"010-1234-5678"');
});
