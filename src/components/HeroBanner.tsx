"use client";

// 메인 배너 — 디자인·그림은 ChatGPT가 시안 이미지를 바탕으로 작성한 코드를 이 프로젝트에 맞게 옮긴 것.
// 결합부 확대는 실제 사진, 선반은 예시 이미지(조립식은 코드로 그림, 무볼트는 AI 생성). 도면이 아니다.
import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { business } from "@/content/business";

const slides = [
  {
    name: "무볼트앵글",
    feature: "전면 끼움 방식",
    desc: "볼트 없이 전면에서 끼워 결합하는 조립 구조",
    href: "/products/boltless-angle",
    bolt: false,
  },
  {
    name: "조립식앵글",
    feature: "볼트·너트 체결",
    desc: "타공된 철제 앵글을 볼트와 너트로 연결하는 구조",
    href: "/products/assembly-angle",
    bolt: true,
  },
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

// 선반·결합부 이미지(투명 배경 선반 800×1200, 결합부 4:3). 실제 사진이 생기면 같은 경로의 파일만 교체한다.
const img = {
  rack: { true: "/hero/bolted-rack.webp", false: "/hero/boltless-rack.webp" },
  joint: {
    true: "/hero/bolted-joint.webp",
    false: "/hero/boltless-joint.webp",
  },
} as const;

// 이미지에서 잰 기둥 위치(viewBox 100×150 = 이미지 800×1200 픽셀 ÷ 8)
// L: 왼쪽(먼 쪽) 기둥, FR: 앞 오른쪽(가까운) 기둥, BR: 뒤 오른쪽 기둥, joint: 확대 카드가 보여 주는 결합 위치
const rackGeo = {
  true: {
    L: { x: 8.6, top: 5.9, bottom: 134.1 },
    FR: { x: 70.4, bottom: 146.1 },
    BR: { x: 91.7, bottom: 132.5 },
    joint: [70.4, 8.5], // 맨 위 앞 모서리(삼각 보강판·볼트)
  },
  false: {
    L: { x: 3.9, top: 28.3, bottom: 138.5 },
    FR: { x: 84.1, bottom: 145.8 },
    BR: { x: 95.8, bottom: 130.9 },
    joint: [80.9, 63.8], // 두 번째 단 가로대와 앞 기둥
  },
} as const;

const LINE = "#a9b3be";

/** 치수선 한 줄: 양 끝 짧은 수직 눈금 + 라벨 */
function Dim({
  x1,
  y1,
  x2,
  y2,
  label,
  lx,
  ly,
  anchor = "middle",
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  lx: number;
  ly: number;
  anchor?: "start" | "middle" | "end";
}) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / len) * 1.6;
  const ny = ((x2 - x1) / len) * 1.6;
  return (
    <g>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={LINE} strokeWidth=".45" />
      <path
        d={`M${x1 - nx} ${y1 - ny}L${x1 + nx} ${y1 + ny}M${x2 - nx} ${y2 - ny}L${x2 + nx} ${y2 + ny}`}
        stroke={LINE}
        strokeWidth=".45"
      />
      <text
        x={lx}
        y={ly}
        textAnchor={anchor}
        fill="#e1e6eb"
        fontSize="4.2"
        className="text-[7.5px] lg:text-[4.2px]" // 휴대폰에서는 그림이 작아 글자를 키움
        fontWeight="600"
      >
        {label}
      </text>
    </g>
  );
}

