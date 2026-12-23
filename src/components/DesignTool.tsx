"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui";
import { assemblyAngle, boards, hasBoard, products, specSizes } from "@/content/products";
import { bayText, snapDesign, drawingSize, CART_KEY, groupDesigns, limitDesign, missingSizes, quoteHref, suggestedBays, tooSmall, MIN_MM, type Design } from "@/lib/design";
import { ShelfDrawing } from "./ShelfDrawing";
import { layouts, MAX_ITEMS } from "@/lib/quote";
import { isSample, PreviewNotes, ShelfPreview } from "./design/ShelfPreview";

const field = "max-lg:scroll-mt-[21rem] block min-h-12 w-full rounded-[2px] border border-steel-300 bg-white px-3 text-base focus:border-navy focus:outline-2 focus:outline-navy/30 aria-[invalid=true]:border-accent";
const sizes = [
  ["width", "가로", 1200],
  ["depth", "깊이", 450],
  ["height", "높이", 1800],
  ["tiers", "단수 (선반 개수)", 4],
] as const;
type Unit = "mm" | "cm";
/** 저장은 늘 mm. cm로 보여 줄 때만 10으로 나눈다 */
const showCm = (mmValue: string) => {
  const n = Number(mmValue.replace(/[,\s]/g, ""));
  return mmValue && Number.isFinite(n) ? String(n / 10) : mmValue;
};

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

/** 제품 상세에서 넘어온 ?product= 를 읽어 그 제품을 미리 골라 둔다 (견적 양식과 같은 방식) */
export function DesignToolFromParams() {
  const product = useSearchParams().get("product") ?? "";
  return <DesignTool initialProduct={products.some((p) => p.slug === product) ? product : ""} />;
}

