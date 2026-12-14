import { assemblyAngle, products, boards } from "../content/products";
import { spanLabel, splitBays } from "./design";
import {
  bizPlaces,
  customerTypes,
  elevators,
  homePlaces,
  inquiryTypeLabels,
  layouts,
  receiveModes,
  type QuoteInput,
} from "./quote";

// 사장님에게 보내는 새 견적 문의 알림 메일 내용. 손님이 쓴 글은 반드시 escape (메일에 HTML이 섞이지 않게)

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const label = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? "";
const phoneDisplay = (p: string) =>
  p.length === 11 ? `${p.slice(0, 3)}-${p.slice(3, 7)}-${p.slice(7)}` : p.length === 10 ? `${p.slice(0, 3)}-${p.slice(3, 6)}-${p.slice(6)}` : p;

export function itemLine(it: QuoteInput["items"][number]) {
  const spans = it.width && it.bays ? splitBays(it.width, it.bays, it.product ?? "") : [];
  const parts = [
    products.find((p) => p.slug === it.product)?.name ?? "제품 미정",
    it.angleSize && `${it.angleSize} 규격`,
    it.color && assemblyAngle.colors.find((c) => c.value === it.color)?.label,
    it.board && `선반판 ${boards.find((b) => b.value === it.board)?.label}`,
    it.layout && (it.layout === "connected" && it.bays ? `연결형 ${it.bays}개 연결${spans.length ? ` (${spanLabel(spans)})` : ""}` : label(layouts, it.layout)),
    [it.width, it.depth, it.height].some(Boolean) &&
      `가로 ${it.width ?? "?"} × 깊이 ${it.depth ?? "?"} × 높이 ${it.height ?? "?"}mm`,
    it.tiers && `${it.tiers}단`,
    it.quantity && `${it.quantity}개`,
  ];
  return parts.filter(Boolean).join(" · ");
}

export function buildQuoteEmail(q: QuoteInput, requestNo: string, photoCount: number) {
  const place = label(q.customerType === "business" ? bizPlaces : homePlaces, q.place);
  const rows: [string, string][] = [
    ["접수번호", requestNo],
    ["고객", `${label(customerTypes, q.customerType)}${q.company ? ` · ${q.company}` : ""}`],
    ["이름", q.name],
    ["연락처", phoneDisplay(q.phone)],
    ["이메일", q.email],
    ["문의 유형", label(inquiryTypeLabels, q.inquiryType)],
    ["설치 장소", place],
    ["받는 방법", label(receiveModes, q.receiveMode)],
    ["설치 지역", q.region],
    ["층수·엘리베이터", [q.floor, label(elevators, q.elevator)].filter(Boolean).join(" · ")],
    ["희망 납기", q.dueDate],
    ["세금계산서", q.taxInvoice ? "발행 필요" : ""],
    ["사진", photoCount ? `${photoCount}장 첨부` : ""],
  ];
  const shown = rows.filter(([, v]) => v);
  const items = q.items.map(itemLine);

  const subject = `[대한앵글산업 견적 문의] ${q.name} ${label(inquiryTypeLabels, q.inquiryType)}${place ? ` · ${place}` : ""} (${requestNo})`;
  const td = 'style="padding:6px 10px;border-bottom:1px solid #e5e7eb;vertical-align:top"';
  const html = `<div style="font-family:'Malgun Gothic',sans-serif;font-size:15px;color:#17202c">
<p style="font-size:18px;font-weight:700">새 견적 문의가 들어왔습니다</p>
<p><a href="tel:${esc(q.phone)}" style="display:inline-block;padding:10px 16px;background:#1b3556;color:#fff;text-decoration:none;font-weight:700;border-radius:4px">${esc(q.name)}님에게 전화 ${esc(phoneDisplay(q.phone))}</a></p>
<table style="border-collapse:collapse">${shown
    .map(([k, v]) => `<tr><td ${td}><b>${esc(k)}</b></td><td ${td}>${esc(v)}</td></tr>`)
    .join("")}</table>
${items.length ? `<p style="font-weight:700;margin-top:16px">원하는 제품</p><ol>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ol>` : ""}
${q.message ? `<p style="font-weight:700;margin-top:16px">문의 내용</p><p style="white-space:pre-wrap">${esc(q.message)}</p>` : ""}
</div>`;
  const text = [
    "새 견적 문의가 들어왔습니다",
    ...shown.map(([k, v]) => `${k}: ${v}`),
    ...(items.length ? ["", "원하는 제품", ...items.map((i, n) => `${n + 1}. ${i}`)] : []),
    ...(q.message ? ["", "문의 내용", q.message] : []),
  ].join("\n");
  return { subject, html, text };
}
