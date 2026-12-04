"use client";

import { unstable_rethrow } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { statuses, statusLabels } from "@/lib/adminStatus";
import { saveStatus } from "./actions";

/** 누르자마자 선택 표시를 바꾸고 뒤에서 저장한다. 저장이 안 되면 원래 표시로 돌아간다 */
export function StatusButtons({ no, status }: { no: string; status: string }) {
  const [shown, setShown] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const save = (next: string) =>
    startTransition(async () => {
      setShown(next);
      setFailed(false);
      try {
        if (!(await saveStatus(no, next))) setFailed(true);
      } catch (error) {
        unstable_rethrow(error); // 로그인이 풀려 이동하는 경우
        setFailed(true);
      }
    });

  return (
    <>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {statuses.filter((s) => s !== "new").map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={shown === s}
            disabled={pending}
            onClick={() => save(s)}
            className="min-h-12 rounded border border-navy font-bold text-navy transition active:scale-95 aria-pressed:bg-navy aria-pressed:text-white motion-reduce:transition-none"
          >
            {statusLabels[s]}
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-2 min-h-6 text-sm font-bold ${failed ? "text-accent" : "text-muted"}`}>
        {pending ? "저장 중…" : failed ? "저장을 마치지 못했습니다. 다시 눌러 주세요." : ""}
      </p>
    </>
  );
}
