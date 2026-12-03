"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui";
import { assemblyAngle, boltlessSizes, products } from "@/content/products";
import { drawingSize, PITCH, project, quoteHref, slots, type Design } from "@/lib/design";
import { layouts } from "@/lib/quote";

const field = "block min-h-12 w-full rounded-[2px] border border-steel-300 bg-white px-3 text-base focus:border-navy focus:outline-2 focus:outline-navy/30";
const sizes = [
  ["width", "가로 (mm)", "1200"],
  ["depth", "깊이 (mm)", "450"],
  ["height", "높이 (mm)", "1800"],
  ["tiers", "단수 (선반 개수)", "4"],
] as const;

export function DesignTool() {
  const [d, setD] = useState<Design>({ product: "", layout: "single", bays: "", width: "", depth: "", height: "", tiers: "", angleSize: "", color: "" });
  const set = (k: keyof Design, v: string) =>
    setD((p) => {
      const next = { ...p, [k]: v };
      // 없는 조합(예: 420 아연)은 색상을 비운다
      if (next.color === "zinc" && next.angleSize && !zincOk(next.angleSize)) next.color = "";
      // 무볼트앵글로 바꾸면 규격에 없는 치수는 비운다 (연결형 가로는 전체 길이라 제외)
      if (next.product === "boltless-angle") {
        if (!isSpec(next.depth)) next.depth = "";
        if (next.layout === "single" && !isSpec(next.width)) next.width = "";
      }
      return next;
    });
  const assembly = d.product === "assembly-angle";

  return (
    <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
      <div className="grid gap-4">
        <label className="grid gap-1 font-bold">
          제품
          <select value={d.product} onChange={(e) => set("product", e.target.value)} className={field}>
            <option value="">아직 모름</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {assembly && (
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 font-bold">
              규격
              <select value={d.angleSize} onChange={(e) => set("angleSize", e.target.value)} className={field}>
                <option value="">아직 모름</option>
                {assemblyAngle.sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 font-bold">
              색상
              <select value={d.color} onChange={(e) => set("color", e.target.value)} className={field}>
                <option value="">아직 모름</option>
                {assemblyAngle.colors.map((c) => (
                  <option key={c.value} value={c.value} disabled={c.value === "zinc" && d.angleSize !== "" && !zincOk(d.angleSize)}>
                    {c.value === "zinc" ? "아연 (620)" : c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        <fieldset>
          <legend className="mb-1 font-bold">구성</legend>
          <div className="flex gap-5">
            {layouts.map((l) => (
              <label key={l.value} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="radio" name="design-layout" checked={d.layout === l.value} onChange={() => set("layout", l.value)} className="size-5 accent-navy" />
                {l.label}
              </label>
            ))}
          </div>
        </fieldset>
        {d.layout === "connected" && (
          <label className="grid gap-1 font-bold">
            연결 개수
            <input inputMode="numeric" placeholder="2" value={d.bays} onChange={(e) => set("bays", e.target.value)} className={field} />
          </label>
        )}
        <div className="grid grid-cols-2 gap-3">
          {sizes.map(([k, label, hint]) => (
            <label key={k} className="grid gap-1 text-[15px] font-bold">
              {k === "width" && d.layout === "connected" ? "전체 가로 (mm)" : label}
              {d.product === "boltless-angle" && (k === "depth" || (k === "width" && d.layout === "single")) ? (
                <select value={d[k]} onChange={(e) => set(k, e.target.value)} className={field}>
                  <option value="">규격 선택</option>
                  {boltlessSizes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              ) : (
                <input inputMode="numeric" placeholder={hint} value={d[k]} onChange={(e) => set(k, e.target.value)} className={field} />
              )}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        <ShelfPreview design={d} />
        <ButtonLink href={quoteHref(d)} variant="accent">
          견적에 추가
        </ButtonLink>
      </div>
    </div>
  );
}

const isSpec = (v: string) => (boltlessSizes as readonly number[]).includes(Number(v));
const zincOk = (size: string) => (assemblyAngle.zincSizes as readonly string[]).includes(size);
const paint: Record<string, string> = { bluegray: "#6b7f92", white: "#ffffff", zinc: "#b4babf" };

/** 입력한 비율대로 그린 선반. 끌거나 막대를 움직여 돌려 본다 (라이브러리 없이 SVG로 투영) */
function ShelfPreview({ design }: { design: Design }) {
  const [angle, setAngle] = useState(-30);
  const yaw = (angle * Math.PI) / 180;
  const { width, depth, height, tiers, bays } = drawingSize(design);
  const assembly = design.product === "assembly-angle";
  const color = (assembly && paint[design.color]) || "var(--color-navy)";
  const post = assembly && design.angleSize === "420" ? 4 : 6; // 규격 차이를 보여 주는 정도의 선 굵기

  // 원점은 선반 중심
  const at = (x: number, y: number, z: number) => project(x - width / 2, y - height / 2, z - depth / 2, yaw);
  const foot = height * 0.06;
  const shelves = Array.from({ length: tiers }, (_, i) => (tiers === 1 ? 0 : ((height - foot) * i) / (tiers - 1)));
  const posts = Array.from({ length: bays + 1 }, (_, i) => (width * i) / bays).flatMap((x) => [
    [x, 0],
    [x, depth],
  ]);
  // 두 점(3차원) 사이를 따라 난 구멍들의 화면 좌표
  type P3 = [number, number, number];
  const holes = (a: P3, b: P3) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const along = (t: number) => at(a[0] + ((b[0] - a[0]) * t) / len, a[1] + ((b[1] - a[1]) * t) / len, a[2] + ((b[2] - a[2]) * t) / len);
    return assembly ? slots(len).map(([s, e]) => [along(s), along(e)]) : [];
  };

  // 먼 것부터 그려야 앞의 것이 가린다
  const parts = [
    ...shelves.map((y) => {
      const c = [at(0, y, 0), at(width, y, 0), at(width, y, depth), at(0, y, depth)];
      const corners: P3[] = [[0, y, 0], [width, y, 0], [width, y, depth], [0, y, depth]];
      const marks = corners.flatMap((a, i) => holes(a, corners[(i + 1) % 4]));
      return { key: `s${y}`, far: c.reduce((n, p) => n + p.far, 0) / 4, points: c, shelf: true, marks };
    }),
    ...posts.flatMap(([x, z]) => {
      // 기둥은 선반 사이마다 나눠야 앞뒤 순서가 맞는다
      const cuts = [...new Set([0, ...shelves, height])].sort((p, q) => p - q);
      return cuts.slice(1).map((y, i) => {
        const c = [at(x, cuts[i], z), at(x, y, z)];
        return { key: `p${x}-${z}-${y}`, far: (c[0].far + c[1].far) / 2, points: c, shelf: false, marks: holes([x, cuts[i], z], [x, y, z]) };
      });
    }),
  ].sort((p, q) => q.far - p.far);

  // 돌려도 크기가 변하지 않게, 어느 각도에서나 들어가는 화면 범위
  const r = Math.hypot(width, depth) / 2;
  const half = (height / 2) * Math.cos(PITCH) + r * Math.sin(PITCH);
  const pad = Math.max(r, half) * 0.2;
  const font = pad * 0.45;
  const front = Math.cos(yaw) >= 0 ? 0 : depth;
  const side = Math.sin(yaw) <= 0 ? width : 0;
  const dims = [
    { key: "w", text: width, p: at(width / 2, height, front), dy: font * 1.3 },
    { key: "d", text: depth, p: at(side, height, depth / 2), dy: font * 1.3 },
    { key: "h", text: height, p: at(width - side, height / 2, front), dy: 0 },
  ];
  const label = `가로 ${width}mm, 깊이 ${depth}mm, 높이 ${height}mm, ${tiers}단${bays > 1 ? `, ${bays}개 연결` : ""} 선반 그림`;

  return (
    <figure className="bg-steel-100 bg-blueprint p-3">
      <svg
        viewBox={`${-r - pad} ${-half - pad} ${(r + pad) * 2} ${(half + pad) * 2}`}
        className="h-[22rem] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        role="img"
        aria-label={label}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) setAngle((a) => ((a + e.movementX * 0.6 + 540) % 360) - 180);
        }}
      >
        {parts.map(({ key, points, shelf, marks }) => {
          const line = points.map((p) => `${p.x},${p.y}`).join(" ");
          // 조립식앵글은 선반 테두리도 앵글이라 기둥처럼 굵게, 그 위에 구멍
          const rail = shelf ? `${line} ${points[0].x},${points[0].y}` : line;
          return (
            <g key={key} strokeLinecap="round">
              {shelf && <polygon points={line} fill={color} fillOpacity=".75" stroke="#334155" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
              {(!shelf || assembly) && (
                // 흰색도 보이도록 어두운 테두리를 먼저 깐다
                <>
                  <polyline points={rail} fill="none" stroke="#334155" strokeWidth={post + 2} vectorEffect="non-scaling-stroke" />
                  <polyline points={rail} fill="none" stroke={color} strokeWidth={post} vectorEffect="non-scaling-stroke" />
                </>
              )}
              {marks.map(([a, b], i) => (
                <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={design.color === "white" || design.color === "zinc" ? "#475569" : "#fff"} strokeWidth={post / 3} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
          );
        })}
        <g fill="var(--color-navy)" fontSize={font} fontWeight="700" textAnchor="middle" paintOrder="stroke" stroke="#fff" strokeWidth={font * 0.25}>
          {dims.map((m) => (
            <text key={m.key} x={m.p.x} y={m.p.y + m.dy}>
              {m.text}
            </text>
          ))}
        </g>
      </svg>
      <label className="flex items-center gap-3 text-[14px] font-bold text-navy">
        돌려 보기
        <input type="range" min={-180} max={180} value={Math.round(angle)} onChange={(e) => setAngle(Number(e.target.value))} className="min-h-11 flex-1 accent-navy" />
      </label>
      <figcaption className="text-right text-[12px] text-steel-600">단위 mm · 모양과 비율을 보는 설명용 그림 (색은 실제와 다를 수 있음)</figcaption>
    </figure>
  );
}
