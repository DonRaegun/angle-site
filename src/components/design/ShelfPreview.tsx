import { useEffect, useMemo, useRef, useState, type PointerEvent, type Dispatch, type SetStateAction } from "react";
import { splitBays, drawingSize, PITCH, project, type Design } from "@/lib/design";
import { hasBoard } from "@/content/products";
import { type Dimensions, boardPaint, shelfLevels, boltlessScene, rackScene, assemblyScene, type PreviewBox, drawAssembly } from "./scene";

function AssemblyCanvas({
  size, view, yaw, spec, color, product, board,
}: {
  product: string;
  board?: string;
  size: Dimensions;
  view: PreviewBox;
  yaw: number;
  spec: string;
  color: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useMemo(
    () =>
      product === "boltless-angle" ? boltlessScene(size, boardPaint[board ?? ""])
      : product === "light-rack" || product === "heavy-rack" ? rackScene(size, product === "heavy-rack")
      : assemblyScene(size, spec, color, boardPaint[board ?? ""]),
    [size, spec, color, product, board],
  );

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let frame = 0;

    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        drawAssembly(element!, scene, size, view, yaw);
      });
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [scene, size, view, yaw]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

type ProjectPoint = ReturnType<typeof project>;
type ProjectAt = (x: number, y: number, z: number) => ProjectPoint;

function SimpleShelf({ size, at }: { size: Dimensions; at: ProjectAt }) {
  const { width, depth, height, bays } = size;
  const levels = shelfLevels(size);
  const cuts = [...levels, height];
  const parts = levels.map((y) => {
    const points = [at(0, y, 0), at(width, y, 0), at(width, y, depth), at(0, y, depth)];
    return { points, shelf: true, far: points.reduce((sum, p) => sum + p.far, 0) / 4 };
  });

  for (let i = 0; i <= bays; i++) {
    const x = (width * i) / bays;
    for (const z of [0, depth]) {
      for (let j = 1; j < cuts.length; j++) {
        const a = at(x, cuts[j - 1], z);
        const b = at(x, cuts[j], z);
        parts.push({ points: [a, b], shelf: false, far: (a.far + b.far) / 2 });
      }
    }
  }

  return parts.sort((a, b) => b.far - a.far).map(({ points, shelf }, i) => {
    const line = points.map((p) => `${p.x},${p.y}`).join(" ");
    return shelf ? (
      <polygon key={i} points={line} fill="var(--color-navy)" fillOpacity={0.75} stroke="#334155" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    ) : (
      <polyline key={i} points={line} fill="none" strokeLinecap="round" stroke="#334155" strokeWidth="10" vectorEffect="non-scaling-stroke" />
    );
  });
}

function wrapAngle(angle: number) {
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}

const PERSON = 1700; // 크기 비교용 사람 키(mm)
const PERSON_HALF = 260; // 어깨 폭의 절반

/** 발끝이 원점인 단순한 사람 실루엣 */
function Person() {
  return (
    <g fill="#8a94a3">
      <circle cx="0" cy="-1575" r="125" />
      <path d="M-150-1420H150Q260-1420 260-1300V-760H170V-1200H150V0H25V-700H-25V0H-150V-1200H-170V-760H-260V-1300Q-260-1420-150-1420Z" />
    </g>
  );
}

/** 손님이 안 고른 색상·규격·선반판은 그림이 기본 모양으로 그린다 */
export const isSample = (d: Design) =>
  (d.product === "assembly-angle" && (!d.color || !d.angleSize)) || (hasBoard(d.product) && !d.board);

function PersonButton({ person, setPerson, className }: { person: boolean; setPerson: (next: (on: boolean) => boolean) => void; className: string }) {
  return (
    <button
      type="button"
      aria-pressed={person}
      onClick={() => setPerson((on) => !on)}
      className={`flex min-h-11 items-center rounded-[2px] border border-navy bg-white text-[15px] font-bold text-navy aria-pressed:bg-navy aria-pressed:text-white ${className}`}
    >
      {person && <span aria-hidden="true" className="mr-1">✓</span>}
      사람 크기 비교
    </button>
  );
}

