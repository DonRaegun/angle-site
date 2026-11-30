"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// 메인 배너 오른쪽: 주력 제품 2종(무볼트앵글 / 타공앵글)을 슬라이드로 번갈아 보여 준다.
// 그림은 구조 설명용 개념도이며 실제 제품 사진·도면이 아니다 (색도 예시).
const slides = [
  {
    id: "boltless",
    name: "무볼트앵글",
    tag: "볼트 없이 결합",
    caption: "기둥에 끼워 결합하는\n무볼트 방식",
    href: "/products/boltless-angle",
    frame: "#eef1f4",
    frameEdge: "#c9d0d8",
  },
  {
    id: "bolt",
    name: "타공앵글(볼트형)",
    tag: "볼트·너트 체결",
    caption: "볼트와 너트로 체결하는\n기본형 앵글",
    href: "/products/perforated-angle",
    frame: "#5f8fc0",
    frameEdge: "#3f6d9c",
  },
] as const;

type Slide = (typeof slides)[number];
const ROTATE_MS = 6000;
const BOARD = "#d8b98f";
const BOARD_EDGE = "#b8956a";

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // 사용자가 멈춤
  const [hold, setHold] = useState(false); // 마우스·포커스가 안에 있음

  useEffect(() => {
    // 움직임 줄이기 설정이면 자동 넘김을 하지 않는다
    if (paused || hold || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActive((i) => (i + 1) % slides.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [paused, hold, active]);

  const go = (i: number) => setActive((i + slides.length) % slides.length);
  const s = slides[active];

  const arrow =
    "flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="주력 제품"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      {/* 좌우 화살표: 넓은 화면은 배너 양 끝, 좁은 화면은 점 옆 */}
      <button type="button" aria-label="이전 제품" onClick={() => go(active - 1)} className={`${arrow} absolute top-1/2 left-4 hidden -translate-y-1/2 xl:flex`}>
        <Chevron dir="left" />
      </button>
      <button type="button" aria-label="다음 제품" onClick={() => go(active + 1)} className={`${arrow} absolute top-1/2 right-4 hidden -translate-y-1/2 xl:flex`}>
        <Chevron dir="right" />
      </button>

      <div
        aria-roledescription="slide"
        aria-label={`${active + 1} / ${slides.length}: ${s.name}`}
        aria-live={paused ? "polite" : "off"}
        className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)] items-center"
      >
        <ShelfFigure s={s} />
        <Link
          href={s.href}
          className="group block border border-white/50 p-3 hover:border-white sm:p-4"
        >
          <span className="flex flex-wrap items-baseline gap-x-2 border-b border-white/20 pb-2">
            <span className="text-[15px] font-extrabold text-white sm:text-lg">{s.name}</span>
            <span aria-hidden="true" className="hidden text-steel-300 sm:inline">
              |
            </span>
            <span className="text-[13px] text-steel-300 sm:text-[15px]">{s.tag}</span>
          </span>
          <JointFigure s={s} />
          <span className="mt-2 block whitespace-pre-line text-[13px] leading-snug text-white sm:text-[15px]">{s.caption}</span>
          <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-steel-300 group-hover:text-white">
            제품 보기 <span aria-hidden="true">→</span>
          </span>
        </Link>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        <button type="button" aria-label="이전 제품" onClick={() => go(active - 1)} className="flex h-11 w-11 items-center justify-center text-steel-300 hover:text-white xl:hidden">
          <Chevron dir="left" />
        </button>
        {slides.map((sl, i) => (
          <button
            key={sl.id}
            type="button"
            aria-label={`${sl.name} 보기`}
            aria-current={i === active}
            onClick={() => go(i)}
            className="flex h-11 w-7 items-center justify-center"
          >
            <span className={`block h-2.5 w-2.5 rounded-full ${i === active ? "bg-white" : "bg-white/35"}`} />
          </button>
        ))}
        <button type="button" aria-label="다음 제품" onClick={() => go(active + 1)} className="flex h-11 w-11 items-center justify-center text-steel-300 hover:text-white xl:hidden">
          <Chevron dir="right" />
        </button>
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? "자동 넘김 시작" : "자동 넘김 멈춤"}
          className="flex h-11 w-9 items-center justify-center text-steel-300 hover:text-white"
        >
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
            {paused ? <path d="M3 1.5v11l9-5.5z" /> : <path d="M3 2h3v10H3zM8 2h3v10H8z" />}
          </svg>
        </button>
      </div>
      <p className="text-center text-[12px] text-steel-300/80">설명용 그림 · 실제 제품 사진이 아닙니다</p>
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

