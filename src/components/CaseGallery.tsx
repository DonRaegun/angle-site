"use client";

import { useRef, useState } from "react";
import { Photo } from "./ui";

type Img = { src: string; alt: string };

/**
 * 시공사례 사진. 누르면 전체 화면으로 크게 보고(한 장이든 여러 장이든 닫기 버튼이 있다), 여러 장이면 옆으로 넘겨 본다.
 * 넘기기는 브라우저 기본 가로 스크롤(스냅)이라 휴대폰은 손가락으로 밀면 되고, 버튼·방향키도 된다.
 */
export function CaseGallery({ images }: { images: Img[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [now, setNow] = useState(0);
  const [main, ...rest] = images;

  if (!main) return <Photo label="시공 사진 준비 중" />;
  const many = rest.length > 0;

  const open = (i: number) => {
    dialog.current?.showModal();
    track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: "instant" });
    setNow(i);
  };
  const go = (step: number) => track.current?.scrollBy({ left: step * track.current.clientWidth, behavior: "smooth" });

  return (
    <>
      <button type="button" onClick={() => open(0)} aria-label={many ? `사진 크게 보기, 1/${images.length}` : "사진 크게 보기"} className="relative block w-full cursor-zoom-in">
        <Photo img={main} eager ratio="aspect-[4/3]" />
        {many && (
          <span className="absolute right-2 bottom-2 rounded-[2px] bg-black/70 px-2 py-1 text-[15px] font-bold text-white">
            사진 {images.length}장 · 눌러서 넘겨 보기
          </span>
        )}
      </button>
      {many && (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {rest.map((img, i) => (
            <li key={img.src}>
              <button type="button" onClick={() => open(i + 1)} aria-label={`사진 크게 보기, ${i + 2}/${images.length}`} className="block w-full cursor-zoom-in">
                <Photo img={img} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        aria-label="시공 사진 보기"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none bg-black p-0 text-white open:flex open:flex-col"
      >
        <div className="flex min-h-14 items-center justify-between px-4">
          <p aria-live="polite" className="font-bold tabular-nums">{many && `${now + 1} / ${images.length}`}</p>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-12 rounded border border-white/60 bg-white/15 px-5 text-lg font-bold">
            닫기
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          <ul
            ref={track}
            onScroll={(e) => setNow(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img) => (
              <li key={img.src} className="flex h-full w-full shrink-0 snap-center items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- 업로드 시 WebP 변환(D-08), Next 이미지 최적화 미사용 */}
                <img src={img.src} alt={img.alt} loading="lazy" className="max-h-full max-w-full object-contain" />
              </li>
            ))}
          </ul>
          {[-1, 1].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => go(step)}
              disabled={step < 0 ? now === 0 : now === images.length - 1}
              aria-label={step < 0 ? "이전 사진" : "다음 사진"}
              className={`absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-2xl font-bold disabled:hidden ${step < 0 ? "left-2" : "right-2"}`}
            >
              {step < 0 ? "‹" : "›"}
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
