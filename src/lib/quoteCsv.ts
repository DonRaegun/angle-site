import type { Row } from "./admin";
import { statusLabels } from "./adminStatus";
import { bizPlaces, customerTypes, elevators, formatPhone, homePlaces, inquiryTypes, receiveModes } from "./quote";
import { itemLine } from "./quoteEmail";

const label = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? "";

/** 손님이 쓴 글이 엑셀에서 수식으로 실행되지 않게 앞에 ' 를 붙인다 */
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;

const columns: [string, (r: Row) => string][] = [
  ["접수번호", (r) => r.request_no],
  ["접수일시", (r) => new Date(r.created_at).toLocaleString("sv-SE", { timeZone: "Asia/Seoul" })],
  ["상태", (r) => statusLabels[r.status] ?? r.status],
  ["고객 구분", (r) => label(customerTypes, r.customer_type)],
  ["업체명", (r) => r.company],
  ["이름", (r) => r.name],
  ["연락처", (r) => formatPhone(r.phone)],
  ["이메일", (r) => r.email],
  ["문의 유형", (r) => label(inquiryTypes, r.inquiry_type)],
  ["설치 장소", (r) => label(r.customer_type === "business" ? bizPlaces : homePlaces, r.place)],
  ["받는 방법", (r) => label(receiveModes, r.receive_mode)],
  ["설치 지역", (r) => r.region],
  ["층수", (r) => r.floor],
  ["엘리베이터", (r) => label(elevators, r.elevator)],
  ["희망 납기", (r) => r.due_date],
  ["세금계산서", (r) => (r.tax_invoice ? "발행 필요" : "")],
  ["제품·크기", (r) => r.items.map(itemLine).join("\n")],
  ["문의 내용", (r) => r.message],
  ["사진 수", (r) => String(r.photo_paths.length)],
];

/** 엑셀에서 바로 열리는 CSV (BOM이 있어야 한글이 깨지지 않는다) */
export const quotesCsv = (rows: Row[]) =>
  "\uFEFF" + [columns.map(([name]) => name), ...rows.map((r) => columns.map(([, get]) => get(r)))].map((line) => line.map(cell).join(",")).join("\r\n");
