import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// 관리 화면 로그인: 비밀번호 하나(사장님용). 쿠키에는 만료 시각과 서명만 담는다.
// shortcut: 로그인 시도 횟수 제한 없음 — 대신 비밀번호 12자 이상을 요구한다. 계정이 늘거나 공개 후 시도가 보이면 Supabase Auth로 바꾼다
export const MIN_PASSWORD = 12;
export const SESSION_DAYS = 30;

const sign = (value: string, secret: string) => createHmac("sha256", secret).update(value).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const samePassword = (input: string, password: string) => password.length >= MIN_PASSWORD && same(input, password);

export function makeToken(secret: string, now = Date.now()) {
  const expires = String(now + SESSION_DAYS * 86_400_000);
  return `${expires}.${sign(expires, secret)}`;
}

export function validToken(token: string, secret: string, now = Date.now()) {
  const [expires, signature] = token.split(".");
  return Boolean(expires && signature) && Number(expires) > now && same(signature, sign(expires, secret));
}
