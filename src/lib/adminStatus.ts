// 처리 상태 (값은 docs/QUOTE_SYSTEM.md 3장 중 지금 쓰는 것만)
export const statuses = ["new", "reviewing", "sent", "done", "canceled"] as const;
export type Status = (typeof statuses)[number];
export const statusLabels: Record<string, string> = { new: "새 문의", reviewing: "연락함", sent: "견적 보냄", done: "완료", canceled: "취소" };