/** 선반 전체 개념도: 정면 + 깊이, 나무 선반판, 치수 화살표, 결합부에서 확대 카드로 이어지는 지시선 */
function ShelfFigure({ s }: { s: Slide }) {
  const front = [70, 250]; // 앞 기둥 x
  const dx = 46; // 깊이 방향 이동
  const dy = -28;
  const top = 46;
  const bottom = 318;
  const levels = [60, 140, 220, 300];
  const holes = Array.from({ length: 20 }, (_, i) => top + 14 + i * 13);
  const bolt = s.id === "bolt";

  const post = (x: number, back = false) => (
    <g key={`${x}-${back}`} opacity={back ? 0.55 : 1}>
      <rect x={x - 6} y={back ? top + dy : top} width="12" height={bottom - top} fill={s.frame} stroke={s.frameEdge} strokeWidth="1" />
      {holes.map((y) =>
        bolt ? (
          <ellipse key={y} cx={x} cy={(back ? dy : 0) + y} rx="1.8" ry="3.2" fill={s.frameEdge} />
        ) : (
          <rect key={y} x={x - 1.6} y={(back ? dy : 0) + y - 3.5} width="3.2" height="7" rx="1" fill={s.frameEdge} />
        ),
      )}
    </g>
  );

  return (
    <svg viewBox="0 0 400 380" className="w-full" aria-hidden="true">
      {/* 뒤 기둥 */}
      {front.map((x) => post(x + dx, true))}
      {/* 선반: 나무판 윗면 + 앞 가로대 */}
      {levels.map((y) => (
        <g key={y}>
          <polygon points={`${front[0]},${y} ${front[1]},${y} ${front[1] + dx},${y + dy} ${front[0] + dx},${y + dy}`} fill={BOARD} stroke={BOARD_EDGE} strokeWidth="1" />
          <rect x={front[0]} y={y} width={front[1] - front[0]} height={bolt ? 7 : 9} fill={s.frame} stroke={s.frameEdge} strokeWidth="1" />
          {/* 옆 가로대 */}
          <polygon points={`${front[1]},${y} ${front[1] + dx},${y + dy} ${front[1] + dx},${y + dy + 6} ${front[1]},${y + 6}`} fill={s.frame} stroke={s.frameEdge} strokeWidth="1" />
          {bolt &&
            Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx={front[0] + 16 + i * 19} cy={y + 3.5} rx="3.5" ry="1.4" fill={s.frameEdge} />
            ))}
        </g>
      ))}
      {/* 앞 기둥 */}
      {front.map((x) => post(x))}
      {/* 결합부 표시 */}
      {bolt &&
        front.flatMap((x) =>
          levels.map((y) => <circle key={`${x}-${y}`} cx={x} cy={y + 3.5} r="3.2" fill="#d6dde5" stroke="#2c3e55" strokeWidth="1" />),
        )}

      {/* 치수 화살표 */}
      <g stroke="#fff" strokeWidth="1.5" fill="none">
        <line x1="34" y1={top} x2="34" y2={bottom} />
        <path d={`M28 ${top + 8} L34 ${top} L40 ${top + 8} M28 ${bottom - 8} L34 ${bottom} L40 ${bottom - 8}`} />
        <line x1={front[0]} y1="348" x2={front[1]} y2="348" />
        <path d={`M${front[0] + 8} 342 L${front[0]} 348 L${front[0] + 8} 354 M${front[1] - 8} 342 L${front[1]} 348 L${front[1] - 8} 354`} />
        <line x1="270" y1="352" x2="308" y2="330" />
        <path d="M278 353 L270 352 L274 345 M300 329 L308 330 L304 337" />
      </g>
      <g fill="#fff" fontSize="13" fontWeight="700" textAnchor="middle">
        <text x="16" y="178">높이</text>
        <text x="16" y="194">(H)</text>
        <text x={(front[0] + front[1]) / 2} y="372">가로 (W)</text>
        <text x="330" y="346">깊이</text>
        <text x="330" y="362">(D)</text>
      </g>

      {/* 지시선: 결합부 → 오른쪽 확대 카드 */}
      <g className="hidden sm:inline">
        <polyline points={`${front[1] + 6},${levels[2]} 340,190 400,190`} fill="none" stroke="#fff" strokeWidth="1.5" />
        <circle cx={front[1] + 6} cy={levels[2]} r="5" fill="#fff" />
      </g>
    </svg>
  );
}

