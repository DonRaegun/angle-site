"use client";

import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { btnGhost } from "./ui";

/** key: 기존 사진은 서버가 알려 준 값, 새 사진은 미리보기 주소. blob이 있으면 새 사진 */
export type PhotoItem = { key: string; url: string; blob?: Blob };

/** 사진 순서(order)와 새 사진 파일(photos)을 폼 데이터에 담는다. 첫 번째가 대표 사진 */
export function appendPhotos(fd: FormData, items: PhotoItem[]) {
  let n = 0;
  for (const it of items) {
    if (it.blob) {
      fd.append("order", `new:${n}`);
      fd.append("photos", it.blob, `photo-${++n}.webp`);
    } else fd.append("order", it.key);
  }
}

export function PhotoPicker({ items, onChange, max, error, onError }: { items: PhotoItem[]; onChange: (next: PhotoItem[]) => void; max: number; error: string; onError: (m: string) => void }) {
  async function add(files: FileList | null) {
    const room = max - items.length;
    const next: PhotoItem[] = [];
    let unreadable = false;
    for (const f of Array.from(files ?? []).slice(0, room)) {
      const blob = await shrinkPhoto(f);
      if (blob) next.push({ key: URL.createObjectURL(blob), url: URL.createObjectURL(blob), blob });
      else unreadable = true;
    }
    onChange([...items, ...next]);
    onError(unreadable ? "읽지 못한 사진이 있어요. 사진 파일인지 확인해 주세요." : (files?.length ?? 0) > room ? `사진은 ${max}장까지 올릴 수 있어요.` : "");
  }
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const arrow = "min-h-12 rounded-lg border border-navy font-bold text-navy disabled:opacity-30";

  return (
    <div className="grid gap-3">
      {items.length > 0 && (
        <ul className="grid grid-cols-3 gap-2">
          {items.map((p, i) => (
            <li key={p.key} className="grid content-start gap-1.5">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`사진 ${i + 1}`} className={`aspect-square w-full rounded-lg object-cover ${i === 0 ? "outline-3 outline-navy" : ""}`} />
                {i === 0 && <span className="absolute left-1 top-1 rounded bg-navy px-2 py-0.5 text-sm font-bold text-white">대표</span>}
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={arrow} aria-label={`사진 ${i + 1} 앞으로`}>←</button>
                <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className={arrow} aria-label={`사진 ${i + 1} 뒤로`}>→</button>
              </div>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="min-h-12 rounded-lg border border-accent font-bold text-accent">빼기</button>
            </li>
          ))}
        </ul>
      )}
      {items.length < max && (
        <label className={`${btnGhost} cursor-pointer border-2 border-dashed bg-steel-50`}>
          ＋ 사진 추가 ({items.length}/{max})
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {error && <p role="alert" className="font-bold text-accent">{error}</p>}
    </div>
  );
}
