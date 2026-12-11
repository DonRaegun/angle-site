"use client";

import { useActionState, useState } from "react";
import { purposes } from "@/content/cases";
import { products } from "@/content/products";
import { MAX_CASE_PHOTOS } from "@/lib/caseInput";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { submitCase, type CaseState } from "./actions";

const field = "min-h-13 rounded-[2px] border border-steel-300 bg-white px-3";
type Picked = { blob: Blob; url: string };

export function CaseForm() {
  const [round, setRound] = useState(0);
  // 올린 뒤 "사례 더 올리기"를 누르면 폼을 새로 연다
  return <Form key={round} again={() => setRound(round + 1)} />;
}

function Form({ again }: { again: () => void }) {
  const [state, formAction, pending] = useActionState<CaseState, FormData>(submitCase, { status: "idle" });
  const [photos, setPhotos] = useState<Picked[]>([]);
  const [product, setProduct] = useState("");
  const [photoError, setPhotoError] = useState("");

  async function pick(files: FileList | null) {
    const room = MAX_CASE_PHOTOS - photos.length;
    const next: Picked[] = [];
    let failed = false;
    for (const f of Array.from(files ?? []).slice(0, room)) {
      const blob = await shrinkPhoto(f);
      if (blob) next.push({ blob, url: URL.createObjectURL(blob) });
      else failed = true;
    }
    setPhotos([...photos, ...next]);
    setPhotoError(failed ? "읽지 못한 사진이 있어요. 사진 파일인지 확인해 주세요." : (files?.length ?? 0) > room ? `사진은 ${MAX_CASE_PHOTOS}장까지 올릴 수 있어요.` : "");
  }

  if (state.status === "done") {
    return (
      <div role="status" className="grid gap-3 rounded border border-line bg-white p-5">
        <p className="text-[18px] font-extrabold">사이트에 올렸어요.</p>
        <button type="button" onClick={again} className="min-h-13 rounded bg-navy font-bold text-white">
          사례 더 올리기
        </button>
      </div>
    );
  }

  return (
    <form
      action={(fd) => {
        photos.forEach((p, i) => fd.append("photos", p.blob, `photo-${i + 1}.webp`));
        formAction(fd);
      }}
      className="grid gap-4 rounded border border-line bg-white p-5"
    >
      <div className="grid gap-2">
        <span className="font-bold">시공 사진 (최대 {MAX_CASE_PHOTOS}장, 첫 번째가 대표 사진)</span>
        {photos.length > 0 && (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {photos.map((p, i) => (
              <li key={p.url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`고른 사진 ${i + 1}`} className="aspect-square w-full rounded object-cover" />
                <button type="button" onClick={() => setPhotos(photos.filter((x) => x !== p))} aria-label={`사진 ${i + 1} 빼기`} className="absolute right-1 top-1 min-h-9 min-w-9 rounded bg-navy font-bold text-white">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        {photos.length < MAX_CASE_PHOTOS && (
          <input type="file" accept="image/*" multiple onChange={(e) => { void pick(e.target.files); e.target.value = ""; }} className="min-h-13 rounded-[2px] border border-dashed border-steel-300 p-3" />
        )}
        {photoError && <p role="alert" className="font-bold text-accent">{photoError}</p>}
      </div>

      <label className="grid gap-1 font-bold">
        제품 종류
        <select name="product" required value={product} onChange={(e) => setProduct(e.target.value)} className={field}>
          <option value="">고르기</option>
          {products.map((p) => (
            <option key={p.slug} value={p.slug}>{p.name}</option>
          ))}
          <option value="other">그 밖의 제품 (직접 적기)</option>
        </select>
      </label>
      {product === "other" && (
        <label className="grid gap-1 font-bold">
          제품 이름
          <input name="kind" required maxLength={20} placeholder="예: 파레트랙" className={field} />
        </label>
      )}

      <label className="grid gap-1 font-bold">
        설치 장소
        <select name="purpose" required defaultValue="" className={field}>
          <option value="">고르기</option>
          {purposes.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 font-bold">
        제목 <span className="font-normal text-muted">(비워 두면 “창고 중량랙 설치”처럼 자동으로 만들어요)</span>
        <input name="title" maxLength={60} className={field} />
      </label>
      <label className="grid gap-1 font-bold">
        지역 <span className="font-normal text-muted">(선택)</span>
        <input name="region" maxLength={30} placeholder="예: 인천 서구" className={field} />
      </label>
      <label className="grid gap-1 font-bold">
        작업 내용 <span className="font-normal text-muted">(선택)</span>
        <textarea name="work" maxLength={500} rows={3} className="rounded-[2px] border border-steel-300 bg-white p-3" />
      </label>

      {state.status === "error" && <p role="alert" className="font-bold text-accent">{state.message}</p>}
      <button disabled={pending || photos.length === 0} className="min-h-13 rounded bg-navy font-bold text-white disabled:opacity-60">
        {pending ? "올리는 중…" : "사이트에 올리기"}
      </button>
    </form>
  );
}