/** 그림 아래의 돌려 보기 안내·사람 비교 버튼·주의 문구 */
export function PreviewNotes({ angle, setAngle, person, setPerson, sample = false }: { angle: number; setAngle: (v: number) => void; person: boolean; setPerson: (next: (on: boolean) => boolean) => void; sample?: boolean }) {
  return (
    <>
      {/* 휴대폰은 같은 안내·버튼이 그림 바로 아래(고정 영역)에 있다 */}
      <p className="text-center text-[15px] font-bold text-navy max-lg:hidden">그림을 좌우로 끌어 돌려 보세요</p>
      <PersonButton person={person} setPerson={setPerson} className="mx-auto mt-2 px-4 max-lg:hidden" />
      {/* 막대는 키보드로 선택했을 때만 보인다 */}
      <label className="sr-only focus-within:not-sr-only focus-within:flex focus-within:items-center focus-within:gap-3 focus-within:text-[15px] focus-within:font-bold focus-within:text-navy">
        돌려 보기
        <input type="range" min={-180} max={180} value={Math.round(angle)} onChange={(e) => setAngle(Number(e.target.value))} className="min-h-11 flex-1 accent-navy" />
      </label>
      <figcaption className="text-center text-[15px] text-steel-600">
        그림의 숫자는 mm · 예시 그림이며 실물과 다를 수 있습니다
        {sample && <span className="block">고르지 않은 색상·규격·선반판은 예시로 그렸습니다.</span>}
        <span className="mt-2 block px-2 text-base font-bold break-keep text-ink">설치할 곳의 치수를 그대로 알려 주세요. 입력한 공간 기준이며, 실제 제작 치수는 상담 후 확정합니다.</span>
      </figcaption>
    </>
  );
}

