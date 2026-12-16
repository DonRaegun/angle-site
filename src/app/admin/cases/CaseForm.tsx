"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { MAX_CASE_PHOTOS } from "@/lib/caseInput";
import { PhotoPicker, appendPhotos, type PhotoItem } from "../PhotoPicker";
import { btnPrimary, card, saveBar } from "../ui";
import { submitCase, type CaseState } from "./actions";
import { CaseFields } from "./CaseFields";

export function CaseForm() {
  const [round, setRound] = useState(0);
  // 올린 뒤 "사례 더 올리기"를 누르면 폼을 새로 연다
  return <Form key={round} again={() => setRound(round + 1)} />;
}

function Form({ again }: { again: () => void }) {
  const [state, formAction, pending] = useActionState<CaseState, FormData>(submitCase, { status: "idle" });
  const [items, setItems] = useState<PhotoItem[]>([]);
  const [photoError, setPhotoError] = useState("");

  if (state.status === "done") {
    return (
      <div role="status" className={`${card} grid gap-3`}>
        <p className="text-[18px] font-extrabold">사이트에 올렸어요.</p>
        <button type="button" onClick={again} className={btnPrimary}>사례 더 올리기</button>
        <Link href="/admin/cases" className="inline-flex min-h-11 items-center justify-center font-bold text-navy underline">사례 목록 보기</Link>
      </div>
    );
  }

  return (
    <form
      action={(fd) => {
        appendPhotos(fd, items);
        formAction(fd);
      }}
      className={`${card} grid gap-4`}
    >
      <span className="font-bold">시공 사진 (최대 {MAX_CASE_PHOTOS}장)</span>
      <PhotoPicker items={items} onChange={setItems} max={MAX_CASE_PHOTOS} error={photoError} onError={setPhotoError} />
      <CaseFields />
      {state.status === "error" && <p role="alert" className="font-bold text-accent">{state.message}</p>}
      <div className={`${saveBar} grid-cols-[auto_1fr]`}>
        <Link href="/admin/cases" className="inline-flex min-h-14 items-center justify-center px-4 text-muted underline">취소</Link>
        <button disabled={pending || items.length === 0} className={btnPrimary}>{pending ? "올리는 중…" : "사이트에 올리기"}</button>
      </div>
    </form>
  );
}
