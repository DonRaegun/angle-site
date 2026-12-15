"use client";

// 첫 배너: 시공사진 3장. 좁은 화면은 사진 아래가 남색으로 녹아들고 글이 살짝 겹침, 넓은 화면은 사진을 화면 가득 깔고 왼쪽에 글.
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { business } from "@/content/business";
import { heroPhotos as photos } from "@/content/hero";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const button = "inline-flex min-h-[58px] w-[180px] items-center justify-center rounded-lg text-[18px] font-bold max-lg:hidden";

export function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // 마우스를 올렸거나 키보드로 조작 중
  // 서버 렌더에서는 자동 전환 없음으로 시작
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCE).matches, () => true);

  useEffect(() => {
    if (paused || held || reduced) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % photos.length), 6000);
    return () => window.clearTimeout(timer);
  }, [index, paused, held, reduced]);

  return (
    <section aria-label={`${business.name} 소개`} className="on-dark relative bg-navy-deep text-white lg:h-[600px]">
      <div className="relative aspect-[4/3] max-h-[460px] w-full lg:absolute lg:inset-0 lg:aspect-auto lg:max-h-none">
        {photos.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- 정적 webp, Next 이미지 최적화 미사용(D-08)
          <img
            key={p.src}
            src={p.src}
            alt={p.alt}
            width={1200}
            height={900}
            loading={i === 0 ? "eager" : "lazy"}
            aria-hidden={i !== index}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,visibility] duration-700 motion-reduce:transition-none ${i === index ? "" : "invisible opacity-0"}`}
          />
        ))}
        <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-navy-deep/80 via-navy-deep/50 via-40% to-transparent to-70% lg:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60px] bg-linear-to-b from-transparent to-navy-deep lg:hidden" />
        <div
          role="group"
          aria-label="시공사진 넘기기"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocusCapture={(e) => setHeld(e.target.matches(":focus-visible"))}
          onBlurCapture={() => setHeld(false)}
          className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 bg-linear-to-b from-black/40 to-transparent px-4 [text-shadow:0_1px_4px_rgb(0_0_0/0.8)] pt-1 pb-6 lg:top-auto lg:bottom-0 lg:left-auto lg:rounded-tl-lg lg:bg-none lg:bg-black/50 lg:pt-1 lg:pb-1"
        >
          <p className="text-[15px] font-bold">{photos[index].caption}</p>
          <div className="flex">
            {photos.map((p, i) => (
              <button
                key={p.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${i + 1}번 사진 보기`}
                aria-current={i === index ? "true" : undefined}
                className="grid h-11 w-8 place-items-center"
              >
                <span className={`size-2.5 rounded-full ${i === index ? "bg-white" : "bg-white/45"}`} />
              </button>
            ))}
            <button
              type="button"
              disabled={reduced}
              onClick={() => setPaused((p) => !p)}
              aria-label={reduced ? "모션 감소 설정으로 자동 전환 꺼짐" : paused ? "사진 자동 전환 재생" : "사진 자동 전환 일시 정지"}
              className="grid size-11 place-items-center text-[15px] disabled:opacity-40"
            >
              {paused || reduced ? "▶" : "Ⅱ"}
            </button>
          </div>
        </div>
      </div>

      <div className="relative -mt-2.5 px-4 pb-7 sm:px-6 lg:pointer-events-none lg:mx-auto lg:mt-0 lg:flex lg:h-full lg:max-w-[1200px] lg:items-center lg:px-6 lg:py-7">
        <div className="lg:pointer-events-auto lg:max-w-[540px] lg:[text-shadow:0_1px_6px_rgb(0_0_0/0.6)]">
          <p className="text-[15px] font-semibold lg:text-[16px]">대전 대덕구 · 1995년부터</p>
          <h1 className="mt-3.5 break-keep text-[36px] leading-[1.15] font-extrabold tracking-[-0.03em] lg:text-[60px]">
            공간에 딱 맞는
            <br />
            철제 앵글·랙
          </h1>
          <p className="mt-5 break-keep text-[18px] leading-[1.6] font-medium text-[#f3f5f7] lg:text-[22px]">
            가정·매장·창고
            <br />
            <b className="font-extrabold">맞춤 제작과 출장 설치</b>
          </p>
          {/* 휴대폰은 하단 고정 바에 전화·견적이 있어 여기서는 숨김 */}
          <div className="mt-7 flex flex-wrap gap-2.5 max-lg:hidden lg:max-w-[370px]">
            <Link href="/quote" className={`${button} bg-accent hover:bg-accent-dark`}>
              견적 문의하기
            </Link>
            {business.phone && (
              <a href={`tel:${business.phone}`} className={`${button} border-[1.5px] border-white hover:bg-white/10`}>
                전화 상담
              </a>
            )}
          </div>
          {/* 3D는 선택 경로라 버튼이 아니라 글자 링크 (견적은 치수 없이도 접수됨) */}
          <Link href="/design" className="mt-7 inline-flex min-h-11 items-center text-[17px] font-bold underline underline-offset-4 hover:text-white/80 max-lg:w-full max-lg:justify-center lg:mt-2 lg:text-[18px]">
            치수 넣고 3D로 미리 보기 →
          </Link>
          <p className="mt-3.5 break-keep text-base text-[#f3f5f7] max-lg:text-center"><span className="max-lg:block">치수를 몰라도 괜찮습니다.</span> <span className="max-lg:block">치수 상담도 해 드립니다.</span></p>
        </div>
      </div>
    </section>
  );
}
