"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

// 주력 제품 2종(볼트 체결 타공앵글 / 무볼트앵글)을 메인 배너에서 번갈아 보여 준다.
// 그림은 구조 설명용 개념도이며 실제 제품 도면·사진이 아니다.
const tabs = [
  {
    id: "bolt",
    name: "타공앵글",
    sub: "볼트·너트 체결",
    body: "구멍이 뚫린 앵글을 볼트·너트로 체결합니다. 원하는 길이로 절단해 맞춤 제작합니다.",
    detailTitle: "볼트 결합 구조",
    detailCaption: "앵글 구멍에 볼트·너트로 고정",
    href: "/products/perforated-angle",
  },
  {
    id: "boltless",
    name: "무볼트앵글",
    sub: "끼움 조립",
    body: "볼트 없이 기둥에 부품을 끼워 조립합니다. 선반 높이를 단별로 조절할 수 있습니다.",
    detailTitle: "무볼트 결합 구조",
    detailCaption: "기둥 구멍에 끼워 결합",
    href: "/products/boltless-angle",
  },
] as const;

type TabId = (typeof tabs)[number]["id"];
const ROTATE_MS = 6000;

export function HeroProductTabs() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hold, setHold] = useState(false); // 마우스·포커스가 안에 있으면 잠시 멈춤
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    // 움직임 줄이기 설정이면 자동 넘김을 하지 않는다 (진행 막대도 CSS에서 멈춤)
    if (!auto || hold || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActive((i) => (i + 1) % tabs.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [auto, hold]);

  const select = (i: number, focus = false) => {
    setActive(i);
    setAuto(false); // 직접 고르면 자동 넘김 중지
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      select((active + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length, true);
    }
  };

  const tab = tabs[active];

  return (
    <div
      className="flex h-full flex-col"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div className="flex items-stretch border-b border-white/15">
        <div role="tablist" aria-label="주력 제품" className="grid flex-1 grid-cols-2" onKeyDown={onKey}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`hero-tab-${t.id}`}
              aria-selected={i === active}
              aria-controls="hero-tabpanel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => select(i)}
              className="relative min-h-14 px-4 py-3 text-left text-steel-300 hover:text-white aria-selected:text-white"
            >
              <span className="block text-[17px] font-bold">{t.name}</span>
              <span className="block text-[13px]">{t.sub}</span>
              {/* 선택 표시 + 자동 넘김 진행 막대 */}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] h-[3px] bg-white/10">
                {i === active && (
                  <span
                    key={`${active}-${auto && !hold}`}
                    className={`block h-full bg-white ${auto && !hold ? "hero-progress" : "w-full"}`}
                    style={{ animationDuration: `${ROTATE_MS}ms` }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAuto((v) => !v)}
          aria-label={auto ? "자동 넘김 멈춤" : "자동 넘김 시작"}
          className="flex w-12 items-center justify-center text-steel-300 hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
            {auto ? (
              <path d="M3 2h3v10H3zM8 2h3v10H8z" />
            ) : (
              <path d="M3 1.5v11l9-5.5z" />
            )}
          </svg>
        </button>
      </div>

      <div
        id="hero-tabpanel"
        role="tabpanel"
        aria-labelledby={`hero-tab-${tab.id}`}
        className="grid flex-1 grid-cols-[minmax(0,1fr)_8.5rem] items-end gap-4 pt-6 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-6"
      >
        <div className="self-center">
          <ShelfFigure kind={tab.id} />
        </div>
        <div className="border border-white/20 bg-white/[0.04] p-3">
          <p className="text-[13px] font-bold text-white">{tab.detailTitle}</p>
          <JointFigure kind={tab.id} />
          <p className="mt-1 text-[12px] leading-snug text-steel-300">{tab.detailCaption}</p>
        </div>
        <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-white/10 pt-4">
          <p className="text-[15px] text-steel-300">{tab.body}</p>
          <Link href={tab.href} className="inline-flex min-h-11 items-center gap-2 font-bold text-white hover:underline">
            {tab.name} 보기 <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className="col-span-2 -mt-2 text-[12px] text-steel-300/80">설명용 그림 · 실제 제품 도면이 아닙니다</p>
      </div>
    </div>
  );
}