export function ShelfPreview({
  design, angle, setAngle, person, setPerson,
}: {
  design: Design;
  angle: number;
  setAngle: Dispatch<SetStateAction<number>>;
  person: boolean;
  setPerson: Dispatch<SetStateAction<boolean>>;
}) {
  const drag = useRef<{ id: number; x: number; delta: number; frame: number } | null>(null);
  const size = useMemo(
    () => drawingSize(design),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 치수가 바뀔 때만 다시 계산 (색상·제품 변경은 제외)
    [design.width, design.depth, design.height, design.tiers, design.layout, design.bays],
  );
  const { width, depth, height, tiers, bays } = size;
  const solid = ["assembly-angle", "boltless-angle", "light-rack", "heavy-rack"].includes(design.product); // 입체 그림이 있는 제품
  const yaw = (angle * Math.PI) / 180;
  const sample = isSample(design);
  const at: ProjectAt = (x, y, z) => project(x - width / 2, y - height / 2, z - depth / 2, yaw);
  const view = useMemo(() => {
    const radius = Math.hypot(width, depth) / 2;
    const half = (height / 2) * Math.cos(PITCH) + radius * Math.sin(PITCH);
    // 사람은 어느 각도에서도 선반과 겹치지 않게 화면 오른쪽에 세운다
    const floor = (height / 2) * Math.cos(PITCH);
    const tall = PERSON * Math.cos(PITCH);
    const pad = Math.max(radius, half, person ? tall / 2 : 0) * 0.2;
    const personX = radius + pad + PERSON_HALF;
    const top = person ? Math.min(-half, floor - tall) - pad : -half - pad;
    const right = person ? personX + PERSON_HALF + pad : radius + pad;
    return { x: -radius - pad, y: top, width: right + radius + pad, height: half + pad - top, font: pad * 0.45, personX };
  }, [width, depth, height, person]);

  // 사람 발은 지금 각도에서 가장 앞(화면 아래)에 있는 선반 다리 높이에 맞춘다
  const feet = (height / 2) * Math.cos(PITCH) + ((width * Math.abs(Math.sin(yaw)) + depth * Math.abs(Math.cos(yaw))) / 2) * Math.sin(PITCH);

  useEffect(() => () => cancelAnimationFrame(drag.current?.frame ?? 0), []);

  // 휴대폰에서 그림을 크게 보는 창 (열 때만 그려 캔버스가 둘이 되지 않게)
  const [big, setBig] = useState(false);
  const bigDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (big) bigDialog.current?.showModal();
  }, [big]);

  function startDrag(e: PointerEvent<SVGSVGElement>) {
    if (drag.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, delta: 0, frame: 0 };
  }

  function moveDrag(e: PointerEvent<SVGSVGElement>) {
    const current = drag.current;
    if (!current || current.id !== e.pointerId) return;
    current.delta += (e.clientX - current.x) * 0.6;
    current.x = e.clientX;
    if (current.frame) return;
    current.frame = requestAnimationFrame(() => {
      const delta = current.delta;
      current.delta = 0;
      current.frame = 0;
      setAngle((previous) => wrapAngle(previous + delta));
    });
  }

  function endDrag(e: PointerEvent<SVGSVGElement>) {
    const current = drag.current;
    if (!current || current.id !== e.pointerId) return;
    drag.current = null;
    cancelAnimationFrame(current.frame);
    const delta = current.delta;
    if (delta) setAngle((previous) => wrapAngle(previous + delta));
  }

  const front = Math.cos(yaw) >= 0 ? 0 : depth;
  const side = Math.sin(yaw) <= 0 ? width : 0;
  const spans = bays <= 4 ? splitBays(width, bays, design.product) : [width];
  const dims = [
    // 4칸까지는 칸마다 한 칸 크기를, 그보다 많으면 겹치지 않게 전체 길이만 적는다
    ...spans.map((span, i) => ({
      key: `w${i}`,
      text: Math.round(span),
      p: at(spans.slice(0, i).reduce((a, b) => a + b, 0) + span / 2, height, front),
      dy: view.font * 1.3,
    })),
    { key: "d", text: depth, p: at(side, height, depth / 2), dy: view.font * 1.3 },
    { key: "h", text: height, p: at(width - side, height / 2, front), dy: 0 },
  ];
  const label = `가로 ${width}mm, 깊이 ${depth}mm, 높이 ${height}mm, ${tiers}단${bays > 1 ? `, ${bays}개 연결` : ""} 선반 그림${person ? ", 옆에 키 170cm 사람" : ""}`;

  // 같은 그림을 화면 안과 크게 보기 창에 각각 그린다
  const drawing = (cls: string) => (
    <div className="relative">
    {solid && <AssemblyCanvas size={size} view={view} yaw={yaw} spec={design.angleSize} color={design.color} product={design.product} board={design.board} />}
    <svg
      viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
      // 휴대폰은 그림이 작아 글자만 1.4배
      style={{ "--label": `${view.font * 1.4}px` } as React.CSSProperties}
      className={cls}
      role="img"
      aria-label={label}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
    >
      {!solid && <SimpleShelf size={size} at={at} />}
      {person && (
        <g transform={`translate(${view.personX} ${feet})`}>
          {/* 발밑 바닥선 */}
          <line x1={-PERSON_HALF * 1.4} x2={PERSON_HALF * 1.4} stroke="#8a94a3" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <g transform={`scale(1 ${Math.cos(PITCH)})`}>
            <Person />
          </g>
          <text y={-PERSON * Math.cos(PITCH) - view.font * 0.5} fill="var(--color-navy)" fontSize={view.font} fontWeight="700" textAnchor="middle">170cm</text>
        </g>
      )}
      <g fill="var(--color-navy)" fontSize={view.font} fontWeight="700" textAnchor="middle" paintOrder="stroke" stroke="#fff" strokeWidth={view.font * 0.25}>
        {dims.map(({ key, text, p, dy }) => (
          <text key={key} x={p.x} y={p.y + dy}>{text}</text>
        ))}
      </g>
    </svg>
    </div>
  );

  return (
    <figure className="bg-steel-100 bg-blueprint p-3 max-lg:contents">
      {/* 휴대폰에서는 치수를 넣는 동안 그림만 위에 붙어 있고, 나머지 안내는 입력 아래로 간다 */}
      <div className="relative max-lg:order-first max-lg:bg-steel-100 max-lg:bg-blueprint max-lg:z-10 max-lg:[@media(min-height:500px)]:sticky max-lg:top-[65px]">
        {/* 캔버스는 그림(svg)과 같은 크기여야 사람·치수 글자가 맞는다. 아래 안내 줄은 이 칸 밖 */}
        {drawing("relative block h-[14rem] lg:h-[22rem] max-lg:[&_text]:text-(length:--label) w-full cursor-grab touch-pan-y select-none active:cursor-grabbing")}
        {/* 휴대폰: 돌려 보기 안내와 사람 비교를 그림과 함께 고정. 높이 h-11은 DesignTool의 빈 자리(16.75rem)와 맞춘 값 */}
        <div className="flex h-11 items-center justify-between gap-2 px-2 lg:hidden">
          <p className="min-w-0 text-[14px] leading-tight font-bold break-keep text-navy">좌우로 끌어 돌려 보세요</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setBig(true)} className="min-h-11 rounded border border-navy bg-white px-3 text-[14px] font-bold text-navy">
              크게 보기
            </button>
            <PersonButton person={person} setPerson={setPerson} className="px-3" />
          </div>
        </div>
      </div>
      {big && (
        <dialog
          ref={bigDialog}
          aria-label="선반 그림 크게 보기"
          onClose={() => setBig(false)}
          className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none bg-white p-0 open:flex open:flex-col"
        >
          <div className="flex min-h-14 items-center justify-between gap-3 px-4">
            <p className="font-bold text-navy">{`가로 ${width} × 깊이 ${depth} × 높이 ${height}mm · ${tiers}단${bays > 1 ? ` · ${bays}개 연결` : ""}`}</p>
            <button type="button" onClick={() => bigDialog.current?.close()} className="min-h-12 shrink-0 rounded border border-navy px-5 text-lg font-bold text-navy">
              닫기
            </button>
          </div>
          <div className="min-h-0 flex-1 bg-steel-100 bg-blueprint [&>div]:h-full">
            {drawing("relative block h-full max-lg:[&_text]:text-(length:--label) w-full cursor-grab touch-pan-y select-none active:cursor-grabbing")}
          </div>
          <div className="flex min-h-14 items-center justify-between gap-2 px-4">
            <p className="text-[14px] font-bold text-navy">좌우로 끌어 돌려 보세요</p>
            <PersonButton person={person} setPerson={setPerson} className="px-3" />
          </div>
        </dialog>
      )}
      <PreviewNotes angle={angle} setAngle={setAngle} person={person} setPerson={setPerson} sample={sample} />
    </figure>
  );
}
