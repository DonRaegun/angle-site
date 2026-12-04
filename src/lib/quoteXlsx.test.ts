import ExcelJS from "exceljs";
import { expect, test } from "vitest";
import type { Row } from "./admin";
import { quotesWorkbook } from "./quoteXlsx";

const row: Row = {
  request_no: "20261204-001", created_at: "2026-11-30T15:30:00Z", status: "new",
  customer_type: "business", name: '=HYPERLINK("x")', phone: "01012345678", company: "시험상사", email: "",
  inquiry_type: "custom", place: "office", items: [], receive_mode: "pickup",
  region: "", floor: "", elevator: "", due_date: "", tax_invoice: true, message: "첫 줄\n둘째 줄", photo_paths: ["a"],
};

test("엑셀: 저장한 파일을 다시 읽어 목록·현황 확인", async () => {
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(await quotesWorkbook([row]).xlsx.writeBuffer());
  const list = book.getWorksheet("문의 목록")!;
  expect(list.getCell("B2").value).toBe("2026-12-01 00:30"); // 한국 시간
  expect(list.getCell("E2").value).toBe('=HYPERLINK("x")'); // 수식이 아니라 글자
  expect(list.getCell("E2").type).toBe(ExcelJS.ValueType.String);
  expect(list.getCell("F2").value).toBe("010-1234-5678");
  const summary = book.getWorksheet("현황")!;
  expect(summary.getCell("B5").value).toMatchObject({ formula: `COUNTIF('문의 목록'!D:D,"안 읽음")`, result: 1 });
});
