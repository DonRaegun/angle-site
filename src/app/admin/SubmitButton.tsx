"use client";

import { useFormStatus } from "react-dom";

/** 누르는 즉시 눌림 효과와 "저장 중…"을 보여 주는 form 버튼 */
export function SubmitButton({ className, children, ...props }: React.ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button
      {...props}
      disabled={pending}
      aria-busy={pending}
      className={`${className} transition active:scale-95 aria-busy:animate-pulse aria-busy:bg-steel-300 aria-busy:text-navy motion-reduce:transition-none motion-reduce:aria-busy:animate-none`}
    >
      {pending ? "저장 중…" : children}
    </button>
  );
}
