import { assemblyAngle, boards, hasBoard, type ProductSlug } from "../content/products";
import { MIN_MM, tooSmall } from "./design";

// 견적 문의 입력 검사 — 서버(Server Action)에서 반드시 다시 실행한다. 브라우저 검사는 편의용일 뿐.
// 출장 설치는 '받는 방법'에서 고른다 (문의 유형과 겹치지 않게, 2026-12-07)
export const inquiryTypes = [
  { value: "custom", label: "제작 견적" },
  { value: "other", label: "기타 문의" },
] as const;
// 표시용: 2026-12-07 전에 '출장 설치' 유형으로 접수된 문의도 제작 견적으로 보여 준다
export const inquiryTypeLabels: readonly { value: string; label: string }[] = [...inquiryTypes, { value: "install", label: "제작 견적" }];
export const receiveModes = [
  // (2026-12-03) 가게 수령은 직접 조립 / 조립 상태로 구분
  { value: "parts", label: "재단 부품 수령 (직접 조립)" },
  { value: "pickup", label: "조립해서 수령" },
  { value: "install", label: "출장 설치" },
  { value: "undecided", label: "미정" },
] as const;
export const layouts = [
  { value: "single", label: "단독" },
  { value: "connected", label: "연결형" },
] as const;
// 출장 설치일 때 운반 난이도 — 층수와 엘리베이터 유무 (다른 업체 견적 양식에서도 꼭 묻는 항목)
export const elevators = [
  { value: "yes", label: "엘리베이터 있음" },
  { value: "no", label: "엘리베이터 없음" },
] as const;
export const customerTypes = [
  { value: "personal", label: "개인" },
  { value: "business", label: "사업체" },
] as const;

// 설치 장소는 폼에서 뺐다. 아래 목록은 이전 접수분을 메일·엑셀에 표시할 때 쓴다
export const homePlaces = [
  { value: "balcony", label: "베란다" },
  { value: "utility", label: "다용도실" },
  { value: "room", label: "드레스룸·방" },
  { value: "home-storage", label: "창고" },
  { value: "home-other", label: "기타" },
] as const;
export const bizPlaces = [
  { value: "warehouse", label: "창고·물류" },
  { value: "cold-storage", label: "저온창고" },
  { value: "store", label: "매장" },
  { value: "factory", label: "공장·작업장" },
  { value: "office", label: "사무실" },
  { value: "biz-other", label: "기타" },
] as const;

type InquiryType = (typeof inquiryTypes)[number]["value"];
type ReceiveMode = (typeof receiveModes)[number]["value"];
type CustomerType = (typeof customerTypes)[number]["value"];
type Layout = (typeof layouts)[number]["value"];

export type QuoteInput = {
  customerType: CustomerType;
  name: string;
  phone: string; // 숫자만
  place: string; // 설치 장소 — 고객 구분에 맞는 선택지만
  // 사업체만 (개인이면 빈 값)
  company: string;
  email: string; // 견적서·세금계산서 받을 주소
  taxInvoice: boolean; // 세금계산서 발행 필요
  dueDate: string; // 희망 납기 (자유 입력)
  inquiryType: InquiryType;
  items: QuoteItem[]; // 제품 줄 — 다른 제품·크기·연결형을 여러 개 원할 수 있음. 빈 줄은 뺀다
  receiveMode: ReceiveMode | "";
  region: string;
  // 출장 설치일 때만 (그 외에는 빈 값)
  floor: string; // 예: 3층, 지하 1층
  elevator: "yes" | "no" | "";
  message: string;
};

export type QuoteItem = {
  product: ProductSlug | "";
  layout: Layout | "";
  bays: number | null; // 연결형 연결 개수
  angleSize: string; // 조립식앵글 규격(620·420), 그 외 제품은 ""
  color: string; // 조립식앵글 색상 값, 그 외 제품은 ""
  board: string; // 선반판 값 (무볼트·조립식), 그 외 제품은 ""
  width: number | null; // mm, 연결형은 전체 길이
  depth: number | null;
  height: number | null;
  tiers: number | null; // 단수
  quantity: number | null;
};
const numKeys = ["bays", "width", "depth", "height", "tiers", "quantity"] as const;
export const MAX_ITEMS = 10;

/** 키: 항목 이름, 크기 줄은 "width.0"처럼 줄 번호를 붙인다 */
export type QuoteErrors = Record<string, string>;

const MAX_MM = 20000; // 20m — 오타(0 하나 더) 정도만 거른다
const pick = <T extends string>(v: string, allowed: readonly { value: T }[]) =>
  allowed.some((a) => a.value === v) ? (v as T) : null;

function num(raw: string, max: number): number | null | "bad" {
  const s = raw.replace(/[,\s]/g, "");
  if (!s) return null;
  if (!/^\d+$/.test(s)) return "bad";
  const n = Number(s);
  return n > 0 && n <= max ? n : "bad";
}

