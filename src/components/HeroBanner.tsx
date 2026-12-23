"use client";

// 첫 배너: 시공사진 3장. 좁은 화면은 사진 아래가 남색으로 녹아들고 글이 살짝 겹침, 넓은 화면은 사진을 화면 가득 깔고 왼쪽에 글.
// 넓은 화면에서는 4:3 사진의 위아래가 절반쯤 잘리므로 사진마다 보일 높이(position)를 정해 둔다. PC는 글 뒤만 어둡게.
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
    <section aria-label={`${business.name} 소개`} className="on-dark relative bg-navy-deep text-white md:h-[500px] lg:h-[600px]">
      <div className="relative h-[calc(min(75vw,380px)+110px)] w-full md:h-auto md:absolute md:inset-0 md:aspect-auto md:max-h-none">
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
            style={{ objectPosition: p.position }}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,visibility] duration-700 motion-reduce:transition-none ${i === index ? "" : "invisible opacity-0"}`}
          />
        ))}
        <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-navy-deep/80 via-navy-deep/50 via-40% to-transparent to-70% md:block lg:from-navy-deep/86 lg:via-navy-deep/74 lg:via-34% lg:to-58%" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px] bg-linear-to-b from-transparent via-navy-deep/45 to-navy-deep md:hidden" />
        <div
          role="group"
          aria-label="시공사진 넘기기"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocusCapture={(e) => setHeld(e.target.matches(":focus-visible"))}
          onBlurCapture={() => setHeld(false)}
          className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 bg-linear-to-b from-black/40 to-transparent px-4 [text-shadow:0_1px_4px_rgb(0_0_0/0.8)] pt-1 pb-6 md:top-auto md:bottom-0 md:left-auto md:rounded-tl-lg md:bg-none md:bg-black/50 md:pt-1 md:pb-1"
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

      <div className="relative -mt-[246px] px-4 pb-7 sm:px-6 md:pointer-events-none md:mx-auto md:mt-0 md:flex md:h-full md:max-w-[1200px] md:items-center md:px-6 md:py-7">
        <div className="md:pointer-events-auto md:max-w-[540px] md:[text-shadow:0_1px_6px_rgb(0_0_0/0.6)]">
          <p className="text-[15px] font-bold max-md:[text-shadow:0_1px_3px_rgb(0_0_0/0.9),0_0_10px_rgb(0_0_0/0.6)] lg:text-[16px]">대전 대덕구 · 1995년부터</p>
          <h1 className="mt-3.5 max-md:[text-shadow:0_1px_6px_rgb(0_0_0/0.7)] break-keep text-[36px] leading-[1.15] font-extrabold tracking-[-0.03em] md:text-[48px] lg:text-[60px]">
            공간에 딱 맞는
            <br />
            철제 앵글·랙
          </h1>
          <p className="mt-5 break-keep text-[18px] leading-[1.6] font-medium text-[#f3f5f7] lg:text-[22px]">
            가정·매장·창고, 원하는 크기로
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
          <Link href="/design" className="mt-7 inline-flex min-h-11 items-center text-[17px] font-bold underline underline-offset-4 hover:text-white/80 md:mt-5 lg:mt-2 lg:text-[18px]">
            치수 넣고 3D로 미리 보기 →
          </Link>
          <p className="mt-3.5 break-keep text-base text-[#f3f5f7]"><span className="max-lg:block">치수를 몰라도 괜찮습니다.</span> <span className="max-lg:block">치수 상담도 해 드립니다.</span></p>
        </div>
      </div>
    </section>
  );
}
