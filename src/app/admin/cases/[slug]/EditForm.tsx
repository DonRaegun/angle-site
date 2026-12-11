"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { MAX_CASE_PHOTOS } from "@/lib/caseInput";
import { PhotoPicker, appendPhotos, type PhotoItem } from "../../PhotoPicker";
import { btnPrimary, card } from "../../ui";
import { saveCase, type CaseState } from "../actions";
import { CaseFields, type CaseDefaults } from "../CaseFields";

export function EditForm({ slug, defaults, photos }: { slug: string; defaults: CaseDefaults; photos: PhotoItem[] }) {
  const [state, formAction, pending] = useActionState<CaseState, FormData>(saveCase.bind(null, slug), { status: "idle" });
  const [items, setItems] = useState<PhotoItem[]>(photos);
  const [photoError, setPhotoError] = useState("");
  return (
    <form
      action={(fd) => {
        appendPhotos(fd, items);
        formAction(fd);
      }}
      className={`${card} grid gap-4`}
    >
      <span className="font-bold">사진 (첫 번째가 대표 사진, 최대 {MAX_CASE_PHOTOS}장)</span>
      <PhotoPicker items={items} onChange={setItems} max={MAX_CASE_PHOTOS} error={photoError} onError={setPhotoError} />
      <CaseFields defaults={defaults} />
      {state.status === "error" && <p role="alert" className="font-bold text-accent">{state.message}</p>}
      <button disabled={pending || items.length === 0} className={btnPrimary}>{pending ? "저장 중…" : "저장하기"}</button>
      <Link href="/admin/cases" className="inline-flex min-h-11 items-center justify-center text-muted underline">취소</Link>
    </form>
  );
}
