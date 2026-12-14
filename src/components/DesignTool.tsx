"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent, type Dispatch, type SetStateAction } from "react";
import { ButtonLink } from "@/components/ui";
import { assemblyAngle, boards, hasBoard, products, specSizes } from "@/content/products";
import { bayText, snapDesign, splitBays, drawingSize, PITCH, CART_KEY, groupDesigns, limitDesign, missingSizes, project, quoteHref, suggestedBays, tooSmall, ASSEMBLY_MAX, MIN_MM, type Design } from "@/lib/design";
import { ProductDrawing } from "./ProductDrawing";
import { layouts, MAX_ITEMS } from "@/lib/quote";

const field = "block min-h-12 w-full rounded-[2px] border border-steel-300 bg-white px-3 text-base focus:border-navy focus:outline-2 focus:outline-navy/30 aria-[invalid=true]:border-accent";
const sizes = [
  ["width", "가로 (mm)", "예: 1200"],
  ["depth", "깊이 (mm)", "예: 450"],
  ["height", "높이 (mm)", "예: 1800"],
  ["tiers", "단수 (선반 개수)", "예: 4"],
] as const;

/** 이 제품에서 규격으로 고르는 치수의 목록. 연결형 가로는 전체 길이를 적으므로 제외 */
const specFor = (d: Design, k: string) =>
  k === "width" && d.layout === "connected" ? undefined : specSizes[d.product as keyof typeof specSizes]?.[k as "width" | "depth" | "height"];
const zincOk = (size: string) => (assemblyAngle.zincSizes as readonly string[]).includes(size);

// 담은 목록은 다른 페이지를 다녀와도 남도록 sessionStorage에 둔다
const CART_EVENT = "design-cart-change";
function subscribeCart(onChange: () => void) {
  window.addEventListener(CART_EVENT, onChange);
  return () => window.removeEventListener(CART_EVENT, onChange);
}
function useCart() {
  const raw = useSyncExternalStore(subscribeCart, () => sessionStorage.getItem(CART_KEY) ?? "[]", () => "[]");
  const cart = useMemo<Design[]>(() => {
    try {
      const v: unknown = JSON.parse(raw);
      return Array.isArray(v) ? (v as Design[]).slice(0, MAX_ITEMS) : [];
    } catch {
      return [];
    }
  }, [raw]);
  const save = (next: Design[]) => {
    sessionStorage.setItem(CART_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CART_EVENT));
  };
  return [cart, save] as const;
}

function describe(d: Design) {
  const name = products.find((p) => p.slug === d.product)?.name ?? "제품 상담";
  const size = [d.width && `가로 ${d.width}`, d.depth && `깊이 ${d.depth}`, d.height && `높이 ${d.height}`, d.tiers && `${d.tiers}단`];
  const color = d.product === "assembly-angle" ? [d.angleSize, assemblyAngle.colors.find((c) => c.value === d.color)?.label] : [];
  const board = hasBoard(d.product) ? boards.find((b) => b.value === d.board)?.label : "";
  return [name, d.layout === "connected" && `연결형${d.bays && !bayText(d) ? ` ${d.bays}칸` : ""}`, bayText(d), ...size.slice(d.layout === "connected" ? 1 : 0), ...color, board].filter(Boolean).join(" · ");
}

