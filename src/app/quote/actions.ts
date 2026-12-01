"use server";

import { headers } from "next/headers";
import { products } from "@/content/products";
import { validateQuote, type QuoteErrors } from "@/lib/quote";
import { hashIp, notifyOwner, recentCount, saveQuote, storeConfigured, type Photo } from "@/lib/quoteStore";

export type QuoteState =
  | { status: "idle" }
  | { status: "error"; errors: QuoteErrors; values: Record<string, string>; message?: string }
  | { status: "not_connected"; values: Record<string, string> }
  | { status: "done"; requestNo: string };

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024; // 브라우저에서 줄여 보내므로 보통 수백 KB
const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"];
const RECENT_LIMIT = 3; // 10분 안에 같은 사람이 이만큼 보냈으면 잠시 막음

export async function submitQuote(_prev: QuoteState, formData: FormData): Promise<QuoteState> {
  const get = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : "";
  };
  // 입력 유지용(React가 제출 뒤 폼을 초기화하므로 defaultValue로 되돌린다)
  const values = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

  // 스팸 방지: 사람에게 보이지 않는 칸에 값이 있으면 봇 — 접수된 것처럼 보이되 저장하지 않는다
  if (get("website")) return { status: "done", requestNo: "-" };

  const result = validateQuote(get, products.map((p) => p.slug));
  if (!result.ok) return { status: "error", errors: result.errors, values };

  // 저장소가 연결되지 않은 환경(로컬·테스트)에서는 접수됐다고 하지 않는다
  if (!storeConfigured()) return { status: "not_connected", values };

  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_PHOTOS || files.some((f) => f.size > MAX_PHOTO_BYTES || !PHOTO_TYPES.includes(f.type)))
    return { status: "error", errors: {}, values, message: "사진은 5장까지, 한 장에 1.5MB 이하로 올려 주세요." };
  const photos: Photo[] = await Promise.all(
    files.map(async (f) => ({ name: f.name, type: f.type, bytes: Buffer.from(await f.arrayBuffer()) })),
  );

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ipHash = hashIp(ip);

  try {
    if ((await recentCount(ipHash)) >= RECENT_LIMIT)
      return {
        status: "error",
        errors: {},
        values,
        message: "짧은 시간에 여러 번 접수되었습니다. 잠시 후 다시 보내 주시거나 전화로 문의해 주세요.",
      };
    const requestNo = await saveQuote(result.value, photos, ipHash);
    await notifyOwner(result.value, requestNo, photos);
    return { status: "done", requestNo };
  } catch (e) {
    console.error("견적 문의 저장 실패", e);
    return { status: "error", errors: {}, values, message: "접수 중 문제가 생겼습니다. 번거로우시겠지만 전화로 문의해 주세요." };
  }
}
