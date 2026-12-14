import ExcelJS from "exceljs";
import type { Row } from "./admin";
import { statuses, statusLabels } from "./adminStatus";
import { bizPlaces, customerTypes, elevators, formatPhone, homePlaces, inquiryTypeLabels, receiveModes } from "./quote";
import { itemLine } from "./quoteEmail";

const label = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? "";
const kst = (iso: string) => new Date(iso).toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 16);

// 손님이 쓴 글은 문자열 칸으로 들어가므로 엑셀에서 수식으로 실행되지 않는다
const columns: [name: string, width: number, get: (r: Row) => string | number][] = [
  ["접수번호", 15, (r) => r.request_no],
  ["접수일시", 17, (r) => kst(r.created_at)],
  ["접수월", 9, (r) => kst(r.created_at).slice(0, 7)],
  ["상태", 11, (r) => statusLabels[r.status] ?? r.status],
  ["이름", 12, (r) => r.name],
  ["연락처", 15, (r) => formatPhone(r.phone)],
  ["고객 구분", 10, (r) => label(customerTypes, r.customer_type)],
  ["업체명", 16, (r) => r.company],
  ["문의 유형", 11, (r) => label(inquiryTypeLabels, r.inquiry_type)],
  ["제품·크기", 48, (r) => r.items.map(itemLine).join("\n")],
  ["문의 내용", 40, (r) => r.message],
  ["받는 방법", 22, (r) => label(receiveModes, r.receive_mode)],
  ["설치 장소", 11, (r) => label(r.customer_type === "business" ? bizPlaces : homePlaces, r.place)],
  ["설치 지역", 14, (r) => r.region],
  ["층수", 7, (r) => r.floor],
  ["엘리베이터", 15, (r) => label(elevators, r.elevator)],
  ["희망 납기", 12, (r) => r.due_date],
  ["세금계산서", 11, (r) => (r.tax_invoice ? "발행 필요" : "")],
  ["이메일", 22, (r) => r.email],
  ["사진 수", 8, (r) => r.photo_paths.length],
];

const NAVY = "FF1B3556";
const fill = (argb: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const line: Partial<ExcelJS.Border> = { style: "thin", color: { argb: "FFD0D5DC" } };
const box = { top: line, bottom: line, left: line, right: line };
const statusFill: Record<string, string> = { new: "FFFBD5C0", read: "FFFDEBDD", reviewing: "FFE3EAF4", sent: "FFC9D8EE", done: "FFE8E8E8", canceled: "FFE8E8E8" };

function head(row: ExcelJS.Row) {
  row.height = 22;
  row.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = fill(NAVY);
    c.border = box;
    c.alignment = { vertical: "middle", horizontal: "center" };
  });
}

/** 현황 + 문의 목록 두 시트짜리 엑셀 파일 */
export function quotesWorkbook(rows: Row[], now = new Date()) {
  const book = new ExcelJS.Workbook();
  const summary = book.addWorksheet("현황", { pageSetup: { paperSize: 9 } });
  const list = book.addWorksheet("문의 목록", {
    views: [{ state: "frozen", xSplit: 1, ySplit: 1 }],
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:1" },
  });

  list.columns = columns.map(([header, width]) => ({ header, width }));
  head(list.getRow(1));
  const statusColumn = columns.findIndex(([name]) => name === "상태") + 1;
  for (const r of rows) {
    const row = list.addRow(columns.map(([, , get]) => get(r)));
    row.eachCell({ includeEmpty: true }, (c) => {
      c.alignment = { vertical: "top", wrapText: true };
      c.border = box;
    });
    row.getCell(statusColumn).fill = fill(statusFill[r.status] ?? "FFFFFFFF");
  }
  list.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: columns.length } };

  // 건수는 목록 시트를 세는 수식 (목록에서 상태를 고치면 따라 바뀐다)
  const count = (name: string, value: string) => {
    const letter = list.getColumn(columns.findIndex(([n]) => n === name) + 1).letter;
    return `COUNTIF('문의 목록'!${letter}:${letter},"${value}")`;
  };
  const values = (name: string) => rows.map((r) => String(columns.find(([n]) => n === name)![2](r)));
  summary.columns = [{ width: 18 }, { width: 12 }];
  summary.addRow(["대한앵글산업 문의 현황"]).font = { bold: true, size: 16 };
  summary.addRow([`저장한 때: ${kst(now.toISOString())}`]);
  const table = (title: string, entries: [string, string, number][]) => {
    summary.addRow([]);
    head(summary.addRow([title, "건수"]));
    for (const [name, formula, result] of entries) {
      summary.addRow([name, { formula, result }]).eachCell((c) => (c.border = box));
    }
  };
  const status = values("상태");
  table("상태", [
    ...statuses.map((s): [string, string, number] => [statusLabels[s], count("상태", statusLabels[s]), status.filter((v) => v === statusLabels[s]).length]),
    ["전체", `COUNTA('문의 목록'!A:A)-1`, rows.length],
  ]);
  const months = values("접수월");
  table("접수월", [...new Set(months)].sort().reverse().map((m) => [m, count("접수월", m), months.filter((v) => v === m).length]));

  return book;
}
