"use client";

// 메인 배너 — 디자인·그림은 ChatGPT가 시안 이미지를 바탕으로 작성한 코드를 이 프로젝트에 맞게 옮긴 것.
// 그림은 구조 개념도이며 실제 제품 사진·도면이 아니다.
import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { business } from "@/content/business";
import { products } from "@/content/products";

const slides = [
  { name: "무볼트앵글", feature: "볼트 없이 결합", lines: ["전면에서 끼워 결합하는", "무볼트 방식"], href: "/products/boltless-angle", bolt: false },
  { name: "타공앵글", feature: "볼트·너트 체결", lines: ["볼트와 너트로 체결하는", "기본형 앵글"], href: "/products/perforated-angle", bolt: true },
];

// 브라우저 설정(움직임 줄이기)·탭 숨김 상태 구독 — effect 안에서 setState 하지 않도록 외부 저장소로 읽는다
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const subscribeVisibility = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

function Rack({ bolt }: { bolt: boolean }) {
  const id = useId();
  const metal = bolt ? "#64859c" : "#f0f1ef";
  const side = bolt ? "#39566d" : "#aeb6bc";
  const edge = bolt ? "#9db6c7" : "#ffffff";
  const levels = [48, 145, 242, 339];
  return (
    <svg viewBox="0 0 390 430" className="h-full w-full" role="img" aria-label={`${bolt ? "타공" : "무볼트"}앵글 전체 구조 예시`}>
      <defs>
        <marker id={id} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M7 1L1 4L7 7" fill="none" stroke="#e5ebf1" strokeWidth="1.3" />
        </marker>
      </defs>
      {[
        [110, 18],
        [340, 18],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y}h9v335h-9z`} fill={side} stroke={edge} strokeWidth=".7" />
          {Array.from({ length: 27 }, (_, i) => (
            <rect key={i} x={x + 3} y={y + 8 + i * 12} width="3" height="6" rx="1" fill="#233746" />
          ))}
        </g>
      ))}
      {levels.map((y) => (
        <g key={y}>
          <path d={`M58 ${y}L110 ${y - 30}H349L297 ${y}Z`} fill="#b8a184" stroke="#e1d2bb" strokeWidth="1" />
          <path d={`M58 ${y}H297V${y + (bolt ? 10 : 17)}H58Z`} fill={metal} stroke={edge} strokeWidth=".8" />
          <path d={`M297 ${y}L349 ${y - 30}V${y - 30 + (bolt ? 10 : 17)}L297 ${y + (bolt ? 10 : 17)}Z`} fill={side} stroke={edge} strokeWidth=".8" />
          {bolt &&
            Array.from({ length: 18 }, (_, i) => (
              <rect key={i} x={65 + i * 12.5} y={y + 3} width="8" height="3.5" rx="1.7" fill="#233746" />
            ))}
        </g>
      ))}
      {[58, 287].map((x) => (
        <g key={x}>
          <path d={`M${x} 43h10v321h-10z`} fill={metal} stroke={edge} strokeWidth="1" />
          <path d={`M${x + 10} 43l7 -4v321l-7 4z`} fill={side} stroke={edge} strokeWidth=".6" />
          {Array.from({ length: 26 }, (_, i) => (
            <g key={i}>
              <rect x={x + 3} y={49 + i * 12} width="4" height="6" rx={bolt ? 2 : 0.7} fill="#344858" />
              <path d={`M${x + 12} ${48 + i * 12}l3 -2v5l-3 2z`} fill="#344858" />
            </g>
          ))}
          {levels.map((y) =>
            bolt ? (
              <g key={y}>
                <circle cx={x + 5} cy={y + 5} r="4" fill="#c4ccd2" stroke="#425563" />
                <path d={`M${x + 3} ${y + 5}h4`} stroke="#687783" />
              </g>
            ) : (
              <g key={y}>
                <rect x={x === 58 ? x : x - 15} y={y - 1} width="25" height="18" rx="1" fill={metal} stroke={side} strokeWidth=".6" />
                <path d={`M${x === 58 ? x + 8 : x - 12} ${y + 5}h10m-10 6h10`} stroke={side} strokeWidth="1.4" />
                <rect x={x + 3} y={y + 3} width="4" height="4" fill={side} />
              </g>
            ),
          )}
          <path d={`M${x - 2} 362h16v5h-16z`} fill="#66717b" />
        </g>
      ))}
      <g fill="none" stroke="#e5ebf1" strokeWidth="1.3" markerStart={`url(#${id})`} markerEnd={`url(#${id})`}>
        <path d="M32 44V365" />
        <path d="M58 386H297" />
        <path d="M310 379L359 350" />
      </g>
      <g fill="#fff" fontSize="15" fontWeight="600" textAnchor="middle">
        <text x="18" y="200">
          높이
        </text>
        <text x="177" y="407">
          가로
        </text>
        <text x="354" y="390">
          깊이
        </text>
      </g>
    </svg>
  );
}

function Joint({ bolt }: { bolt: boolean }) {
  const metal = bolt ? "#688ba3" : "#f4f4f0";
  const side = bolt ? "#38576e" : "#b8bfc3";
  return (
    <svg viewBox="0 0 280 205" className="block h-full w-full" role="img" aria-label={bolt ? "볼트 너트 체결부 개념도" : "전면 끼움 결합부 개념도"}>
      <rect width="280" height="205" fill="#66645e" />
      <path d="M0 75L180 75L280 25H100Z" fill="#b6a18a" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${i * 24 - 80} 75l100 -50`} stroke="#9b8770" strokeWidth=".7" />
      ))}
      <path d="M180 0H211V205H180Z" fill={metal} stroke={side} />
      <path d="M211 0L235 -12V193L211 205Z" fill={side} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <rect x="189" y={5 + i * 23} width="11" height="14" rx={bolt ? 5 : 1.5} fill="#4c5358" />
          <path d={`M218 ${5 + i * 23}l8 -4v13l-8 4z`} fill="#535c62" />
        </g>
      ))}
      <path d="M211 76L280 41V91L211 126Z" fill={side} stroke="#8d989e" />
      <path d="M0 75H211V126H0Z" fill={metal} stroke={side} />
      <path d="M0 76H211" stroke="#fff" strokeWidth="2" />
      {bolt ? (
        <g>
          {[12, 53, 94, 135].map((x) => (
            <rect key={x} x={x} y="91" width="30" height="10" rx="5" fill="#344858" stroke="#9fb5c4" />
          ))}
          <circle cx="195" cy="100" r="19" fill="#aab4bd" stroke="#edf0f2" strokeWidth="2" />
          <path d="M185 84H205L215 100L205 116H185L175 100Z" fill="#d7dce0" stroke="#626e77" strokeWidth="2" />
          <circle cx="195" cy="100" r="9" fill="#9da8b0" stroke="#f1f3f4" />
        </g>
      ) : (
        <g>
          <path d="M158 75H211V126H158Z" fill="#e8eae7" stroke="#b8bfc3" />
          <path d="M120 88H180M120 108H180" stroke="#aeb6bb" strokeWidth="5" strokeLinecap="round" />
          <path d="M120 86H180M120 106H180" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <rect x="192" y="82" width="10" height="11" rx="1" fill="#8c9499" />
          <rect x="192" y="105" width="10" height="11" rx="1" fill="#8c9499" />
        </g>
      )}
    </svg>
  );
}

export function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // 서버 렌더에서는 자동 전환 없음으로 시작
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCE).matches, () => true);
  const visible = useSyncExternalStore(subscribeVisibility, () => !document.hidden, () => true);
  const carouselId = useId();
  const running = !paused && !hovered && !focused && !reduced && visible;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => window.clearTimeout(timer);
  }, [running, index]);

  const move = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length);

  return (
    <section aria-label={`${business.name} 제품 소개`} className="on-dark bg-navy-deep text-white">
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-5 px-5 py-10 lg:min-h-[500px] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:gap-4 lg:px-16 lg:py-8 xl:px-[88px]">
        <div className="relative z-10">
          <p className="mb-4 text-[14px] font-semibold text-[#d3d9df] sm:text-[16px]">― 대전 대덕구 · 철제앵글·랙 전문</p>
          <h1 className="break-keep text-[34px] leading-[1.2] font-extrabold tracking-[-0.045em] sm:text-[44px] xl:text-[52px]">
            공간에 맞춘
            <br />
            철제 앵글·랙 제작
          </h1>
          <p className="mt-5 break-keep text-[16px] leading-[1.65] text-[#e1e6eb] xl:text-[17px]">
            필요한 크기와 용도에 맞춰 제작합니다.
            <br />
            제품 및 자재 판매부터 출장 설치까지 상담해 드립니다.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link
              href="/quote"
              className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-accent px-6 font-bold hover:bg-accent-dark xl:min-h-[52px]"
            >
              견적 문의
            </Link>
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="inline-flex min-h-12 items-center justify-center rounded-[2px] border border-[#d3d9df] px-4 text-[14px] font-semibold tabular-nums hover:bg-white/10 xl:min-h-[52px] xl:text-[16px]"
              >
                전화 상담 {business.phoneDisplay}
              </a>
            )}
          </div>
        </div>
        <div
          role="region"
          aria-roledescription="캐러셀"
          aria-label="앵글 결합 방식 비교"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              move(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          className="min-w-0"
        >
          <div id={carouselId} aria-live={running ? "off" : "polite"} className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${index * 100}%)` }}
            >
              {slides.map((slide, i) => (
                <div
                  key={slide.name}
                  role="group"
                  aria-roledescription="슬라이드"
                  aria-label={`${i + 1} / ${slides.length}: ${slide.name}`}
                  aria-hidden={i !== index}
                  inert={i !== index}
                  className="relative grid w-full shrink-0 grid-cols-[55%_45%] items-center gap-0 lg:grid-cols-[56%_44%]"
                >
                  <div className="h-[215px] min-w-0 sm:h-[320px] xl:h-[400px]">
                    <Rack bolt={slide.bolt} />
                  </div>
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full lg:block"
                  >
                    <path d="M42.5 56L49 42H57" fill="none" stroke="white" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    <ellipse cx="42.5" cy="56" rx=".7" ry="1.1" fill="white" />
                  </svg>
                  <Link
                    href={slide.href}
                    className="relative z-20 ml-1 block rounded-[2px] border border-[#A9B3BE] p-2 hover:border-white sm:p-3 xl:ml-2 xl:p-4"
                  >
                    <h2 className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] leading-tight font-bold sm:text-[19px] xl:text-[22px]">
                      {slide.name}
                      <span className="text-[11px] font-medium text-[#d3d9df] sm:text-[13px] xl:text-[15px]">| {slide.feature}</span>
                    </h2>
                    <div className="aspect-[4/3] overflow-hidden rounded-[2px] border border-[#A9B3BE]">
                      <Joint bolt={slide.bolt} />
                    </div>
                    <p className="mt-2 break-keep text-[12px] leading-[1.5] font-medium sm:text-[15px] xl:text-[17px]">
                      {slide.lines[0]}
                      <br />
                      {slide.lines[1]}
                    </p>
                    <p className="mt-2 text-[10px] text-[#d3d9df] sm:text-xs">제품 예시 이미지 · 구조 개념도</p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-center gap-3" aria-label="슬라이드 조작">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="이전 제품"
              aria-controls={carouselId}
              className="grid size-11 place-items-center rounded-full border border-white/25 bg-white/5 text-xl hover:bg-white/15 lg:absolute lg:top-1/2 lg:left-3 lg:-translate-y-1/2"
            >
              ‹
            </button>
            {slides.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${s.name} 보기`}
                aria-current={index === i ? "true" : undefined}
                aria-controls={carouselId}
                className="grid size-8 place-items-center"
              >
                <span className={`size-2.5 rounded-full ${index === i ? "bg-white" : "bg-[#718296]"}`} />
              </button>
            ))}
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="다음 제품"
              aria-controls={carouselId}
              className="grid size-11 place-items-center rounded-full border border-white/25 bg-white/5 text-xl hover:bg-white/15 lg:absolute lg:top-1/2 lg:right-3 lg:-translate-y-1/2"
            >
              ›
            </button>
            <button
              type="button"
              disabled={reduced}
              onClick={() => setPaused((p) => !p)}
              aria-label={reduced ? "모션 감소 설정으로 자동 전환 꺼짐" : paused ? "자동 전환 재생" : "자동 전환 일시 정지"}
              className="grid size-9 place-items-center text-sm text-[#d3d9df] hover:text-white disabled:opacity-40"
            >
              {paused || reduced ? "▶" : "Ⅱ"}
            </button>
          </div>
        </div>
      </div>
      <nav aria-label="제품 바로가기" className="bg-navy">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-4">
          {products.map((p, i) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className={`flex min-h-12 items-center justify-center gap-3 border-white/20 text-[15px] font-semibold hover:bg-white/10 sm:min-h-16 sm:text-[18px] ${
                i % 2 === 0 ? "border-r" : ""
              } ${i < 2 ? "border-b sm:border-b-0" : ""} ${i === 1 ? "sm:border-r" : ""}`}
            >
              {p.name}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </nav>
    </section>
  );
}
