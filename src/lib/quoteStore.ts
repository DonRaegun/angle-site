import "server-only";
import { createHash } from "node:crypto";
import type { QuoteInput } from "./quote";
import { buildQuoteEmail } from "./quoteEmail";

// 견적 문의 저장(Supabase)과 사장님 알림(Resend). 패키지 없이 REST API를 fetch로 호출한다.
// 환경변수가 없으면 configured()가 false → 양식은 "온라인 접수 준비 중" 안내로 동작한다.
// 환경변수는 쓸 때마다 읽는다 (모듈을 처음 불러올 때 값이 굳으면 설정을 바꿔도 반영되지 않음)
const env = () => ({
  url: process.env.SUPABASE_URL,
  key: process.env.SUPABASE_SERVICE_ROLE_KEY, // 서버 전용 비밀키(sb_secret_… 또는 예전 service_role JWT) — 브라우저로 절대 보내지 않음
  resendKey: process.env.RESEND_API_KEY,
  notifyTo: process.env.QUOTE_NOTIFY_EMAIL,
  // 도메인 인증 전에는 Resend 기본 주소로만 보낼 수 있다 (받는 사람은 Resend 가입 이메일로 제한됨)
  notifyFrom: process.env.QUOTE_FROM_EMAIL ?? "대한앵글산업 견적 알림 <onboarding@resend.dev>",
});
// 새 비밀키(sb_secret_)는 apikey 헤더로만 보낸다. 예전 JWT 키만 Authorization: Bearer 도 함께
const authHeaders = (key: string): Record<string, string> =>
  key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };

export const CONSENT_VERSION = "2026-12-01";
export const storeConfigured = () => Boolean(env().url && env().key);

export const db = (path: string, init: RequestInit = {}) =>
  fetch(`${env().url}${path}`, {
    ...init,
    headers: { ...authHeaders(env().key!), ...init.headers },
    cache: "no-store",
  });

/** IP 원문 대신 해시만 저장 (연속 제출 제한용) */
export const hashIp = (ip: string) => createHash("sha256").update(`${env().key}:${ip}`).digest("hex").slice(0, 32);

/** 최근 10분 안에 같은 사람이 보낸 문의 수 */
export async function recentCount(ipHash: string) {
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const res = await db(`/rest/v1/quote_requests?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`, {
    headers: { Prefer: "count=exact", Range: "0-0" },
  });
  const total = res.headers.get("content-range")?.split("/")[1];
  return Number(total ?? 0);
}

export type Photo = { name: string; type: string; bytes: Buffer };

const photoPath = (requestNo: string, p: Photo, i: number) =>
  `${requestNo}/${i + 1}.${p.type === "image/webp" ? "webp" : p.type === "image/png" ? "png" : "jpg"}`;

/** 행을 저장한 뒤 올린다 (접수번호가 겹쳐 다시 시도할 때 주인 없는 사진이 남지 않게). 실패해도 메일 첨부로 사진은 전달된다 */
async function uploadPhotos(requestNo: string, photos: Photo[]) {
  for (const [i, p] of photos.entries()) {
    const path = photoPath(requestNo, p, i);
    const res = await db(`/storage/v1/object/quote-photos/${path}`, {
      method: "POST",
      headers: { "Content-Type": p.type, "x-upsert": "true" },
      body: new Uint8Array(p.bytes),
    });
    if (!res.ok) console.error("사진 업로드 실패", path, res.status, await res.text());
  }
}

/** 저장 후 접수번호를 돌려준다. 접수번호가 동시에 겹치면 한 번 더 시도 */
export async function saveQuote(q: QuoteInput, photos: Photo[], ipHash: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const noRes = await db("/rest/v1/rpc/next_request_no", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    if (!noRes.ok) throw new Error(`접수번호 생성 실패 ${noRes.status} ${await noRes.text()}`);
    const requestNo = (await noRes.json()) as string;
    const photoPaths = photos.map((p, i) => photoPath(requestNo, p, i));
    const res = await db("/rest/v1/quote_requests", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        request_no: requestNo,
        customer_type: q.customerType,
        name: q.name,
        phone: q.phone,
        company: q.company,
        email: q.email,
        inquiry_type: q.inquiryType,
        place: q.place,
        items: q.items,
        receive_mode: q.receiveMode,
        region: q.region,
        floor: q.floor,
        elevator: q.elevator,
        due_date: q.dueDate,
        tax_invoice: q.taxInvoice,
        message: q.message,
        photo_paths: photoPaths,
        consent_at: new Date().toISOString(),
        consent_version: CONSENT_VERSION,
        ip_hash: ipHash,
      }),
    });
    if (res.ok) {
      await uploadPhotos(requestNo, photos);
      return requestNo;
    }
    if (res.status !== 409) throw new Error(`문의 저장 실패 ${res.status} ${await res.text()}`);
  }
  throw new Error("접수번호가 계속 겹쳐 저장하지 못함");
}

/** 사장님 알림 메일. 실패해도 문의는 이미 저장됐으므로 false만 돌려준다 */
export async function notifyOwner(q: QuoteInput, requestNo: string, photos: Photo[]) {
  const { resendKey, notifyTo, notifyFrom } = env();
  if (!resendKey || !notifyTo) {
    console.warn("견적 알림 메일 생략: RESEND_API_KEY 또는 QUOTE_NOTIFY_EMAIL 없음");
    return false;
  }
  const mail = buildQuoteEmail(q, requestNo, photos.length);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: notifyFrom,
      to: [notifyTo],
      reply_to: q.email || undefined,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      attachments: photos.map((p, i) => ({ filename: `${requestNo}-${i + 1}.${p.type.split("/")[1]}`, content: p.bytes.toString("base64") })),
    }),
  });
  if (!res.ok) console.error("견적 알림 메일 실패", res.status, await res.text());
  return res.ok;
}
