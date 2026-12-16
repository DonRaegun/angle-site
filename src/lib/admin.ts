import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { makeToken, MIN_PASSWORD, SESSION_DAYS, samePassword, validToken } from "./adminSession";
import type { QuoteInput } from "./quote";
import { db, storeConfigured } from "./quoteStore";
import { canDelete, statuses, type Status } from "./adminStatus";

const COOKIE = "admin_session";
// 비밀번호나 서버 비밀키를 바꾸면 기존 로그인은 모두 풀린다
const secret = () => `${process.env.ADMIN_PASSWORD}:${process.env.SUPABASE_SERVICE_ROLE_KEY}`;

/** 설정이 빠지면 관리 화면은 아예 열리지 않는다 */
export const adminConfigured = () => storeConfigured() && (process.env.ADMIN_PASSWORD?.length ?? 0) >= MIN_PASSWORD;

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  return adminConfigured() && validToken(token, secret());
}

/** 손님 정보를 읽거나 바꾸는 모든 곳에서 먼저 부른다 */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function logIn(password: string) {
  if (!adminConfigured() || !samePassword(password, process.env.ADMIN_PASSWORD!)) return false;
  (await cookies()).set(COOKIE, makeToken(secret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_DAYS * 86_400,
  });
  return true;
}

export async function logOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export type Row = {
  request_no: string; created_at: string; status: string;
  customer_type: QuoteInput["customerType"]; name: string; phone: string; company: string; email: string;
  inquiry_type: QuoteInput["inquiryType"]; place: string; items: QuoteInput["items"]; receive_mode: QuoteInput["receiveMode"];
  region: string; floor: string; elevator: QuoteInput["elevator"]; due_date: string; tax_invoice: boolean; message: string; photo_paths: string[];
};

export const toQuote = (r: Row) =>
  ({
    customerType: r.customer_type, name: r.name, phone: r.phone, company: r.company, email: r.email,
    inquiryType: r.inquiry_type, place: r.place, items: r.items, receiveMode: r.receive_mode,
    region: r.region, floor: r.floor, elevator: r.elevator, dueDate: r.due_date, taxInvoice: r.tax_invoice, message: r.message,
  }) as QuoteInput;

async function rows(query: string): Promise<Row[]> {
  await requireAdmin();
  const res = await db(`/rest/v1/quote_requests?${query}`);
  if (!res.ok) throw new Error(`문의 읽기 실패 ${res.status} ${await res.text()}`);
  return res.json();
}

const isRequestNo = (no: string) => /^\d{8}-\d{3,}$/.test(no);

// shortcut: 최근 1000건만 세고 보여 준다(Supabase 기본 최대치), 넘으면 서버에서 상태별로 세고 쪽을 나눈다
export const listQuotes = () => rows("select=request_no,created_at,status,name,company,phone,region,message,inquiry_type&order=created_at.desc&limit=1000");

/** 내려받기용: 전체를 1000건씩 나눠 읽는다 (Supabase 한 번 최대치) */
export async function allQuotes() {
  const all: Row[] = [];
  for (;;) {
    const page = await rows(`select=*&order=created_at.desc&limit=1000&offset=${all.length}`);
    all.push(...page);
    if (page.length < 1000) return all;
  }
}

export const getQuote = async (no: string) => (isRequestNo(no) ? (await rows(`select=*&request_no=eq.${no}`))[0] : undefined);

/** 첨부 사진은 비공개 저장소라 10분짜리 주소를 만들어 보여 준다 */
export async function photoUrls(paths: string[]) {
  await requireAdmin();
  const urls = await Promise.all(
    paths.map(async (path) => {
      const res = await db(`/storage/v1/object/sign/quote-photos/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 600 }),
      });
      if (!res.ok) return null;
      const { signedURL } = (await res.json()) as { signedURL: string };
      return `${process.env.SUPABASE_URL}/storage/v1${signedURL}`;
    }),
  );
  return urls.filter((u): u is string => u !== null);
}

/** from: 지금 상태가 이 값일 때만 바꾼다 */
export async function setStatus(no: string, status: string, from?: Status) {
  await requireAdmin();
  if (!isRequestNo(no) || !statuses.includes(status as Status)) return;
  const res = await db(`/rest/v1/quote_requests?request_no=eq.${no}${from ? `&status=eq.${from}` : ""}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`상태 저장 실패 ${res.status} ${await res.text()}`);
}

/** 첨부 사진을 먼저 지우고 문의를 지운다 (사진 삭제가 실패하면 문의를 남겨 다시 시도할 수 있게) */
export async function deleteQuote(no: string) {
  const row = await getQuote(no); // 로그인 확인은 getQuote 안에서
  if (!row || !canDelete(row.status, row.created_at)) return;
  if (row.photo_paths.length) {
    const res = await db("/storage/v1/object/quote-photos", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: row.photo_paths }),
    });
    if (!res.ok) throw new Error(`사진 삭제 실패 ${res.status} ${await res.text()}`);
  }
  const res = await db(`/rest/v1/quote_requests?request_no=eq.${no}&status=in.(done,canceled)`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });
  if (!res.ok) throw new Error(`문의 삭제 실패 ${res.status} ${await res.text()}`);
}