/** 결합부 확대 개념도 */
function JointFigure({ s }: { s: Slide }) {
  if (s.id === "bolt")
    return (
      <svg viewBox="0 0 240 150" className="mt-3 w-full" aria-hidden="true">
        <rect width="240" height="150" fill="#e3e7ec" />
        {/* 비스듬한 타공 앵글 (두 면) */}
        <g transform="rotate(-24 120 80)">
          <rect x="-20" y="52" width="290" height="46" fill={s.frame} stroke={s.frameEdge} />
          <rect x="-20" y="98" width="290" height="18" fill={s.frameEdge} />
          {[10, 58, 154, 202, 250].map((x) => (
            <rect key={x} x={x} y="68" width="34" height="13" rx="6.5" fill="#e3e7ec" />
          ))}
          {/* 볼트·와셔·너트 */}
          <circle cx="122" cy="74" r="17" fill="#cfd6de" stroke="#8a96a3" strokeWidth="1.5" />
          <polygon points="122,62 132.4,68 132.4,80 122,86 111.6,80 111.6,68" fill="#e9edf1" stroke="#6b7785" strokeWidth="1.5" />
          <circle cx="122" cy="74" r="5" fill="#b7c0ca" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 240 150" className="mt-3 w-full" aria-hidden="true">
      <rect width="240" height="150" fill="#5a4636" />
      {/* 나무 선반판 */}
      <rect x="0" y="40" width="168" height="10" fill={BOARD} />
      {/* 가로대 */}
      <rect x="0" y="50" width="160" height="34" fill={s.frame} stroke={s.frameEdge} />
      {[20, 70, 120].map((x) => (
        <rect key={x} x={x} y="62" width="34" height="8" rx="4" fill={s.frameEdge} />
      ))}
      {/* 기둥 + 끼움 구멍 */}
      <rect x="168" y="0" width="34" height="150" fill={s.frame} stroke={s.frameEdge} />
      <rect x="202" y="0" width="14" height="150" fill="#d7dde3" />
      {[10, 40, 100, 130].map((y) => (
        <path key={y} d={`M180 ${y} h10 v8 l-3 5 h-4 l-3 -5 z`} fill="#5a4636" />
      ))}
      {/* 가로대 끝 고정쇠가 기둥에 걸림 */}
      <rect x="156" y="44" width="16" height="46" fill="#f7f8fa" stroke={s.frameEdge} />
      <rect x="179" y="56" width="12" height="7" fill="#f7f8fa" stroke={s.frameEdge} />
      <rect x="179" y="74" width="12" height="7" fill="#f7f8fa" stroke={s.frameEdge} />
    </svg>
  );
}