export function DesignTool({ initialProduct = "" }: { initialProduct?: string }) {
  // 치수를 지웠다 다시 넣어도 돌린 각도와 사람 비교가 유지되도록 여기에 둔다
  const [angle, setAngle] = useState(-30);
  const [person, setPerson] = useState(false);
  const [cart, saveCart] = useCart();
  // 담기를 눌렀는데 치수가 비어 있었는지 (채우면 안내가 사라진다)
  const [tried, setTried] = useState(false);
  // cm로 적는 동안 "12."처럼 쓰다 만 글자가 사라지지 않게 칸별로 적은 그대로를 둔다
  const [unit, setUnit] = useState<Unit>("mm");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const sizeRef = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<Design>({
    product: initialProduct, layout: "single", bays: "", width: "", depth: "",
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
  const smallName = smallKey && { width: "가로", depth: "깊이", height: "높이" }[smallKey];
  const smallText = smallKey && (unit === "cm"
    ? `${smallName}는 ${MIN_MM[smallKey] / 10}cm 이상 적어 주세요.`
    : `mm 단위입니다. ${smallName}는 ${MIN_MM[smallKey]} 이상 적어 주세요. (120cm는 1200)`);
  // cm 칸에 적은 글자를 mm 값으로 바꿔 저장 (숫자와 소수점 한 자리만 받는다)
  const typeCm = (k: "width" | "depth" | "height", text: string) => {
    if (!/^\d*\.?\d?$/.test(text)) return;
    setDraft((p) => ({ ...p, [k]: text }));
    set(k, text === "" || text === "." ? "" : String(Math.round(Number(text) * 10)));
  };
  const pickUnit = (u: Unit) => {
    setUnit(u);
    setDraft({});
  };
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
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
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
        <div role="group" aria-label="치수 단위" className="flex items-center gap-2">
          <span className="mr-auto font-bold">크기</span>
          {(["mm", "cm"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              onClick={() => pickUnit(u)}
              className="min-h-11 min-w-14 rounded-[2px] border border-navy bg-white px-3 text-[15px] font-bold text-navy aria-pressed:bg-navy aria-pressed:text-white"
            >
              {u}
            </button>
          ))}
        </div>
        <div ref={sizeRef} className="grid grid-cols-2 gap-3">
          {sizes.map(([k, label, example]) => (
            <label key={k} className="grid content-start gap-1 text-base font-bold">
              {k === "tiers" ? label : `${k === "width" && d.layout === "connected" ? "전체 가로" : label} (${unit})`}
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
                    <option key={s} value={s}>{unit === "cm" ? s / 10 : s}</option>
                  ))}
                </select>
              ) : k === "tiers" || unit === "mm" ? (
                <input data-size={k} aria-describedby={k === "tiers" ? "tiers-hint" : undefined} aria-required="true" aria-invalid={missing.includes(k)} inputMode="numeric" placeholder={`예: ${example}`} value={d[k]} onChange={(e) => set(k, e.target.value)} className={field} />
              ) : (
                <input
                  data-size={k}
                  aria-required="true"
                  aria-invalid={missing.includes(k)}
                  inputMode="decimal"
                  placeholder={`예: ${example / 10}`}
                  value={draft[k] ?? showCm(d[k])}
                  onChange={(e) => typeCm(k, e.target.value)}
                  onBlur={() => setDraft((p) => Object.fromEntries(Object.entries(p).filter(([key]) => key !== k)))}
                  className={field}
                />
              )}
              {k === "tiers" && <span id="tiers-hint" className="text-[15px] font-normal text-muted">4단이면 선반 4개입니다.</span>}
            </label>
          ))}
        </div>
        {/* 규격·색상·선반판은 안 골라도 그림이 나오므로 치수 아래에 둔다 (필수 칸이 먼저 보이게) */}
        {(d.product === "assembly-angle" || hasBoard(d.product)) && (
          <fieldset className="grid gap-3">
            <legend className="mb-1 font-bold">선택 사항 <span className="font-normal text-muted">(안 골라도 됩니다)</span></legend>
            {d.product === "assembly-angle" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 font-bold">
                  규격
                  <select value={d.angleSize} onChange={(e) => set("angleSize", e.target.value)} className={field}>
                    <option value="">상담 후 결정</option>
                    {assemblyAngle.sizes.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 font-bold">
                  색상
                  <select value={d.color} onChange={(e) => set("color", e.target.value)} className={field}>
                    <option value="">상담 후 결정</option>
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
                  <option value="">상담 후 결정</option>
                  {boards.map((b) => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              </label>
            )}
          </fieldset>
        )}
        {/* 칸 크기와 맞춤 안내는 여기 한 곳에만 */}
        <div aria-live="polite" className="grid gap-1 border-l-4 border-navy bg-paper px-4 py-3 empty:hidden">
          {spans && (
            <>
              <p className="font-bold text-navy">{spans.split(" = ")[1]}</p>
              <p>{spans.split(" = ")[0]}</p>
            </>
          )}
          {snapped && !smallKey && (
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

      <div className="grid min-w-0 gap-4 max-lg:contents">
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
          <div className="relative bg-steel-100 bg-blueprint p-3 max-lg:contents">
            {/* 치수 위치를 알려 주는 그림은 상자 전체의 한가운데. 아래 자리잡기는 높이만 맡는다 */}
            {/* 그림이 나오기 전에는 고정하지 않는다 (빈 안내가 화면 위를 차지하고 입력칸을 가림) */}
            <div className="relative lg:contents max-lg:order-first max-lg:bg-steel-100 max-lg:bg-blueprint">
              <div className="h-[16.75rem] lg:h-[22rem]" />
              <div className="absolute inset-0 flex items-center justify-center gap-3 px-3 text-center lg:flex-col lg:gap-4 lg:px-6">
                <ShelfDrawing className="max-w-[15rem] max-lg:w-[9.5rem] max-lg:shrink-0 max-lg:[&_text]:text-[30px]" />
                <p className="break-keep font-bold text-steel-600 max-lg:text-[15px]">
                  {smallText ?? "치수를 입력하면 내 선반을 입체로 볼 수 있습니다."}
                </p>
              </div>
            </div>
            <div className="invisible max-lg:hidden" aria-hidden="true" inert>
              <PreviewNotes angle={angle} setAngle={setAngle} person={person} setPerson={setPerson} sample={isSample(d)} />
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
                        <span className="text-base">
                          {i + 1}. {describe(item)}
                          {count > 1 && <b className="text-navy"> × {count}개</b>}
                        </span>
                        <button
                          type="button"
                          aria-label={`${i + 1}번 선반 삭제`}
                          onClick={() => saveCart(cart.filter((c) => JSON.stringify(c) !== JSON.stringify(item)))}
                          className="min-h-11 shrink-0 px-2 text-base font-bold text-muted underline hover:text-accent"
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
