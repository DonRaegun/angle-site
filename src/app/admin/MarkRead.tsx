"use client";

import { useEffect } from "react";
import { markRead } from "./actions";

/** 화면이 실제로 열렸을 때만 읽음 처리 (링크 미리 불러오기로는 바뀌지 않게) */
export function MarkRead({ no }: { no: string }) {
  useEffect(() => {
    void markRead(no);
  }, [no]);
  return null;
}
