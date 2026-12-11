"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ProductBody } from "@/components/ProductBody";
import { TBD } from "@/content/business";
import { MAX_SECTIONS } from "@/lib/productText";
import type { SiteProduct } from "@/lib/siteProducts";
import { btnGhost, btnPrimary, card, field } from "../../ui";
import { saveProductText, type ProductPhotoState } from "../actions";

type Row = { id: number; title: string; body: string };

export function ProductTextForm({ slug, product, summary: summary0, features: features0, sections }: { slug: string; product: Pick<SiteProduct, "slug" | "name" | "image" | "zones">; summary: string; features: string[]; sections: { title: string; body: string }[] }) {
  const [state, formAction, pending] = useActionState<ProductPhotoState, FormData>(saveProductText.bind(null, slug), { status: "idle" });
  const [rows, setRows] = useState<Row[]>(sections.map((s, id) => ({ id, ...s })));
  const [next, setNext] = useState(sections.length);
  const [summary, setSummary] = useState(summary0);
  const [features, setFeatures] = useState(features0.join("\n"));
  const setRow = (id: number, patch: Partial<Row>) => setRows(rows.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const shownFeatures = features.split("\n").map((l) => l.trim()).filter(Boolean);
  // 저장할 때와 같게: 이름 없는 항목은 빠지고, 내용이 빈 항목은 미확정(상담 시 안내)이 된다
  const previewSections = rows.filter((r) => r.title.trim()).map((r) => ({ title: r.title.trim(), body: r.body.trim() || TBD }));
  const area = "w-full rounded-lg border border-steel-300 bg-white p-3 text-[17px]";

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_600px] xl:items-start xl:gap-6">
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
        <p className="text-muted">제품 페이지 아래 “구조와 규격” 표에 나옵니다. 내용을 비워 두면 손님에게는 “상담 시 안내”로 보여요. 문장 안에 [미확정]이 남아 있어도 같은 방식으로 보입니다.</p>
        {rows.map((r, i) => (
          <div key={r.id} className="grid gap-2 rounded-lg border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-muted">항목 {i + 1}</span>
              <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} className="min-h-11 rounded-lg border border-accent px-4 font-bold text-accent">이 항목 지우기</button>
            </div>
            <input name="title" maxLength={30} value={r.title} onChange={(e) => setRow(r.id, { title: e.target.value })} placeholder="항목 이름 (예: 앵글 규격)" aria-label={`항목 ${i + 1} 이름`} className={field} />
            <textarea name="body" maxLength={600} rows={3} value={r.body} onChange={(e) => setRow(r.id, { body: e.target.value })} placeholder="내용 (비워 두면 상담 시 안내로 표시)" aria-label={`항목 ${i + 1} 내용`} className={area} />
          </div>
        ))}
        {rows.length < MAX_SECTIONS && (
          <button type="button" onClick={() => { setRows([...rows, { id: next, title: "", body: "" }]); setNext(next + 1); }} className={`${btnGhost} border-2 border-dashed bg-steel-50`}>＋ 항목 추가</button>
        )}
      </div>

      {state.status === "error" && <p role="alert" className="font-bold text-accent">{state.message}</p>}
      <button disabled={pending} className={btnPrimary}>{pending ? "저장 중…" : "저장하기"}</button>
      <Link href="/admin/products" className="inline-flex min-h-11 items-center justify-center text-muted underline">취소</Link>
    </form>


    <section aria-label="손님 화면 미리보기" className="min-w-0 overflow-hidden rounded-lg border-2 border-navy bg-white xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto">
      <p className="bg-navy px-4 py-2 font-bold text-white">손님에게 이렇게 보여요 <span className="font-normal">(저장 전 미리보기 · 위에서 고치면 바로 바뀌어요)</span></p>
      {/* inert: 미리보기 안의 버튼·링크는 눌리지 않게 */}
      {/* 넓은 화면: 손님 화면 폭(1200px) 그대로 그려서 절반으로 줄여 오른쪽 칸에 맞춘다 */}
      <div inert className="xl:w-[1200px] xl:[zoom:0.5]">
        <ProductBody p={{ ...product, summary, features: shownFeatures, sections: previewSections }} />
      </div>
    </section>
    </div>
  );
}
