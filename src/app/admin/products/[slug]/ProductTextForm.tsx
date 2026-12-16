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
  const [preview, setPreview] = useState(false); // 좁은 화면에서만 쓰는 펼침
  const setRow = (id: number, patch: Partial<Row>) => setRows(rows.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const shownFeatures = features.split("\n").map((l) => l.trim()).filter(Boolean);
  // 저장할 때와 같게: 이름 없는 항목은 빠지고, 내용이 빈 항목은 미확정(상담 시 안내)이 된다
  const previewSections = rows.filter((r) => r.title.trim()).map((r) => ({ title: r.title.trim(), body: r.body.trim() || TBD }));
  const area = "w-full rounded-lg border border-steel-300 bg-white p-3 text-[17px]";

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
        <p className="text-muted">제품 페이지 아래 “구조와 규격” 표에 나옵니다. 내용을 비워 두면 손님에게는 “상담 시 안내”로 보여요.</p>
        {rows.map((r, i) => (
          <details key={r.id} open={r.id >= sections.length || undefined} className="group rounded-xl border border-steel-300 bg-white open:border-navy">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-2 px-3 [&::-webkit-details-marker]:hidden">
              <b className="min-w-0 break-words">{r.title.trim() || `항목 ${i + 1}`}</b>
              <span className="shrink-0 text-[15px] text-muted group-open:hidden">{r.body.trim() ? "고치기" : "상담 시 안내"} ▾</span>
              <span className="hidden shrink-0 text-[15px] text-muted group-open:inline">접기 ▴</span>
            </summary>
            <div className="grid gap-2 px-3 pb-3">
            <input name="title" maxLength={30} value={r.title} onChange={(e) => setRow(r.id, { title: e.target.value })} placeholder="항목 이름 (예: 앵글 규격)" aria-label={`항목 ${i + 1} 이름`} className={field} />
            {/* 손대지 않은 항목은 화면에서 숨긴 [미확정] 문장까지 원문 그대로 저장한다 */}
            <input type="hidden" name="body" value={r.body === r.shown ? r.raw : r.body} />
            <textarea maxLength={600} rows={3} value={r.body} onChange={(e) => setRow(r.id, { body: e.target.value })} placeholder="내용 (비워 두면 상담 시 안내로 표시)" aria-label={`항목 ${i + 1} 내용`} className={area} />
            <button type="button" onClick={() => confirm("이 항목을 지울까요?") && setRows(rows.filter((x) => x.id !== r.id))} className="min-h-11 justify-self-end rounded-lg border border-accent px-4 font-bold text-accent">이 항목 지우기</button>
            </div>
          </details>
        ))}
        {rows.length < MAX_SECTIONS && (
          <button type="button" onClick={() => { setRows([...rows, { id: next, title: "", body: "" }]); setNext(next + 1); }} className={`${btnGhost} border-2 border-dashed bg-steel-50`}>＋ 항목 추가</button>
        )}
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
