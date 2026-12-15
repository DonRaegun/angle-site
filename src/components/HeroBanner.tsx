"use client";

// 첫 배너: 시공사진 3장. 좁은 화면은 사진 아래가 남색으로 녹아들고 글이 살짝 겹침, 넓은 화면은 사진을 화면 가득 깔고 왼쪽에 글.
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { business } from "@/content/business";

const photos = [
  { src: "/cases/cold-storage-pallet-rack.webp", caption: "파레트랙 · 저온창고 시공", alt: "저온창고에 설치한 파레트랙" },
  { src: "/cases/office-assembly-angle-620.webp", caption: "조립식앵글 · 사무실 시공", alt: "사무실에 설치한 조립식앵글 선반" },
  { src: "/cases/light-rack-office.webp", caption: "경량랙 · 사무실 시공", alt: "사무실에 설치한 경량랙" },
];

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
        <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-navy-deep/90 via-navy-deep/70 via-40% to-navy-deep/10 lg:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] bg-linear-to-b from-transparent via-navy-deep/60 to-navy-deep lg:hidden" />
        <div
          role="group"
          aria-label="시공사진 넘기기"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocusCapture={(e) => setHeld(e.target.matches(":focus-visible"))}
          onBlurCapture={() => setHeld(false)}
          className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 bg-linear-to-b from-black/70 to-transparent px-4 pt-1 pb-6 lg:top-auto lg:bottom-0 lg:left-auto lg:rounded-tl-lg lg:bg-none lg:bg-black/50 lg:pt-1 lg:pb-1"
        >
          <p className="text-[14px] font-bold">{photos[index].caption}</p>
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
              className="grid size-11 place-items-center text-sm disabled:opacity-40"
            >
              {paused || reduced ? "▶" : "Ⅱ"}
            </button>
          </div>
        </div>
      </div>

      <div className="relative -mt-10 px-5 pb-7 lg:pointer-events-none lg:mt-0 lg:py-7 lg:flex lg:h-full lg:items-center lg:px-10 xl:px-20">
        <div className="lg:pointer-events-auto lg:max-w-[540px]">
          <p className="text-[14px] font-semibold lg:text-[16px]">대전 대덕구 · 1995년부터</p>
          <h1 className="mt-3.5 break-keep text-[36px] leading-[1.15] font-extrabold tracking-[-0.03em] lg:text-[60px]">
            공간에 딱 맞는
            <br />
            철제 앵글·랙
          </h1>
          <p className="mt-5 break-keep text-[16px] leading-[1.6] font-medium text-[#f3f5f7] lg:text-[19px]">
            가정·매장·창고
            <br />
            맞춤 제작과 출장 설치
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5 lg:max-w-[370px]">
            <Link href="/quote" className={`${button} bg-accent hover:bg-accent-dark`}>
              견적 문의하기
            </Link>
            {business.phone && (
              <a href={`tel:${business.phone}`} className={`${button} border-[1.5px] border-white hover:bg-white/10`}>
                전화 상담
              </a>
            )}
            <Link href="/design" className="inline-flex min-h-[52px] items-center justify-center rounded-lg border-[1.5px] border-white/60 px-5 font-bold hover:bg-white/10 max-lg:w-full max-lg:bg-navy lg:w-full">
              치수 넣고 3D로 미리 보기 →
            </Link>
          </div>
          <p className="mt-3.5 break-keep text-[15px] text-[#f3f5f7] max-lg:text-center"><span className="max-lg:block">치수를 몰라도 괜찮습니다.</span> <span className="max-lg:block">치수 상담도 해 드립니다.</span></p>
        </div>
      </div>
    </section>
  );
}
