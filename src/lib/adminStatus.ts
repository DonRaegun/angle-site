// 처리 상태 (값은 docs/QUOTE_SYSTEM.md 3장 중 지금 쓰는 것만)
export const statuses = ["new", "read", "reviewing", "sent", "done", "canceled"] as const;
export type Status = (typeof statuses)[number];
export const statusLabels: Record<string, string> = { new: "안 읽음", read: "답변 전", reviewing: "연락함", sent: "견적 보냄", done: "완료", canceled: "취소" };

const closed = (s: string) => s === "done" || s === "canceled";

/** 목록 위의 묶음. 첫 번째가 기본 화면 */
export const views = [
  { key: "open", label: "처리할 문의", has: (s: string) => !closed(s) },
  { key: "new", label: "안 읽음", has: (s: string) => s === "new" },
  { key: "read", label: "답변 전", has: (s: string) => s === "read" },
  { key: "reviewing", label: "연락함", has: (s: string) => s === "reviewing" },
  { key: "sent", label: "견적 보냄", has: (s: string) => s === "sent" },
  { key: "closed", label: "완료·취소", has: closed },
  { key: "all", label: "전체", has: () => true },
];

/** 한국 날짜 기준으로 접수 후 며칠 지났는지 */
export function age(iso: string, now = Date.now()) {
  const day = (t: number) => Math.floor((t + 9 * 3_600_000) / 86_400_000);
  const days = day(now) - day(Date.parse(iso));
  return days > 0 ? `${days}일 지남` : "오늘 접수";
}