/** 선반 이미지 + 외곽에 맞춘 높이·가로·깊이 치수선 + (넓은 화면) 결합부 점과 카드까지 지시선 */
function Rack({ bolt, eager }: { bolt: boolean; eager: boolean }) {
  const { L, FR, BR, joint } = rackGeo[`${bolt}`];
  const [jx, jy] = joint;
  const hx = L.x - 5; // 높이선
  const off = 6; // 가로선을 바닥에서 띄우는 거리
  return (
    // 왼쪽·아래 여백은 치수 라벨 자리. 넓은 화면에서는 오른쪽에 붙여 지시선이 옆 카드에 닿게 한다.
    <div className="flex h-full justify-center pb-8 pl-9 lg:justify-end">
      <div className="relative aspect-[2/3] h-full">
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 webp, Next 이미지 최적화 미사용(D-08) */}
        <img
          src={img.rack[`${bolt}`]}
          alt={`${bolt ? "조립식앵글" : "무볼트앵글"} 선반 예시 이미지`}
          width={800}
          height={1200}
          loading={eager ? "eager" : "lazy"}
          className="h-full w-full object-contain"
        />
        <svg
          viewBox="0 0 100 150"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <g stroke={LINE} strokeWidth=".3" strokeDasharray="1 1" opacity=".7">
            <path d={`M${hx - 1.5} ${L.top}H${L.x - 1}`} />
            <path d={`M${hx - 1.5} ${L.bottom}H${L.x - 1}`} />
            <path d={`M${L.x} ${L.bottom + 1}V${L.bottom + off + 1.5}`} />
            <path d={`M${FR.x} ${FR.bottom + 1}V${FR.bottom + off + 1.5}`} />
            <path
              d={`M${BR.x + 0.5} ${BR.bottom + 1}L${BR.x + 3} ${BR.bottom + 5.5}`}
            />
          </g>
          <Dim
            x1={hx}
            y1={L.top}
            x2={hx}
            y2={L.bottom}
            label="높이"
            lx={hx - 2.5}
            ly={(L.top + L.bottom) / 2 + 1.5}
            anchor="end"
          />
          <Dim
            x1={L.x}
            y1={L.bottom + off}
            x2={FR.x}
            y2={FR.bottom + off}
            label="가로"
            lx={(L.x + FR.x) / 2}
            ly={(L.bottom + FR.bottom) / 2 + off + 6.5}
          />
          <Dim
            x1={FR.x + 2.5}
            y1={FR.bottom + 4.5}
            x2={BR.x + 2.5}
            y2={BR.bottom + 4.5}
            label="깊이"
            lx={BR.x + 1}
            ly={BR.bottom + 11}
            anchor="start"
          />
        </svg>
        {/* 결합부 표시 점 + 오른쪽 카드까지 가는 지시선 (카드와 나란히 놓이는 넓은 화면만) */}
        <span
          aria-hidden="true"
          className="absolute hidden h-px bg-white lg:block"
          style={{
            left: `${jx}%`,
            top: `${(jy / 150) * 100}%`,
            width: `calc(${100 - jx}% + 24px)`,
          }}
        />
        <span
          aria-hidden="true"
          className="absolute hidden size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-navy-deep lg:block"
          style={{ left: `${jx}%`, top: `${(jy / 150) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** 결합부 확대 카드. 좁은 화면에서는 이미지 왼쪽·글 오른쪽 가로형 */
function JointCard({ slide, eager }: { slide: (typeof slides)[number]; eager: boolean }) {
  return (
    <Link
      href={slide.href}
      className="block rounded-[2px] border border-[#A9B3BE]/70 bg-navy-deep p-2.5 hover:border-white sm:p-[14px] lg:w-full lg:max-w-[300px]"
    >
      <span className="mb-2 block lg:hidden">
        <JointImage bolt={slide.bolt} eager={eager} />
      </span>
      <span className="block">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[16px] font-bold sm:text-[18px] lg:text-[20px]">
            {slide.name}
          </span>
          <span className="text-[13px] text-[#d3d9df]">| {slide.feature}</span>
        </span>
        <span className="mt-3 hidden lg:block">
          <JointImage bolt={slide.bolt} eager={eager} />
        </span>
        <span className="mt-2 line-clamp-2 hidden break-keep text-[15px] leading-[1.5] sm:block lg:mt-3">
          {slide.desc}
        </span>
        <span className="mt-2 block text-[13px] text-[#d3d9df]">
          확대는 실제 사진 · 선반은 예시 이미지
        </span>
      </span>
    </Link>
  );
}

function JointImage({ bolt, eager }: { bolt: boolean; eager: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 정적 webp, Next 이미지 최적화 미사용(D-08)
    <img
      src={img.joint[`${bolt}`]}
      alt={
        bolt
          ? "조립식앵글 볼트·너트 체결부 (실제 시공 사진)"
          : "무볼트앵글 전면 끼움 결합부 (실제 제품 사진, 배경 제거)"
      }
      width={900}
      height={675}
      loading={eager ? "eager" : "lazy"} // 첫 슬라이드는 첫 화면에 보이므로 바로 불러옴
      className="block aspect-[4/3] w-full rounded-[2px] border border-[#A9B3BE]/50 object-cover"
    />
  );
}

export function HeroBanner() {
  // 무한 회전: 트랙 = [마지막 복제, ...slides, 첫 번째 복제]. 실제 슬라이드 i는 pos i+1.
  // 복제 칸으로 미끄러진 뒤 전환 없이 실제 칸으로 순간 이동해서 항상 같은 방향으로 돈다.
  const n = slides.length;
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  const index = (pos - 1 + n) % n;
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // 서버 렌더에서는 자동 전환 없음으로 시작
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
  const visible = useSyncExternalStore(
    subscribeVisibility,
    () => !document.hidden,
    () => true,
  );
  const carouselId = useId();
  const running = !paused && !hovered && !focused && !reduced && visible;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setAnimate(true);
      setPos((p) => Math.min(p + 1, n + 1));
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [running, pos, n]);

  // 복제 칸에 도착하면(전환 500ms 뒤) 전환 없이 실제 칸으로 순간 이동.
  // transitionend는 탭이 숨겨져 있으면 오지 않을 수 있어 타이머로 처리한다.
  useEffect(() => {
    if (pos !== 0 && pos !== n + 1) return;
    const t = window.setTimeout(() => {
      setAnimate(false);
      setPos(pos === 0 ? n : 1);
    }, 520);
    return () => window.clearTimeout(t);
  }, [pos, n]);

  // 순간 이동 다음 프레임에 전환 효과를 다시 켠다
  useEffect(() => {
    if (animate) return;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setAnimate(true)),
    );
    return () => cancelAnimationFrame(raf);
  }, [animate]);

  const goTo = (i: number) => {
    setAnimate(!reduced);
    setPos(i + 1);
  };
  const move = (delta: number) => {
    // 움직임 줄이기: 전환 없이 바로 바꾼다 (transitionend가 오지 않으므로 복제 칸을 쓰지 않음)
    if (reduced) return goTo((index + delta + n) % n);
    if (pos <= 0 || pos >= n + 1) return; // 순간 이동 직전에는 무시
    setAnimate(true);
    setPos((p) => p + delta);
  };
  const track = [
    { slide: slides[n - 1], real: -1 },
    ...slides.map((slide, i) => ({ slide, real: i })),
    { slide: slides[0], real: -1 },
  ];

  return (
    <section
      aria-label={`${business.name} 제품 소개`}
      className="on-dark bg-navy-deep text-white"
    >
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-6 px-5 py-10 lg:min-h-[520px] lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)] lg:px-8 lg:py-6 xl:px-10">
        <div className="relative z-10">
          <p className="mb-4 text-[14px] font-semibold text-[#d3d9df] sm:text-[16px]">
            ― 대전 대덕구 · 1995년부터 앵글·랙 전문
          </p>
          <h1 className="break-keep text-[34px] leading-[1.2] font-extrabold tracking-[-0.045em] sm:text-[44px] xl:text-[52px]">
            공간에 맞춘
            <br />
            철제 앵글·랙 제작
          </h1>
          <p className="mt-5 break-keep text-[16px] leading-[1.65] text-[#e1e6eb] xl:text-[17px]">
            필요한 크기와 용도에 맞춰 <span className="whitespace-nowrap">선반을 제작합니다.</span>
            <br />
            앵글을 원하는 길이로 잘라 만들고, 원하시면 출장 설치도 맡기실 수&nbsp;있습니다.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link
              href="/quote"
              className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-accent px-6 font-bold hover:bg-accent-dark max-lg:hidden xl:min-h-[52px]"
            >
              견적 문의
            </Link>
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="inline-flex min-h-12 items-center justify-center rounded-[2px] border border-[#d3d9df] px-4 text-[14px] font-semibold tabular-nums hover:bg-white/10 max-lg:hidden xl:min-h-[52px] xl:text-[16px]"
              >
                전화 상담 {business.phoneDisplay}
              </a>
            )}
            <Link
              href="/design"
              className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-white px-5 font-bold text-navy hover:bg-steel-100 xl:min-h-[52px]"
            >
              치수 넣고 3D로 미리 보기 →
            </Link>
          </div>
          <p className="mt-3 break-keep text-[14px] text-[#e1e6eb]">치수는 상담하면서 정하셔도 됩니다.</p>
          <Link href="/about#location"className="mt-3 inline-flex min-h-11 items-center text-[14px] font-semibold text-[#e1e6eb] underline-offset-4 hover:underline">
            오시는 길 →
          </Link>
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
          <div
            id={carouselId}
            aria-live={running ? "off" : "polite"}
            className="overflow-hidden"
          >
            <div
              className={`flex ${animate ? "transition-transform duration-500 ease-in-out" : ""}`}
              style={{ transform: `translateX(-${pos * 100}%)` }}
            >
              {track.map(({ slide, real }, t) => (
                <div
                  key={t}
                  role={real < 0 ? undefined : "group"}
                  aria-roledescription={real < 0 ? undefined : "슬라이드"}
                  aria-label={
                    real < 0 ? undefined : `${real + 1} / ${n}: ${slide.name}`
                  }
                  aria-hidden={real !== index}
                  inert={real !== index}
                  className="relative w-full shrink-0 overflow-hidden px-1"
                >
                  {/* 휴대폰도 선반·결합부를 좌우로 놓아 배너가 한 화면에 들어오게 */}
                  <div className="grid grid-cols-[auto_minmax(0,13rem)] items-center justify-center gap-5 lg:justify-stretch lg:grid-cols-[minmax(0,35fr)_minmax(0,25fr)] lg:items-start lg:gap-6">
                    <div className="h-[min(230px,57vw)] min-w-0 sm:h-[380px] lg:h-[440px]">
                      <Rack bolt={slide.bolt} eager={real === 0} />
                    </div>
                    <div className="lg:mt-6">
                      <JointCard slide={slide} eager={real === 0} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div
            className="mt-2 flex items-center justify-center gap-3"
            aria-label="슬라이드 조작"
          >
            {slides.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${s.name} 보기`}
                aria-current={index === i ? "true" : undefined}
                aria-controls={carouselId}
                className="grid size-11 place-items-center"
              >
                <span
                  className={`size-2.5 rounded-full ${index === i ? "bg-white" : "bg-[#718296]"}`}
                />
              </button>
            ))}
            <button
              type="button"
              disabled={reduced}
              onClick={() => setPaused((p) => !p)}
              aria-label={
                reduced
                  ? "모션 감소 설정으로 자동 전환 꺼짐"
                  : paused
                    ? "자동 전환 재생"
                    : "자동 전환 일시 정지"
              }
              className="grid size-11 place-items-center text-sm text-[#d3d9df] hover:text-white disabled:opacity-40"
            >
              {paused || reduced ? "▶" : "Ⅱ"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
