"use client";

import { useActionState, useState } from "react";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { btnPrimary } from "../ui";
import { changeProductPhoto, type ProductPhotoState } from "./actions";

export function ProductPhotoForm({ slug }: { slug: string }) {
  const [state, formAction, pending] = useActionState<ProductPhotoState, FormData>(changeProductPhoto.bind(null, slug), { status: "idle" });
  const [pick, setPick] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState("");

  async function choose(file: File | undefined) {
    if (!file) return;
    const blob = await shrinkPhoto(file);
    setError(blob ? "" : "읽지 못한 사진이에요. 사진 파일인지 확인해 주세요.");
    if (blob) setPick({ blob, url: URL.createObjectURL(blob) });
  }

  return (
    <form
      action={(fd) => {
        if (pick) fd.append("photos", pick.blob, "photo.webp");
        formAction(fd);
      }}
      className="grid gap-3"
    >
      {pick && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={pick.url} alt="새로 고른 사진" className="aspect-[4/3] w-full rounded-lg object-cover" />
      )}
      <label className={`${pick ? "min-h-12 text-base" : "min-h-14 text-lg"} inline-flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-navy bg-white px-6 font-bold text-navy`}>
        {pick ? "다른 사진 고르기" : "＋ 새 사진 고르기"}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {pick && <button disabled={pending} className={btnPrimary}>{pending ? "바꾸는 중…" : "이 사진으로 바꾸기"}</button>}
      {(error || state.status === "error") && <p role="alert" className="font-bold text-accent">{error || (state.status === "error" ? state.message : "")}</p>}
      {state.status === "done" && !pick && <p role="status" className="font-bold text-navy">바꿨어요. 사이트에 바로 보여요.</p>}
    </form>
  );
}