/** 선반 전체 개념도 (정면 + 깊이). bolt: 앵글 구멍과 볼트 / boltless: 기둥 끼움 구멍과 빔 */
function ShelfFigure({ kind }: { kind: TabId }) {
  const shelves = [60, 145, 230, 315];
  const posts = [70, 230];
  const holes = Array.from({ length: 22 }, (_, i) => 52 + i * 13);
  return (
    <svg viewBox="0 0 330 380" className="mx-auto w-full max-w-[300px] text-steel-300" fill="none" stroke="currentColor" aria-hidden="true">
      {/* 뒤쪽 (깊이) */}
      <g strokeOpacity="0.3" strokeWidth="1.5">
        <line x1="120" y1="25" x2="120" y2="315" />
        <line x1="280" y1="25" x2="280" y2="315" />
        {shelves.map((y) => (
          <line key={y} x1="120" y1={y - 35} x2="280" y2={y - 35} />
        ))}
        {shelves.map((y) => (
          <g key={`d${y}`}>
            <line x1="70" y1={y} x2="120" y2={y - 35} />
            <line x1="230" y1={y} x2="280" y2={y - 35} />
          </g>
        ))}
      </g>
      {/* 선반 판 */}
      <g fill="#fff" fillOpacity="0.06" stroke="none">
        {shelves.map((y) => (
          <polygon key={`p${y}`} points={`70,${y} 230,${y} 280,${y - 35} 120,${y - 35}`} />
        ))}
      </g>
      {/* 앞 기둥 */}
      <g stroke="#fff" strokeWidth={kind === "bolt" ? 6 : 7}>
        {posts.map((x) => (
          <line key={x} x1={x} y1="45" x2={x} y2="345" />
        ))}
      </g>
      {/* 기둥 구멍: 타공=둥근 구멍 / 무볼트=세로로 긴 끼움 구멍 */}
      <g fill="var(--color-navy-deep)" stroke="none">
        {posts.map((x) =>
          holes.map((y) =>
            kind === "bolt" ? (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
            ) : (
              <rect key={`${x}-${y}`} x={x - 1.3} y={y - 3} width="2.6" height="6" rx="1.3" />
            ),
          ),
        )}
      </g>
      {/* 앞 선반 가로대 */}
      <g stroke="#fff" strokeWidth={kind === "bolt" ? 3 : 5}>
        {shelves.map((y) => (
          <line key={`f${y}`} x1="70" y1={y} x2="230" y2={y} />
        ))}
      </g>
      {/* 결합부 표시: 볼트 머리 / 끼움 브래킷 */}
      <g>
        {posts.map((x) =>
          shelves.map((y) =>
            kind === "bolt" ? (
              <circle key={`b${x}-${y}`} cx={x} cy={y} r="4.5" fill="var(--color-navy-deep)" stroke="#fff" strokeWidth="2" />
            ) : (
              <rect
                key={`c${x}-${y}`}
                x={x === 70 ? x + 3 : x - 11}
                y={y - 6}
                width="8"
                height="12"
                fill="var(--color-navy-deep)"
                stroke="#fff"
                strokeWidth="1.5"
              />
            ),
          ),
        )}
      </g>
      {/* 치수선 */}
      <g strokeWidth="1">
        <line x1="70" y1="365" x2="230" y2="365" />
        <line x1="70" y1="358" x2="70" y2="372" />
        <line x1="230" y1="358" x2="230" y2="372" />
        <line x1="35" y1="45" x2="35" y2="345" />
        <line x1="28" y1="45" x2="42" y2="45" />
        <line x1="28" y1="345" x2="42" y2="345" />
      </g>
      <g fill="currentColor" stroke="none" fontSize="13" fontWeight="700">
        <text x="150" y="358" textAnchor="middle">
          가로
        </text>
        <text x="28" y="200" textAnchor="end">
          높이
        </text>
        <text x="262" y="345">
          깊이
        </text>
      </g>
    </svg>
  );
}

/** 결합부 확대 개념도 */
function JointFigure({ kind }: { kind: TabId }) {
  if (kind === "bolt")
    return (
      <svg viewBox="0 0 160 150" className="mt-2 w-full text-steel-300" aria-hidden="true">
        {/* 세로 앵글 (ㄱ자 두 면) */}
        <rect x="62" y="0" width="26" height="150" fill="#fff" fillOpacity="0.85" />
        <rect x="88" y="0" width="14" height="150" fill="#fff" fillOpacity="0.45" />
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx="75" cy={10 + i * 21} rx="4" ry="5.5" fill="var(--color-navy-deep)" />
        ))}
        {/* 가로 앵글 */}
        <rect x="0" y="62" width="160" height="22" fill="#fff" fillOpacity="0.7" />
        <rect x="0" y="84" width="160" height="10" fill="#fff" fillOpacity="0.35" />
        {[16, 40, 120, 144].map((x) => (
          <ellipse key={x} cx={x} cy="73" rx="5.5" ry="4" fill="var(--color-navy-deep)" />
        ))}
        {/* 볼트 머리 */}
        <circle cx="75" cy="73" r="9" fill="var(--color-navy-deep)" stroke="#fff" strokeWidth="2" />
        <polygon points="75,67 80.2,70 80.2,76 75,79 69.8,76 69.8,70" fill="none" stroke="#fff" strokeWidth="1.5" />
      </svg>
    );
  return (
    <svg viewBox="0 0 160 150" className="mt-2 w-full text-steel-300" aria-hidden="true">
      {/* 기둥 + 끼움 구멍 */}
      <rect x="82" y="0" width="30" height="150" fill="#fff" fillOpacity="0.85" />
      <rect x="112" y="0" width="12" height="150" fill="#fff" fillOpacity="0.45" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M93 ${6 + i * 21} h8 v6 l-2.5 4 h-3 l-2.5 -4 z`} fill="var(--color-navy-deep)" />
      ))}
      {/* 가로 빔 + 끝단 고정쇠가 구멍에 걸림 */}
      <rect x="0" y="66" width="80" height="20" fill="#fff" fillOpacity="0.7" />
      <rect x="74" y="56" width="10" height="40" fill="#fff" fillOpacity="0.95" />
      <rect x="84" y="61" width="10" height="5" fill="#fff" />
      <rect x="84" y="82" width="10" height="5" fill="#fff" />
      {/* 끼우는 방향 */}
      <path d="M40 40 v14 m-5 -5 l5 5 l5 -5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
