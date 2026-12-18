"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ProductBody } from "@/components/ProductBody";
import { TBD } from "@/content/business";
import { MAX_SECTIONS } from "@/lib/productText";
import type { SiteProduct } from "@/lib/siteProducts";
import { btnGhost, btnPrimary, card, field, saveBar } from "../../ui";
import { saveProductText, type ProductPhotoState } from "../actions";

type Row = { id: number; title: string; body: string; raw?: string; shown?: string };

export function ProductTextForm({ slug, product, summary: summary0, features: features0, sections }: { slug: string; product: Pick<SiteProduct, "slug" | "name" | "image" | "zones">; summary: string; features: string[]; sections: { title: string; body: string; raw: string }[] }) {
  const [state, formAction, pending] = useActionState<ProductPhotoState, FormData>(saveProductText.bind(null, slug), { status: "idle" });
  const [rows, setRows] = useState<Row[]>(sections.map((s, id) => ({ id, ...s, shown: s.body })));
  const [next, setNext] = useState(sections.length);
  const [summary, setSummary] = useState(summary0);
  const [features, setFeatures] = useState(features0.join("\n"));
  const [openChip, setOpenChip] = useState<number | null>(null); // 펼친 칩 하나
  const [preview, setPreview] = useState(false); // 좁은 화면에서만 쓰는 펼침
  const setRow = (id: number, patch: Partial<Row>) => setRows(rows.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const shownFeatures = features.split("\n").map((l) => l.trim()).filter(Boolean);
  // 저장할 때와 같게: 이름 없는 항목은 빠지고, 내용이 빈 항목은 미확정(상담 시 안내)이 된다
  const previewSections = rows.filter((r) => r.title.trim()).map((r) => ({ title: r.title.trim(), body: r.body.trim() || TBD }));
  const area = "w-full rounded-lg border border-steel-300 bg-white p-3 text-[17px]";

  // 불러온 때 내용이 있던 항목은 표, 없던 항목(새로 추가한 것 포함)은 안내 문장
  const [tableIds] = useState(() => new Set(sections.flatMap((x, id) => (x.body.trim() ? [id] : []))));
  const groups = [
    { name: "표에 표시", table: true, rows: rows.filter((r) => tableIds.has(r.id)), empty: "아직 없어요. 아래 항목에 내용을 적고 저장하면 여기로 올라와요." },
    { name: "안내 문장에 포함", table: false, rows: rows.filter((r) => !tableIds.has(r.id)), empty: "모든 항목이 표에 표시돼요." },
  ];
  const emptyTitles = rows.filter((r) => r.title.trim() && !r.body.trim()).map((r) => r.title.trim());
  const noteText = `${emptyTitles.length ? `${emptyTitles.join(", ")} 등 ` : ""}세부 규격은 상담 시 안내해 드립니다. 궁금한 점은 전화로 문의해 주세요.`;
  const renderFields = (r: Row, i: number, status: string) => (
    <div className="grid gap-2 px-3 pb-3">
      {status && <p className="text-[15px] font-bold text-navy">{status}</p>}
      <input name="title" maxLength={30} value={r.title} onChange={(e) => setRow(r.id, { title: e.target.value })} placeholder="항목 이름 (예: 앵글 규격)" aria-label={`항목 ${i + 1} 이름`} className={field} />
      {/* 손대지 않은 항목은 화면에서 숨긴 [미확정] 문장까지 원문 그대로 저장한다 */}
      <input type="hidden" name="body" value={r.body === r.shown ? r.raw : r.body} />
      <textarea maxLength={600} rows={3} value={r.body} onChange={(e) => setRow(r.id, { body: e.target.value })} placeholder="내용 (비워 두면 안내 문장에 이름만 들어가요)" aria-label={`항목 ${i + 1} 내용`} className={area} />
      <button type="button" onClick={() => confirm("이 항목을 지울까요?") && setRows(rows.filter((x) => x.id !== r.id))} className="min-h-11 justify-self-end rounded-lg border border-accent px-4 font-bold text-accent">이 항목 지우기</button>
    </div>
  );
  const renderRow = (r: Row, table: boolean) => {
    const i = rows.findIndex((x) => x.id === r.id);
    const filled = Boolean(r.body.trim());
    // 저장 전에는 제자리에 두고, 저장하면 옮겨질 때만 글자로 알린다
    const status = table === filled ? "" : filled ? "저장하면 표에 올라가요" : "저장하면 문장으로 옮겨져요";
    const text = r.body.trim();
    // 묶음 제목과 같은 말은 반복하지 않고, 표 항목은 내용 앞부분만 보여 준다
    const sub = status || (table ? `${text.slice(0, 20)}${text.length > 20 ? "…" : ""}` : "");
    return (
      <details key={r.id} className="group rounded-xl border border-steel-300 bg-white open:border-navy">
        <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-2 px-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <b className="block break-words">{r.title.trim() || `항목 ${i + 1}`}</b>
            {sub && <span className={`block text-[15px] group-open:hidden ${status ? "font-bold text-navy" : "text-muted"}`}>{sub}</span>}
          </span>
          <span className="shrink-0 text-[15px] text-muted group-open:hidden">고치기 ▾</span>
          <span className="hidden shrink-0 text-[15px] text-muted group-open:inline">접기 ▴</span>
        </summary>
        {renderFields(r, i, status)}
      </details>
    );
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_480px] xl:items-start xl:gap-6">
    <form action={formAction} className="grid gap-4">
      <div className={`${card} grid gap-4`}>
        <label className="grid gap-1 font-bold">
          한 줄 소개 <span className="font-normal text-muted">(제품 목록과 제품 페이지 위쪽에 나와요)</span>
          <textarea name="summary" required maxLength={200} rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className={area} />
        </label>
        <label className="grid gap-1 font-bold">
          특징 <span className="font-normal text-muted">(한 줄에 하나씩, 최대 8줄)</span>
          <textarea name="features" rows={4} value={features} onChange={(e) => setFeatures(e.target.value)} className={area} />
        </label>
      </div>

      <div className={`${card} grid gap-3`}>
        <h2 className="text-[19px] font-extrabold">상세 항목</h2>
        <p className="text-muted">내용을 적은 항목은 표에 한 줄로 표시돼요. 비워 둔 항목 이름은 표 아래 안내 문장에 모여요.</p>
        {/* 묶음은 불러온 때(저장된 상태) 기준이라 입력 중에는 항목이 움직이지 않는다. 저장하면 목록으로 돌아가고, 다시 열면 새 묶음으로 보인다 */}
        {groups.map((g) => (
          <div key={g.name} className="grid gap-3">
            <h3 className="mt-2 flex items-baseline justify-between border-b border-line pb-1 text-[17px] font-extrabold text-navy">
              {g.name} <span className="text-[15px] font-bold text-muted">{g.rows.length}개</span>
            </h3>
            {g.rows.length === 0 && <p className="text-[15px] text-muted">{g.empty}</p>}
            {g.table ? (
              g.rows.map((r) => renderRow(r, true))
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {g.rows.map((r) => {
                    const on = openChip === r.id;
                    const name = r.title.trim() || "새 항목";
                    return (
                      <button key={r.id} type="button" aria-expanded={on} onClick={() => setOpenChip(on ? null : r.id)} className={`min-h-11 rounded-full border px-4 font-bold ${on ? "border-navy bg-navy text-white" : "border-steel-300 bg-white text-navy"}`}>
                        {on ? `${name} · 편집 중` : r.body.trim() ? `✓ ${name}` : `＋ ${name}`}
                      </button>
                    );
                  })}
                </div>
                {/* 닫힌 칸도 숨기기만 해서 저장할 때 함께 보낸다 */}
                {g.rows.map((r) => (
                  <div key={r.id} hidden={openChip !== r.id} className="rounded-xl border border-navy bg-white pt-3">
                    {renderFields(r, rows.findIndex((x) => x.id === r.id), r.body.trim() ? "저장하면 표에 올라가요" : "")}
                  </div>
                ))}
              </>
            )}
          </div>
        ))}
        {rows.length < MAX_SECTIONS && (
          <button type="button" onClick={() => { setRows([...rows, { id: next, title: "", body: "" }]); setOpenChip(next); setNext(next + 1); }} className={`${btnGhost} border-2 border-dashed bg-steel-50`}>＋ 항목 추가</button>
        )}
        <details className="rounded-xl bg-paper px-3 py-2">
          <summary className="min-h-11 cursor-pointer font-bold text-navy">손님에게 보이는 안내 문장 보기</summary>
          <p className="pb-2 text-muted">{noteText}</p>
        </details>
      </div>

      {state.status === "error" && <p role="alert" className="font-bold text-accent">{state.message}</p>}
      <div className={`${saveBar} grid-cols-[auto_1fr] !bg-paper xl:grid-cols-[auto_1fr]`}>
        <Link href={`/admin/products?p=${slug}`} className="inline-flex min-h-14 items-center justify-center px-4 text-muted underline">취소</Link>
        <button disabled={pending} className={btnPrimary}>{pending ? "저장 중…" : "저장하기"}</button>
      </div>
      <button type="button" aria-expanded={preview} onClick={() => setPreview(!preview)} className={`${btnGhost} xl:hidden`}>{preview ? "미리보기 닫기" : "손님 화면 미리보기"}</button>
    </form>


    <section aria-label="손님 화면 미리보기" className={`${preview ? "" : "max-xl:hidden"} min-w-0 overflow-hidden rounded-lg border-2 border-navy bg-white xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto`}>
      <p className="bg-navy px-4 py-2 font-bold text-white">손님에게 이렇게 보여요 <span className="font-normal">(저장 전 미리보기 · 위에서 고치면 바로 바뀌어요)</span></p>
      {/* inert: 미리보기 안의 버튼·링크는 눌리지 않게 */}
      {/* 넓은 화면: 손님 화면 폭(1200px) 그대로 그려서 절반으로 줄여 오른쪽 칸에 맞춘다 */}
      <div inert className="xl:w-[1200px] xl:[zoom:0.4]">
        <ProductBody p={{ ...product, summary, features: shownFeatures, sections: previewSections }} />
      </div>
    </section>
    </div>
  );
}
