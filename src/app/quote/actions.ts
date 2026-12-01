"use server";

import { products } from "@/content/products";
import { validateQuote, type QuoteErrors } from "@/lib/quote";

export type QuoteState =
  | { status: "idle" }
  | { status: "error"; errors: QuoteErrors; values: Record<string, string> }
  | { status: "not_connected"; values: Record<string, string> };

export async function submitQuote(_prev: QuoteState, formData: FormData): Promise<QuoteState> {
  const get = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : "";
  };
  // 입력 유지용(React가 제출 뒤 폼을 초기화하므로 defaultValue로 되돌린다). 사진은 보내지 않는다.
  const values = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

  // 스팸 방지: 사람에게 보이지 않는 칸에 값이 있으면 봇
  if (get("website")) return { status: "not_connected", values: {} };

  const result = validateQuote(get, products.map((p) => p.slug));
  if (!result.ok) return { status: "error", errors: result.errors, values };

  // shortcut: 저장·알림 미연결 — Supabase 저장 + 사장님 이메일 알림을 붙이면 접수번호를 돌려준다(ROADMAP Phase 2).
  return { status: "not_connected", values };
}