export function DesignTool() {
  // 치수를 지웠다 다시 넣어도 돌린 각도와 사람 비교가 유지되도록 여기에 둔다
  const [angle, setAngle] = useState(-30);
  const [person, setPerson] = useState(false);
  const [cart, saveCart] = useCart();
  // 담기를 눌렀는데 치수가 비어 있었는지 (채우면 안내가 사라진다)
  const [tried, setTried] = useState(false);
  const sizeRef = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<Design>({
    product: "", layout: "single", bays: "", width: "", depth: "",
    height: "", tiers: "", angleSize: "", color: "", board: "",
  });

  const set = (k: keyof Design, v: string) =>
    setD((p) => {
      const next = { ...p, [k]: v };
      if (next.color === "zinc" && next.angleSize && !zincOk(next.angleSize)) next.color = "";
      for (const s of ["width", "depth", "height"] as const) {
        const spec = specFor(next, s);
        if (spec && !spec.includes(Number(next[s]))) next[s] = "";
      }
      return next;
    });

  // 그림과 견적에는 취급 길이에 맞춘 값을 쓴다
  const { design: capped, limited } = limitDesign(d);
  const { design: fitted, snapped } = snapDesign(capped);
  const bays = suggestedBays(d); // 원래 적은 가로를 지킨 채 연결을 권한다

  const spans = bayText(fitted);
  const missing = tried ? missingSizes(fitted) : [];
  // cm로 적었거나 0을 빠뜨린 치수
  const smallKey = (["width", "depth", "height"] as const).find((k) => {
    const n = Number(fitted[k].replace(/[,\s]/g, ""));
    return n > 0 && tooSmall(k, n);
  });
  const smallText = smallKey && `mm 단위입니다. ${{ width: "가로", depth: "깊이", height: "높이" }[smallKey]}는 ${MIN_MM[smallKey]} 이상 적어 주세요. (120cm는 1200)`;
  const add = () => {
    const empty = missingSizes(fitted);
    setTried(empty.length > 0);
    if (empty.length > 0) {
      sizeRef.current?.querySelector<HTMLElement>(`[data-size="${empty[0]}"]`)?.focus();
      return;
    }
    // 연결 개수를 비워 두면 그림과 같은 개수로 담는다
    saveCart([...cart, fitted.layout === "connected" && !fitted.bays ? { ...fitted, bays: "2" } : fitted]);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
      <div className="grid gap-4">
        <label className="grid gap-1 font-bold">
          제품
          <select value={d.product} onChange={(e) => set("product", e.target.value)} className={field}>
            <option value="" disabled hidden>선택 전</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>{p.name}</option>
            ))}
          </select>
        </label>
        {d.product === "assembly-angle" && (
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 font-bold">
              규격
              <select value={d.angleSize} onChange={(e) => set("angleSize", e.target.value)} className={field}>
                <option value="" disabled hidden>선택 전</option>
                {assemblyAngle.sizes.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 font-bold">
              색상
              <select value={d.color} onChange={(e) => set("color", e.target.value)} className={field}>
                <option value="" disabled hidden>선택 전</option>
                {assemblyAngle.colors.map((c) => (
                  <option key={c.value} value={c.value} disabled={c.value === "zinc" && d.angleSize !== "" && !zincOk(d.angleSize)}>
                    {c.value === "zinc" ? "아연 (620)" : c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {hasBoard(d.product) && (
          <label className="grid gap-1 font-bold">
            선반판
            <select value={d.board} onChange={(e) => set("board", e.target.value)} className={field}>
              <option value="" disabled hidden>선택 전</option>
              {boards.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </label>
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
        <div ref={sizeRef} className="grid grid-cols-2 gap-3">
          {sizes.map(([k, label, hint]) => (
            <label key={k} className="grid gap-1 text-[15px] font-bold">
              {k === "width" && d.layout === "connected" ? "전체 가로 (mm)" : label}
              {specFor(d, k) ? (
                <select
                  data-size={k}
                  aria-required="true"
                  aria-invalid={missing.includes(k)}
                  value={d[k]}
                  onChange={(e) => set(k, e.target.value)}
                  className={field}
                >
                  <option value="" disabled hidden>규격 선택</option>
                  {specFor(d, k)!.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <input data-size={k} aria-required="true" aria-invalid={missing.includes(k)} inputMode="numeric" placeholder={hint} value={d[k]} onChange={(e) => set(k, e.target.value)} className={field} />
              )}
            </label>
          ))}
        </div>
        {/* 칸 크기와 맞춤 안내는 여기 한 곳에만 */}
        <div aria-live="polite" className="grid gap-1 border-l-4 border-navy bg-paper px-4 py-3 empty:hidden">
          {spans && (
            <>
              <p className="font-bold text-navy">{spans.split(" = ")[1]}</p>
              <p>{spans.split(" = ")[0]}</p>
            </>
          )}
          {snapped && (
            <p>
              {d.product === "assembly-angle"
                ? `50mm 단위에 맞춰 가로 ${fitted.width || "-"}mm · 깊이 ${fitted.depth || "-"}mm로 조정했습니다.`
                : fitted.width
                  ? `입력한 ${d.width}mm를 규격에 맞춰 조정했습니다.`
                  : `전체 가로는 ${(specSizes[d.product as keyof typeof specSizes]?.width[0] ?? 0) * drawingSize(d).bays}mm부터 입력해 주세요.`}
            </p>
          )}
        </div>
      </div>

      <div className="grid min-w-0 gap-4">
        <div aria-live="polite" className="grid gap-3 empty:hidden">
          {limited && <p className="border-l-4 border-navy bg-paper px-4 py-3">조립식앵글은 3000mm까지 맞춰 드립니다. 그림과 견적에는 최대 길이로 담습니다.</p>}
          {bays && (
            <div className="flex flex-wrap items-center gap-3 border-l-4 border-navy bg-paper px-4 py-3">
              <p>가로가 긴 선반은 연결형으로 만들면 튼튼하게 쓰실 수 있습니다.</p>
              <button
                type="button"
                onClick={() => setD((p) => ({ ...p, layout: "connected", bays: String(bays) }))}
                className="min-h-11 rounded border border-navy bg-white px-4 font-bold text-navy hover:bg-paper"
              >
                {bays}칸 연결로 바꾸기
              </button>
            </div>
          )}
        </div>
        {missingSizes(fitted).length > 0 ? (
          // 그림이 나온 뒤와 높이가 같도록, 안내·버튼 자리를 보이지 않게 잡아 둔다
          <div className="relative bg-steel-100 bg-blueprint p-3">
            {/* 예시 그림은 상자 전체의 한가운데. 아래 자리잡기는 높이만 맡는다 */}
            <div className="h-[22rem]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <ProductDrawing slug={products.find((p) => p.slug === fitted.product)?.slug ?? "boltless-angle"} className="max-w-[18rem] -translate-x-[4.6%] bg-transparent! bg-none! opacity-60" />
              <p className="font-bold text-steel-600">
                {smallText ?? "가로·깊이·높이·단수를 입력하면 선반 그림이 나타납니다."}
              </p>
              <p className="text-sm text-muted">위 그림은 예시입니다.</p>
            </div>
            <div className="invisible" aria-hidden="true" inert>
              <PreviewNotes angle={angle} setAngle={setAngle} person={person} setPerson={setPerson} />
            </div>
          </div>
        ) : (
          <ShelfPreview design={fitted} angle={angle} setAngle={setAngle} person={person} setPerson={setPerson} />
        )}
        <button
          type="button"
          disabled={cart.length >= MAX_ITEMS}
          onClick={add}
          className={`min-h-12 rounded bg-accent px-6 font-bold text-white hover:opacity-90 disabled:opacity-50 ${missingSizes(fitted).length > 0 ? "opacity-50" : ""}`}
        >
          견적에 담기
        </button>
        {missing.length > 0 && (
          <p role="alert" className="font-bold text-accent">
            {smallText ?? "가로·깊이·높이·단수를 입력해 주세요."}
          </p>
        )}
        <div aria-live="polite" className="empty:hidden">
          {cart.length > 0 && (
            <div className="unfold">
              <div className="border border-line bg-white p-4">
                <p className="font-extrabold">
                  담은 선반 {cart.length}개{cart.length >= MAX_ITEMS && ` (한 번에 ${MAX_ITEMS}개까지)`}
                </p>
                <ol className="mt-2 border-t border-line">
                  {groupDesigns(cart).map(({ design: item, count }, i) => (
                    <li key={i} className="unfold">
                      <div className="flex items-center justify-between gap-3 border-b border-line py-2">
                        <span className="text-[15px]">
                          {i + 1}. {describe(item)}
                          {count > 1 && <b className="text-navy"> × {count}개</b>}
                        </span>
                        <button
                          type="button"
                          aria-label={`${i + 1}번 선반 삭제`}
                          onClick={() => saveCart(cart.filter((c) => JSON.stringify(c) !== JSON.stringify(item)))}
                          className="min-h-11 shrink-0 px-2 text-[15px] font-bold text-muted underline hover:text-accent"
                        >
                          삭제
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 grid">
                  <ButtonLink href={quoteHref(cart)} variant="accent">
                    {cart.length}개 견적 문의하기
                  </ButtonLink>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type Dimensions = ReturnType<typeof drawingSize>;
type Point = [number, number, number];
type Axis = 0 | 1 | 2;
type RGB = readonly [number, number, number];

type Surface = {
  origin: Point;
  endU: Point;
  endV: Point;
  color: RGB;
  finish?: "slots" | "post" | "brace" | "ply" | "keyhole" | "holes" | "boltholes" | "earholes" | "grain" | "print";
  alongU?: boolean;
};

const steelPaint: Record<string, RGB> = {
  bluegray: [76, 107, 138],
  white: [245, 247, 249],
  zinc: [180, 186, 191],
};
const wood: RGB = [218, 190, 148];
const plywoodFace: RGB = [214, 182, 156];
// 선반판 그림색. 시트지는 사업주 쪽 실물 사진의 회갈색 오크(윗면은 1.12배로 밝게 그려진다). 고르지 않으면 합판색
const boardPaint: Record<string, RGB> = { film: [166, 148, 135], black: [58, 60, 64] };
const rubber: RGB = [39, 46, 55];
const axes: Axis[] = [0, 1, 2];

function shade(color: RGB, factor: number): RGB {
  return [
    Math.min(255, Math.round(color[0] * factor)),
    Math.min(255, Math.round(color[1] * factor)),
    Math.min(255, Math.round(color[2] * factor)),
  ];
}

function shelfLevels({ height, tiers }: Dimensions) {
  return Array.from({ length: tiers }, (_, i) =>
    tiers === 1 ? 0 : (height * 0.94 * i) / (tiers - 1),
  );
}

const boardTop = (board?: RGB) => (board === boardPaint.film ? "grain" : board === boardPaint.black ? "print" : undefined);

function addBox(
  faces: Surface[],
  low: Point,
  high: Point,
  material: RGB,
  perforation?: { normal: Axis; along: Axis; finish: "slots" | "post" | "keyhole" | "holes" | "boltholes" | "earholes" },
  plywood = false,
  top?: "grain" | "print", // 선반판 윗면: 시트지 나뭇결 / 코팅 합판 인쇄. 잘라낸 옆면은 일반 합판색
) {
  for (const normal of axes) {
    const [u, v] = axes.filter((axis) => axis !== normal);
    for (const positive of [false, true]) {
      const origin: Point = [...low];
      origin[normal] = positive ? high[normal] : low[normal];
      const endU: Point = [...origin];
      const endV: Point = [...origin];
      endU[u] = high[u];
      endV[v] = high[v];
      const factor = normal === 1 ? (positive ? 0.65 : 1.12) : normal === 0 ? 0.82 : 0.95;
      faces.push({
        origin, endU, endV,
        color: shade(top && normal !== 1 ? plywoodFace : material, factor),
        finish: perforation?.normal === normal ? perforation.finish : plywood && normal !== 1 ? "ply" : normal === 1 ? top : undefined,
        alongU: perforation?.along === u,
      });
    }
  }
}

// 무볼트앵글 (가게 제품 사진 기준): 백색 ㄱ자 타공 기둥, 선반마다 네 면을 두르는 백색 받침대, 그 안에 합판.
// 연결형은 중간 기둥을 함께 쓰고 연결대를 건다 (사업주 확인 2026-12-03). 부재 치수(38·55mm)는 사진을 보고 잡은 그림용 값
function boltlessScene(size: Dimensions, board?: RGB) {
  const { width, depth, height, tiers, bays } = size;
  const spans = splitBays(width, bays, "boltless-angle");
  const xs = spans.reduce((all, span) => [...all, all[all.length - 1] + span], [0]);
  const bayWidth = Math.min(...spans); // 부재 크기는 가장 좁은 칸에 맞춘다
  const spacing = tiers === 1 ? height : shelfLevels(size)[1];
  const flange = Math.min(38, bayWidth * 0.2, depth * 0.2);
  const gauge = Math.min(2, flange / 4);
  const rim = Math.min(55, spacing * 0.4);
  const ply = Math.min(18, spacing * 0.2);
  const gap = Math.min(80, height * 0.05);
  const levels = Array.from({ length: tiers }, (_, i) => (tiers === 1 ? 0 : ((height - gap - rim - ply) * i) / (tiers - 1)));
  const steel: RGB = [247, 249, 251]; // 백색. 밝은 배경에서도 윤곽이 보이도록 순백은 피한다
  const faces: Surface[] = [];
  const box = addBox.bind(null, faces);

  for (let bay = 0; bay < bays; bay++) {
    const left = xs[bay];
    const right = xs[bay + 1];
    const last = bay === bays - 1; // 오른쪽 기둥과 깊이 받침대는 마지막 칸만 (나머지는 다음 칸 것을 함께 쓴다)

    for (const y of levels) {
      // 합판은 받침대 위에 얹혀 옆면(두께)이 보인다
      box([left, y, 0], [right, y + ply, depth], board ?? plywoodFace, undefined, true, boardTop(board));
      const under = y + ply;
      // 받침대가 기둥 바깥에서 걸리므로 결합 부위는 받침대가 기둥을 덮는다
      for (const z of [0, depth - gauge]) box([left, under, z], [right, under + rim, z + gauge], steel);
      for (const x of last ? [left, right - gauge] : [left]) box([x, under, gauge], [x + gauge, under + rim, depth - gauge], steel);
    }

    // 기둥은 받침대 바로 안쪽
    for (const [x, dx] of last ? [[left + gauge, 1], [right - gauge, -1]] : [[left + gauge, 1]]) {
      for (const [z, dz] of [[gauge, 1], [depth - gauge, -1]]) {
        box(
          [Math.min(x, x + dx * flange), 0, Math.min(z, z + dz * gauge)],
          [Math.max(x, x + dx * flange), height, Math.max(z, z + dz * gauge)],
          steel, { normal: 2, along: 1, finish: "keyhole" },
        );
        box(
          [Math.min(x, x + dx * gauge), 0, Math.min(z + dz * gauge, z + dz * flange)],
          [Math.max(x, x + dx * gauge), height, Math.max(z + dz * gauge, z + dz * flange)],
          steel, { normal: 0, along: 1, finish: "keyhole" },
        );
      }
    }
  }

  // joints: 받침대가 걸린 높이. 부품이 끼워져 있어 이 구간의 구멍은 보이지 않는다
  return { faces, spacing, tiers, ply, rim: ply + rim, joints: levels };
}

// 경량·중량랙 (사업주 제공 제품 사진 2026-12-07): 네 모서리에 백색 ㄱ자 기둥(면마다 구멍 2개씩), 기둥 밑에 받침판, 철판 선반.
// 경량랙 (사업주 확인): 앞에서 보면 口자 — 앞뒤 가로대는 맨 위·아래 단만, 기둥 사이에 앞면을 맞춰 들어가고
// 그 아래 안쪽으로 가로 빔이 있다. 옆에서 보면 目자 — 옆 받침대가 모든 단에 있어 가운데 단은 판만 끼운다. 기둥은 맨 위 판보다 조금 위로 나온다.
// 중량랙: 모든 단에 빔. 뒤 기둥은 아연(은색). 그림 코드는 사진 7장을 보고 GPT가 작성 (2026-12-07), 부재 치수는 그림용 값
function rackScene(size: Dimensions, heavy: boolean) {
  const { width, depth, height, tiers, bays } = size;
  const spans = splitBays(width, bays, heavy ? "heavy-rack" : "light-rack");
  const edges = [0];
  for (const span of spans) edges.push(edges[edges.length - 1] + span);

  const nominalLevels = shelfLevels(size);
  const nominalSpacing = nominalLevels[1] ?? height;

  const flange = Math.min(heavy ? 60 : 44, Math.min(...spans) * 0.2, depth * 0.2); // 그림용 값: 기둥 날개 폭
  const gauge = Math.min(heavy ? 3 : 2, flange / 8); // 그림용 값: 기둥과 부재의 두께
  const ply = Math.min(heavy ? 3 : 2, nominalSpacing * 0.08); // 그림용 값: 철판 두께
  const rim = Math.min(heavy ? 100 : 60, nominalSpacing * 0.27); // 그림용 값: 맨 위·아래 단 앞뒤 가로(빔) 높이. 참고 사진상 중량랙이 더 높다
  const fold = Math.min(30, nominalSpacing * 0.1); // 그림용 값: 경량랙 중간 철판 접힘 높이 (참고 사진 기준 약 30mm)
  // 중간 단은 가로(빔) 없이 판 앞뒤 가장자리만 접는다 (사업주 확인 2026-12-07).
  // 중량랙 판 앞뒤 접힘은 측면·연결 참고 사진에서 기둥 폭(약 60mm)정도로 보인다
  const middleFold = heavy ? Math.min(60, nominalSpacing * 0.17) : fold;
  // 그림용 값: 중간 단 옆 받침 높이. 중량랙은 판 접힘보다 높아야 옆에서 받침대가 보인다
  const middleRail = heavy ? middleFold + Math.min(12, nominalSpacing * 0.03) : Math.min(26, nominalSpacing * 0.2);
  const bracketLeg = Math.min(20, flange * 0.6); // 그림용 값: 경량랙 받침대(ㄴ자)의 선반 쪽 날개 폭
  const middleInset = Math.min(6, flange / 4); // 그림용 값: 경량랙 중간 철판의 앞뒤 들여쓰기
  const foot = Math.min(heavy ? 22 : 18, height * 0.02); // 그림용 값: 바닥 고무 캡 높이 (참고 사진: 기둥보다 폭이 넓은 짙은 캡)
  const footOverhang = 4; // 그림용 값: 바닥 캡 돌출
  const floorGap = Math.min(heavy ? 12 : 16, height * 0.04); // 그림용 값: 하단 빔 밑 여유
  const topY = Math.min(heavy ? 12 : 19, height * 0.025); // 그림용 값: 상단 철판 위 기둥 돌출
  // 가로 연결대(빔) 끝의 걸이 귀: 몸통보다 아래로 더 길게 내려오고 구멍이 뚫린다 (참고 사진 2026-12-07). 크기는 그림용 값
  const earDrop = Math.min(rim * 0.35, floorGap * 0.8);
  const earWidth = Math.min(34, flange * 0.8);
  const addEars = (xa: number, xb: number, top: number, bottom: number, zOut: [number, number]) => {
    for (const [x, dir] of [[xa, 1], [xb - earWidth, -1]]) {
      box([x, top, zOut[0]], [x + earWidth, bottom, zOut[1]], white, { normal: 2, along: 1, finish: "earholes" });
      // 사진의 귀는 몸통과 이어지는 아래 모서리가 오목하게 파인다. 계단 모양 한 단으로 흐린다
      const stepX = dir === 1 ? x + earWidth : x - earWidth * 0.7;
      box([stepX, bottom - earDrop, zOut[0]], [stepX + earWidth * 0.7, bottom - earDrop * 0.45, zOut[1]], white);
    }
  };

  const bottomY = height - foot - floorGap - ply - rim;
  const spacing = tiers === 1 ? height : (bottomY - topY) / (tiers - 1);
  const levels = nominalLevels.map((_, i) => topY + i * spacing);

  // 실제 랙은 연한 회백색 도장이라 밝은 배경에서 흰색 그대로면 면이 구분되지 않는다 (참고 사진 2026-12-07)
  const white = shade(steelPaint.white, 0.92);
  const insetBeam = shade(white, 0.89);
  const footPaint = shade(rubber, 1.6);
  const faces: Surface[] = [];
  const box = addBox.bind(null, faces);
  const ends = [false, true];

  // 랙 기둥은 ㄷ자 (사업주 확인 2026-12-07): 옆면(웹)이 바깥, 앞뒤 날개가 선반 쪽으로 열린다.
  // 칸 경계는 양쪽 칸이 함께 쓰는 기둥 한 개로 그린다.
  const supports = edges.map((x, i) => {
    const first = i === 0;
    const last = i === bays;
    return {
      faceLo: first ? x : last ? x - flange : x - flange / 2,
      faceHi: first ? x + flange : last ? x : x + flange / 2,
    };
  });

  for (const { faceLo, faceHi } of supports) {
    for (const rear of ends) {
      const paint = heavy && rear ? steelPaint.zinc : white;
      const faceZ = rear ? depth - gauge : 0;
      const [sideZ0, sideZ1] = rear ? [depth - flange, depth - gauge] : [gauge, flange];

      box(
        [faceLo, 0, faceZ], [faceHi, height - foot, faceZ + gauge],
        // 랙 정면은 맨 위·아래 단을 고정하는 구멍만 있다 (사업주 확인 2026-12-07, 경량·중량 모두). 옆면은 전부 타공
        paint, { normal: 2, along: 1, finish: "boltholes" },
      );
      // ㄷ자: 정면이 등, 좌우 두 날개가 맞은편 기둥 쪽으로 열려 앞뒤 기둥의 열린 곳이 서로 마주 본다 (사업주 확인 2026-12-07)
      for (const [s0, s1] of [[faceLo, faceLo + gauge], [faceHi - gauge, faceHi]]) {
        box([s0, 0, sideZ0], [s1, height - foot, sideZ1], paint, { normal: 0, along: 1, finish: "holes" });
      }
      box(
        [Math.max(0, faceLo - footOverhang), height - foot, rear ? depth - flange - footOverhang : 0],
        [Math.min(width, faceHi + footOverhang), height, rear ? depth : flange + footOverhang],
        footPaint,
      );
    }
  }

  // 맨 위·아래 앞뒤 가로의 x 범위: 기둥 폭 가운데부터 (칸 안쪽 구멍에만 끼움).
  // 연결형: 가운데 기둥은 단독형에서 남은 바깥쪽 구멍에 옆 칸 가로를 끼운다 — 두 가로가 따로 보이게 틈을 둔다
  const mid = (s: (typeof supports)[number]) => (s.faceLo + s.faceHi) / 2;
  const lipSpan = (bay: number) => [
    mid(supports[bay]) + (bay > 0 ? gauge : 0),
    mid(supports[bay + 1]) - (bay < bays - 1 ? gauge : 0),
  ];

  for (const [i, y] of levels.entries()) {
    // 경량·중량랙 같은 구조 (참고 사진 2026-12-07): 맨 위·아래는 앞뒤 가로가 기둥 겉에 끼워져 앞에서 口자를 이루고,
    // 모든 단은 앞뒤 기둥을 잇는 ㄴ자 받침대 두 개 위에 접힌 판을 얹는다 (옆에서 目자). 중량랙은 받침대·판 테두리가 깊다
    const framed = i === 0 || i === levels.length - 1;
    const underside = y + ply;
    for (let bay = 0; bay < bays; bay++) {
      const x0 = supports[bay].faceHi;
      const x1 = supports[bay + 1].faceLo;
      // ㄴ자 받침대: 끝이 앞뒤 기둥의 열린 ㄷ자 안에 들어가고, 세운 면은 기둥 안쪽 날개 바로 안, 눕힌 날개 위에 판이 얹힌다
      const railHeight = framed ? rim : middleRail;
      // 중간 단 받침대는 세운 면이 판 위로 조금 더 올라온다 (참고 사진 2026-12-07). 높이는 그림용 값
      const railLift = framed ? 0 : Math.min(22, nominalSpacing * 0.07);
      for (const [a, dir] of [[x0, 1], [x1, -1]]) {
        const inside = a - dir * gauge; // 기둥 안쪽 날개의 안쪽 면
        const [v0, v1] = [Math.min(inside, inside - dir * gauge), Math.max(inside, inside - dir * gauge)];
        const [h0, h1] = [Math.min(inside - dir * gauge, a + dir * bracketLeg), Math.max(inside - dir * gauge, a + dir * bracketLeg)];
        box([v0, underside - railLift, gauge], [v1, underside + railHeight, depth - gauge], insetBeam);
        box([h0, underside, flange], [h1, underside + gauge, depth - flange], insetBeam);
      }
      if (framed) {
        // 앞뒤 테두리는 기둥 앞면 겉에 대어 끼운다. 기둥 정면 구멍은 좌우 2개씩인데 칸 안쪽 구멍에만 끼우므로
        // 테두리는 기둥 폭의 가운데에서 끝난다 (사업주 확인 2026-12-07)
        box([x0, y, 0], [x1, underside, depth], white);
        const [lip0, lip1] = lipSpan(bay);
        for (const [z0, z1] of [[-gauge, 0], [depth, depth + gauge]]) box([lip0, y, z0], [lip1, underside + rim, z1], white);
        addEars(lip0, lip1, y, underside + rim + earDrop, [-2 * gauge, -gauge]);
        addEars(lip0, lip1, y, underside + rim + earDrop, [depth + gauge, depth + 2 * gauge]);
        // 가로 아래쪽을 안으로 접은 날개 (ㄷ자 단면이라 앞에서 두툼해 보임). 기둥 사이에만
        for (const [z0, z1] of [[0, flange], [depth - flange, depth]]) box([x0, underside + rim - gauge, z0], [x1, underside + rim, z1], insetBeam);
      } else {
        box([x0, y - gauge, middleInset], [x1, underside - gauge, depth - middleInset], white);
        for (const z of [middleInset, depth - middleInset - gauge]) box([x0, underside - gauge, z], [x1, underside - gauge + middleFold, z + gauge], white);
      }
    }
  }

  // joints: 기둥 정면 구멍 줄의 높이. 맨 위·아래 단마다 경량랙은 위아래 2줄, 중량랙은 3줄 (사업주 확인 2026-12-07). 간격은 그림용 값
  const gapY = Math.min(heavy ? 14 : 11, (ply + rim) * (heavy ? 0.3 : 0.25)); // 구멍(반지름 4)끼리 붙지 않게
  const rows = heavy ? [-gapY, 0, gapY] : [-gapY, gapY];
  const joints = [levels[0], levels[levels.length - 1]].flatMap((y) => rows.map((d) => y + ply + rim / 2 + d));
  return { faces, spacing, tiers, ply, rim: ply + rim, joints };
}

function assemblyScene(size: Dimensions, spec: string, color: string, board?: RGB) {
  const { width, depth, height, tiers, bays } = size;
  const xs = splitBays(width, bays, "assembly-angle").reduce((all, span) => [...all, all[all.length - 1] + span], [0]);
  const bayWidth = Math.min(...splitBays(width, bays, "assembly-angle")); // 부재 크기는 가장 좁은 칸에 맞춘다
  const spacing = tiers === 1 ? height : shelfLevels(size)[1];
  const flange = Math.min(spec === "420" ? 40 : 60, bayWidth * 0.23, depth * 0.23);
  const gauge = Math.min(2, flange / 4);
  const rim = Math.min(flange, spacing * 0.42);
  const ply = Math.min(18, spacing * 0.23);
  const shoe = Math.min(9, height * 0.025);
  // 맨 아래 선반 밑은 약간 띄운다 (사업주 확인). 100mm는 그림용 값
  const gap = Math.min(100, height * 0.08);
  const levels = shelfLevels(size).map((_, i) => (tiers === 1 ? 0 : ((height - gap - ply - rim) * i) / (tiers - 1)));
  const brace = Math.min(220, bayWidth * 0.38, depth * 0.45, spacing * 0.6) * (spec === "420" ? 0.78 : 1); // 가로대·기둥 밖으로 보이는 그림용 크기. 420은 앵글이 가늘어 삼각대도 작게
  const steel = Object.hasOwn(steelPaint, color) ? steelPaint[color] : steelPaint.bluegray;
  const faces: Surface[] = [];

  const box = addBox.bind(null, faces);

  for (let bay = 0; bay < bays; bay++) {
    const left = xs[bay];
    const right = xs[bay + 1];

    for (const y of levels) {
      box([left + gauge, y, gauge], [right - gauge, y + ply, depth - gauge], board ?? wood, undefined, true, boardTop(board));
      const top = y + ply;
      const bottom = top + rim;

      // 총 가로 3000 이하면 맨 위 가로 앵글은 한 번에 길게 간다 (첫 칸에서 전체를 그림)
      const onePiece = y === levels[0] && width <= ASSEMBLY_MAX;
      const end = onePiece ? width : right;
      for (const front of onePiece && bay > 0 ? [] : [true, false]) {
        // 한 번에 가는 맨 위 앵글은 중간 기둥 바깥에 대어 기둥을 가린다
        const out = onePiece && bays > 1 ? -gauge : gauge;
        const z = front ? out : depth - out;
        const inward = front ? 1 : -1;
        const lip = Math.min(flange, depth / 4);
        const zEdge = z + inward * gauge;
        const zLip = z + inward * lip;
        box(
          [left + gauge, top, Math.min(z, zEdge)],
          [end - gauge, bottom, Math.max(z, zEdge)],
          steel, { normal: 2, along: 0, finish: "slots" },
        );
        box(
          [left + gauge, top, Math.min(zEdge, zLip)],
          [end - gauge, top + gauge, Math.max(zEdge, zLip)],
          steel,
        );
      }

      for (const onLeft of [true, false]) {
        const x = onLeft ? left + gauge : right - gauge;
        const inward = onLeft ? 1 : -1;
        const xEdge = x + inward * gauge;
        const xLip = x + inward * flange;
        box(
          [Math.min(x, xEdge), top, 2 * gauge],
          [Math.max(x, xEdge), bottom, depth - 2 * gauge],
          steel, { normal: 0, along: 2, finish: "slots" },
        );
        box(
          [Math.min(xEdge, xLip), top, 2 * gauge],
          [Math.max(xEdge, xLip), top + gauge, depth - 2 * gauge],
          steel,
        );
      }
    }

    for (const onLeft of [true, false]) {
      const x = onLeft ? left : right;
      const dx = onLeft ? 1 : -1;
      for (const front of [true, false]) {
        const z = front ? 0 : depth;
        const dz = front ? 1 : -1;
        const xEdge = x + dx * gauge;
        const xEnd = x + dx * flange;
        const zEdge = z + dz * gauge;
        const zEnd = z + dz * flange;
        const xMin = Math.min(x, xEnd);
        const xMax = Math.max(x, xEnd);
        const zMin = Math.min(z, zEnd);
        const zMax = Math.max(z, zEnd);

        // 연결형 가운데 기둥은 함께 쓴다 (폭대 2개가 겹쳐 달림)
        if (onLeft || bay === bays - 1) {
          const underTop = onLeft && bay > 0 && width <= ASSEMBLY_MAX;
          const postTop = underTop ? levels[0] + ply : 0;
          box(
            [xMin, postTop, Math.min(z, zEdge)],
            [xMax, height - shoe, Math.max(z, zEdge)],
            steel, { normal: 2, along: 1, finish: "post" },
          );
          box(
            [Math.min(x, xEdge), postTop, Math.min(zEdge, zEnd)],
            [Math.max(x, xEdge), height - shoe, Math.max(zEdge, zEnd)],
            steel, { normal: 0, along: 1, finish: "post" },
          );
          box([xMin, height - shoe, zMin], [xMax, height, zMax], rubber);

        }

        // 삼각대(보강판)는 맨 위 모서리의 바깥면에 네 면 모두 (사업주 확인)
        const plateY = levels[0] + ply;
        const plate = (corner: Point, along: Point) =>
          faces.push({ origin: corner, endU: along, endV: [corner[0], plateY + brace, corner[2]], color: shade(steel, 0.8), finish: "brace" });
        const plateZ = z - dz * 0.3;
        plate([x, plateY, plateZ], [x + dx * brace, plateY, plateZ]);
        // 옆면은 선반 바깥 끝에만
        if (onLeft ? bay === 0 : bay === bays - 1) {
          const plateX = x - dx * 0.3;
          plate([plateX, plateY, z], [plateX, plateY, z + dz * brace]);
        }
      }
    }
  }

  return { faces, spacing, tiers, ply, rim, joints: [] as number[] };
}

type PreviewBox = { x: number; y: number; width: number; height: number };

function drawAssembly(
  canvas: HTMLCanvasElement,
  scene: ReturnType<typeof assemblyScene>,
  size: Dimensions,
  view: PreviewBox,
  yaw: number,
) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const cssWidth = canvas.clientWidth;
  const cssHeight = canvas.clientHeight;
  if (!cssWidth || !cssHeight) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 840 / cssWidth, 530 / cssHeight);
  const width = Math.max(1, Math.round(cssWidth * ratio));
  const height = Math.max(1, Math.round(cssHeight * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const image = context.createImageData(width, height);
  const rgba = image.data;
  const depth = new Float32Array(width * height);
  depth.fill(Infinity);

  const scale = Math.min(width / view.width, height / view.height);
  const offsetX = (width - view.width * scale) / 2 - view.x * scale;
  const offsetY = (height - view.height * scale) / 2 - view.y * scale;

  function screen([x, y, z]: Point) {
    const p = project(x - size.width / 2, y - size.height / 2, z - size.depth / 2, yaw);
    return { x: offsetX + scale * p.x, y: offsetY + scale * p.y, far: p.far };
  }

  for (const face of scene.faces) {
    const a = screen(face.origin);
    const b = screen(face.endU);
    const c = screen(face.endV);
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const vx = c.x - a.x;
    const vy = c.y - a.y;
    const determinant = ux * vy - uy * vx;
    if (Math.abs(determinant) < 0.001) continue;

    const d = { x: a.x + ux + vx, y: a.y + uy + vy };
    const edges = [[a, b], [b, d], [d, c], [c, a]];
    const startY = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y, d.y) - 0.5));
    const endY = Math.min(height - 1, Math.floor(Math.max(a.y, b.y, c.y, d.y) - 0.5));
    const du = vy / determinant;
    const dv = -uy / determinant;
    const farU = b.far - a.far;
    const farV = c.far - a.far;
    const stepFar = du * farU + dv * farV;
    const lengthU = Math.hypot(...face.endU.map((n, i) => n - face.origin[i]));
    const lengthV = Math.hypot(...face.endV.map((n, i) => n - face.origin[i]));
    const alongLength = face.alongU ? lengthU : lengthV;
    const acrossLength = face.alongU ? lengthV : lengthU;
    const slotRadius = Math.min(4.5, acrossLength * 0.22);
    const slotCount = Math.floor(alongLength / 50);
    const showSlots = (face.finish === "slots" || face.finish === "post") && slotRadius * scale >= 0.55;
    const showBolts = face.finish === "post" && scale * Math.min(6.5, acrossLength * 0.22) >= 0.65;
    const showKeyholes = face.finish === "keyhole" && 6.5 * scale >= 0.55;
    const showHoles = face.finish === "holes" && 5 * scale >= 0.55;
    const showBoltholes = (face.finish === "boltholes" || face.finish === "earholes") && 5 * scale >= 0.55;
    const hole = shade(face.color, 0.55);
    const boltRadius = Math.min(6.5, acrossLength * 0.22, scene.rim * 0.32);
    const edgeU = Math.min(0.09, 0.65 * Math.hypot(vx, vy) / Math.abs(determinant));
    const edgeV = Math.min(0.09, 0.65 * Math.hypot(ux, uy) / Math.abs(determinant));
    const outline = shade(face.color, 0.72);
    const layer = shade(face.color, 0.84);
    const bolt: RGB = [225, 232, 238];
    const boltRim: RGB = [88, 101, 113];
    const plyAlongU = face.endU[1] !== face.origin[1];

    for (let py = startY; py <= endY; py++) {
      const y = py + 0.5;
      let minX = Infinity;
      let maxX = -Infinity;
      for (const [p, q] of edges) {
        if (y < Math.min(p.y, q.y) || y >= Math.max(p.y, q.y)) continue;
        const x = p.x + ((y - p.y) * (q.x - p.x)) / (q.y - p.y);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }

      const first = Math.max(0, Math.ceil(minX - 0.5));
      const last = Math.min(width - 1, Math.floor(maxX - 0.5));
      const x = first + 0.5 - a.x;
      const relY = y - a.y;
      let u = (x * vy - relY * vx) / determinant;
      let v = (ux * relY - uy * x) / determinant;
      let far = a.far + u * farU + v * farV;

      for (let px = first; px <= last; px++, u += du, v += dv, far += stepFar) {
        const pixel = py * width + px;
        if (far >= depth[pixel]) continue;

        let fill = face.color;
        if (face.finish === "brace") {
          const curve = Math.max(0, 1 - u) ** 1.15; // 빗변이 살짝 오목한 삼각형
          if (v > curve) continue;
          if (u < edgeU || v < edgeV || v > curve - edgeV) fill = outline;
        } else {
          if (u < edgeU || u > 1 - edgeU || v < edgeV || v > 1 - edgeV) fill = outline;
          // 결은 가로(u) 방향으로 흐르고 깊이(v) 방향으로 옅은 줄이 진다 (그림용 값)
          if (face.finish === "grain" && Math.sin(v * 41 + Math.sin(u * 7) * 0.9) + Math.sin(v * 97 + u * 3) > 1.25) fill = shade(face.color, 0.9);
          // 코팅 합판의 인쇄 글자를 흉내 낸 옅은 짧은 줄 (상표 글자는 그리지 않는다)
          if (face.finish === "print" && Math.floor(v * 14) % 3 === 1 && Math.sin(u * 190 + Math.floor(v * 14) * 2) > 0.3 && fill !== outline)
            fill = shade(face.color, 1.55);
          if (face.finish === "ply") {
            const through = plyAlongU ? u : v;
            if (Math.floor(through * 7) % 2 === 1) fill = layer;
          }
        }

        if (showKeyholes) {
          const along = (face.alongU ? u : v) * alongLength;
          const across = Math.abs((face.alongU ? v : u) - 0.5) * acrossLength;
          const step = along % 50; // 50mm 간격: 작은 원 구멍 아래에 큰 구멍
          const middle = Math.abs(step - 32);
          const big = middle <= 11 && across <= 6.5 - Math.max(0, middle - 5) * 0.4;
          const dot = (step - 12) * (step - 12) + across * across < 9;
          const holeTop = along - step + 9; // 이 칸의 구멍이 차지하는 구간: holeTop ~ holeTop + 34
          const joined = scene.joints.some((y) => holeTop < y + scene.rim && holeTop + 34 > y);
          if (!joined && along > 8 && along < alongLength - 8 && (big || dot)) fill = hole;
        }

        if (showBoltholes) {
          // 판 고정 구멍: 좌우 2열, joints 가 각 줄의 높이 (rackScene 참고. 크기는 그림용 값)
          const along = (face.alongU ? u : v) * alongLength;
          // 귀는 기둥 안쪽 구멍 열 위에 걸치므로 가운데 한 열 (기둥 구멍과 같은 높이)
          const offset = face.finish === "earholes" ? 0 : acrossLength * 0.25;
          const across = Math.abs((face.alongU ? v : u) - 0.5) * acrossLength - offset;
          // 정면 구멍은 옆면보다 크게 (사업주 요청 2026-12-07). 그림이 작아도 최소 1px
          const r = Math.max(Math.min(4, acrossLength * 0.14), 1 / scale);
          if (scene.joints.some((c) => (along - c) ** 2 + across ** 2 < r * r)) fill = hole;
        }

        if (showHoles) {
          // 랙 기둥 옆면: 가운데 한 줄로 내려오는 구멍 (사업주 확인 2026-12-07). 간격·크기는 그림용 값 (GPT 작성)
          const along = (face.alongU ? u : v) * alongLength;
          const across = (face.alongU ? v : u) * acrossLength;

          const pitch = 36; // 그림용 값: 세로 방향 구멍 간격 (측면 참고 사진 기준)
          const firstRow = 12; // 그림용 값: 기둥 위에서 첫 구멍 중심까지의 거리
          const radius = Math.min(4, acrossLength * 0.1); // 그림용 값: 구멍 가로 반폭 (실물 구멍은 웹 폭의 약 20%)
          const straightHalf = 2.5; // 그림용 값: 구멍 세로 직선부의 절반

          const row = firstRow + Math.round((along - firstRow) / pitch) * pitch;
          const dx = Math.abs(across - acrossLength / 2);
          const dy = Math.abs(along - row);

          // 실물은 네모(모서리만 둥근) 구멍
          if (row >= firstRow && row <= alongLength - 9 && dx <= radius && dy <= straightHalf + radius * 0.8) {
            fill = hole;
          }
        }

        if (showSlots || showBolts) {
          const along = (face.alongU ? u : v) * alongLength;
          const across = ((face.alongU ? v : u) - 0.5) * acrossLength;
          let head = false;

          if (showBolts) {
            const firstBolt = scene.ply + scene.rim * 0.5;
            const level = Math.round((along - firstBolt) / scene.spacing);
            const offset = along - firstBolt - level * scene.spacing;
            if (level >= 0 && level < scene.tiers) {
              const distance = offset * offset + across * across;
              if (distance < boltRadius * boltRadius) {
                head = true;
                fill = distance > boltRadius * boltRadius * 0.63 ? boltRim : bolt;
                far = far;
              }
            }
          }

          if (showSlots && !head) {
            const index = Math.floor(along / 50);
            if (index >= 0 && index < slotCount) {
              const end = Math.max(0, Math.abs(along - index * 50 - 25) - (15 - slotRadius));
              if (end * end + across * across < slotRadius * slotRadius) continue;
            }
          }
        }

        depth[pixel] = far;
        const channel = pixel * 4;
        rgba[channel] = fill[0];
        rgba[channel + 1] = fill[1];
        rgba[channel + 2] = fill[2];
        rgba[channel + 3] = 255;
      }
    }
  }
  context.putImageData(image, 0, 0);
}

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

/** 그림 아래의 돌려 보기 안내·사람 비교 버튼·주의 문구 */
function PreviewNotes({ angle, setAngle, person, setPerson }: { angle: number; setAngle: (v: number) => void; person: boolean; setPerson: (next: (on: boolean) => boolean) => void }) {
  return (
    <>
      <p className="text-center text-[14px] font-bold text-navy">그림을 좌우로 끌어 돌려 보세요</p>
      <button
        type="button"
        aria-pressed={person}
        onClick={() => setPerson((on) => !on)}
        className="mx-auto mt-2 flex min-h-11 items-center rounded-[2px] border border-navy bg-white px-4 text-[14px] font-bold text-navy aria-pressed:bg-navy aria-pressed:text-white"
      >
        {person && <span aria-hidden="true" className="mr-1">✓</span>}
        사람 크기 비교
      </button>
      {/* 막대는 키보드로 선택했을 때만 보인다 */}
      <label className="sr-only focus-within:not-sr-only focus-within:flex focus-within:items-center focus-within:gap-3 focus-within:text-[14px] focus-within:font-bold focus-within:text-navy">
        돌려 보기
        <input type="range" min={-180} max={180} value={Math.round(angle)} onChange={(e) => setAngle(Number(e.target.value))} className="min-h-11 flex-1 accent-navy" />
      </label>
      <figcaption className="text-center text-[14px] text-steel-600">
        단위 mm · 예시 그림이며 실물과 다를 수 있습니다
        <span className="mt-2 block px-2 text-[15px] font-bold break-keep text-ink">설치할 곳의 치수를 그대로 알려 주세요. 설치에 필요한 여유는 상담하면서 맞춰 드립니다.</span>
      </figcaption>
    </>
  );
}

function ShelfPreview({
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

  return (
    <figure className="bg-steel-100 bg-blueprint p-3">
      <div className="relative">
        {solid && <AssemblyCanvas size={size} view={view} yaw={yaw} spec={design.angleSize} color={design.color} product={design.product} board={design.board} />}
        <svg
          viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
          className="relative block h-[22rem] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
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
      <PreviewNotes angle={angle} setAngle={setAngle} person={person} setPerson={setPerson} />
    </figure>
  );
}
