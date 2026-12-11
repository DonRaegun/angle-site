"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { MAX_SECTIONS } from "@/lib/productText";
import { btnGhost, btnPrimary, card, field } from "../../ui";
import { saveProductText, type ProductPhotoState } from "../actions";

type Row = { id: number; title: string; body: string };

export function ProductTextForm({ slug, summary, features, sections }: { slug: string; summary: string; features: string[]; sections: { title: string; body: string }[] }) {
  const [state, formAction, pending] = useActionState<ProductPhotoState, FormData>(saveProductText.bind(null, slug), { status: "idle" });
  const [rows, setRows] = useState<Row[]>(sections.map((s, id) => ({ id, ...s })));
  const [next, setNext] = useState(sections.length);
  const area = "w-full rounded-lg border border-steel-300 bg-white p-3 text-[17px]";

  return (
    <form action={formAction} className="grid gap-4">
      <div className={`${card} grid gap-4`}>
        <label className="grid gap-1 font-bold">
          한 줄 소개 <span className="font-normal text-muted">(제품 목록과 제품 페이지 위쪽에 나와요)</span>
          <textarea name="summary" required maxLength={200} rows={3} defaultValue={summary} className={area} />
        </label>
        <label className="grid gap-1 font-bold">
          특징 <span className="font-normal text-muted">(한 줄에 하나씩, 최대 8줄)</span>
          <textarea name="features" rows={4} defaultValue={features.join("\n")} className={area} />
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
            <input name="title" maxLength={30} defaultValue={r.title} placeholder="항목 이름 (예: 앵글 규격)" aria-label={`항목 ${i + 1} 이름`} className={field} />
            <textarea name="body" maxLength={600} rows={3} defaultValue={r.body} placeholder="내용 (비워 두면 상담 시 안내로 표시)" aria-label={`항목 ${i + 1} 내용`} className={area} />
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
  );
}
