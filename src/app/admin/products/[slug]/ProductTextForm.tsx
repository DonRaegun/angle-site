"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { MAX_SECTIONS } from "@/lib/productText";
import { btnGhost, btnPrimary, card, field } from "../../ui";
import { saveProductText, type ProductPhotoState } from "../actions";

type Row = { id: number; title: string; body: string };

export function ProductTextForm({ slug, name, summary: summary0, features: features0, sections }: { slug: string; name: string; summary: string; features: string[]; sections: { title: string; body: string }[] }) {
  const [state, formAction, pending] = useActionState<ProductPhotoState, FormData>(saveProductText.bind(null, slug), { status: "idle" });
  const [rows, setRows] = useState<Row[]>(sections.map((s, id) => ({ id, ...s })));
  const [next, setNext] = useState(sections.length);
  const [summary, setSummary] = useState(summary0);
  const [features, setFeatures] = useState(features0.join("\n"));
  const setRow = (id: number, patch: Partial<Row>) => setRows(rows.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const shownFeatures = features.split("\n").map((l) => l.trim()).filter(Boolean);
  const shownRows = rows.filter((r) => r.title.trim() && r.body.trim() && !r.body.includes("[미확정]"));
  const area = "w-full rounded-lg border border-steel-300 bg-white p-3 text-[17px]";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
    <form action={formAction} className="grid gap-4">
      <div className={`${card} grid gap-4`}>
        <label className="grid gap-1 font-bold">
          ① 한 줄 소개 <span className="font-normal text-muted">(제품 목록과 제품 페이지 위쪽에 나와요)</span>
          <textarea name="summary" required maxLength={200} rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className={area} />
        </label>
        <label className="grid gap-1 font-bold">
          ② 특징 <span className="font-normal text-muted">(한 줄에 하나씩, 최대 8줄)</span>
          <textarea name="features" rows={4} value={features} onChange={(e) => setFeatures(e.target.value)} className={area} />
        </label>
      </div>

      <div className={`${card} grid gap-3`}>
        <h2 className="text-[19px] font-extrabold">③ 상세 항목</h2>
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

    <aside aria-label="손님 화면 미리보기" className="grid gap-3 rounded-lg border border-line bg-paper p-4 lg:sticky lg:top-4">
      <p className="font-bold text-muted">손님에게 이렇게 보여요 <span className="font-normal">(저장 전 미리보기)</span></p>
      <div className="grid gap-2 rounded bg-white p-4">
        <p className="text-[22px] font-extrabold">{name}</p>
        <p className="rounded bg-steel-100 px-2 py-1 text-[17px] text-muted"><b className="text-navy">① </b>{summary || "한 줄 소개를 적어 주세요"}</p>
        <ul className="grid gap-1 rounded bg-steel-100 px-2 py-2 font-bold">
          {shownFeatures.length ? shownFeatures.map((l, i) => <li key={i}><span className="text-navy">② </span>{l}</li>) : <li className="font-normal text-muted">② 특징이 없으면 이 자리는 비어 있어요</li>}
        </ul>
      </div>
      <div className="rounded bg-white p-4">
        <p className="mb-2 text-[13px] font-bold text-muted">제품 페이지 아래 · 구조와 규격</p>
        {shownRows.length ? (
          <dl className="border-t-2 border-navy">
            {shownRows.map((r) => (
              <div key={r.id} className="grid grid-cols-[6.5rem_1fr] border-b border-line">
                <dt className="bg-paper px-2 py-2 font-bold text-navy"><span>③ </span>{r.title}</dt>
                <dd className="px-2 py-2">{r.body}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-muted">③ 내용이 있는 항목이 없어요</p>
        )}
        <p className="mt-2 text-[13px] text-muted">내용을 비운 항목은 표에서 빠지고 “상담 시 안내” 문장에 이름만 들어가요.</p>
      </div>
    </aside>
    </div>
  );
}