/** 폼 값(문자열)을 검사해 정리된 값 또는 항목별 오류를 돌려준다 */
export function validateQuote(
  get: (key: string) => string,
  productSlugs: readonly string[],
): { ok: true; value: QuoteInput } | { ok: false; errors: QuoteErrors } {
  const errors: QuoteErrors = {};
  const text = (key: string, max: number) => get(key).trim().slice(0, max);

  const name = text("name", 30);
  if (!name) errors.name = "이름을 입력해 주세요.";

  const phone = get("phone").replace(/\D/g, "");
  if (!phone) errors.phone = "연락처를 입력해 주세요.";
  else if (!/^0\d{8,10}$/.test(phone)) errors.phone = "연락처를 확인해 주세요. (예: 010-1234-5678)";

  const inquiryType = pick(get("inquiryType"), inquiryTypes);
  if (!inquiryType) errors.inquiryType = "문의 유형을 골라 주세요.";

  if (get("consent") !== "on") errors.consent = "개인정보 수집·이용에 동의해 주세요.";

  const max = { bays: 50, width: MAX_MM, depth: MAX_MM, height: MAX_MM, tiers: 30, quantity: 999 };
  const items: QuoteItem[] = [];
  // '기타' 문의는 화면에서 제품·크기 칸을 숨기므로 남아 있던 값도 무시한다
  for (let i = 0; inquiryType !== "other" && i < MAX_ITEMS; i++) {
    const product = get(`product.${i}`);
    const layout = pick(get(`layout.${i}`), layouts) ?? "";
    const item = { product: productSlugs.includes(product) ? (product as ProductSlug) : "", layout } as QuoteItem;
    // 조립식앵글일 때만 규격·색상을 받는다 (다른 제품으로 바꾸면 화면에서 숨겨지므로 무시)
    const assembly = item.product === "assembly-angle";
    const size = get(`angleSize.${i}`);
    const color = get(`color.${i}`);
    item.angleSize = assembly && (assemblyAngle.sizes as readonly string[]).includes(size) ? size : "";
    item.color = assembly && assemblyAngle.colors.some((c) => c.value === color) ? color : "";
    if (item.color === "zinc" && item.angleSize && !(assemblyAngle.zincSizes as readonly string[]).includes(item.angleSize))
      errors[`color.${i}`] = `${item.angleSize} 규격은 아연이 없습니다. 청회색이나 백색을 골라 주세요.`;
    const board = get(`board.${i}`);
    item.board = hasBoard(item.product) && boards.some((b) => b.value === board) ? board : "";
    for (const k of numKeys) {
      const v = num(get(`${k}.${i}`), max[k]);
      if (v === "bad") errors[`${k}.${i}`] = "숫자만 입력해 주세요.";
      item[k] = v === "bad" ? null : v;
      if (typeof v === "number" && tooSmall(k, v))
        errors[`${k}.${i}`] = `mm 단위로 ${MIN_MM[k as keyof typeof MIN_MM]} 이상 적어 주세요. (120cm는 1200)`;
    }
    if (layout !== "connected") item.bays = null; // 단독으로 바꾼 뒤 남은 연결 개수는 무시
    if (item.product || item.layout || item.angleSize || item.color || item.board || numKeys.some((k) => item[k] !== null)) items.push(item);
  }

  const customerType = pick(get("customerType"), customerTypes) ?? "personal";
  // 이메일은 사업체만 받는다 — 개인이면 숨겨진 칸이므로 검사도 하지 않음
  const email = customerType === "business" ? text("email", 100) : "";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "이메일 주소를 확인해 주세요. (예: name@example.com)";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const receiveMode = pick(get("receiveMode"), receiveModes) ?? "";
  const install = receiveMode === "install";
  const biz = customerType === "business";
  return {
    ok: true,
    value: {
      customerType,
      name,
      phone,
      place: pick(get("place"), biz ? bizPlaces : homePlaces) ?? "",
      company: biz ? text("company", 50) : "",
      email,
      taxInvoice: biz && get("taxInvoice") === "on",
      dueDate: biz ? text("dueDate", 30) : "",
      inquiryType: inquiryType!,
      items,
      receiveMode,
      region: install ? text("region", 60) : "",
      floor: install ? text("floor", 20) : "",
      elevator: install ? (pick(get("elevator"), elevators) ?? "") : "",
      message: text("message", 2000),
    },
  };
}

/** 입력 중인 연락처에 "-" 넣기. 숫자 아닌 글자는 지운다 (서버는 숫자만 저장) */
export function formatPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  const head = digits.startsWith("02") ? 2 : 3;
  const rest = digits.slice(head);
  if (!rest) return digits;
  const mid = digits.startsWith("010") || rest.length >= 8 ? 4 : 3;
  const tail = rest.slice(mid);
  return [digits.slice(0, head), rest.slice(0, mid), tail].filter(Boolean).join("-");
}
