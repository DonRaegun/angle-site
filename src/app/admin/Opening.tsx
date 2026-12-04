"use client";

import { useLinkStatus } from "next/link";

/** Link 안에 넣는다. 누른 뒤 화면이 바뀌기 전까지 표시 */
export function Opening() {
  const { pending } = useLinkStatus();
  return pending ? <span role="status" className="ml-2 animate-pulse text-sm font-bold motion-reduce:animate-none">여는 중…</span> : null;
}
