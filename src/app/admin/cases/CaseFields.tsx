"use client";

import { useState } from "react";
import { purposes } from "@/content/cases";
import { products } from "@/content/products";

const field = "min-h-13 rounded-[2px] border border-steel-300 bg-white px-3";
export type CaseDefaults = { product: string; kind: string; purpose: string; title: string; region: string; work: string };

/** 올리기·수정 화면이 함께 쓰는 입력칸 (사진 제외) */
export function CaseFields({ defaults }: { defaults?: CaseDefaults }) {
  const [product, setProduct] = useState(defaults?.product ?? "");
  return (
    <>
      <label className="grid gap-1 font-bold">
        제품 종류
        <select name="product" required value={product} onChange={(e) => setProduct(e.target.value)} className={field}>
          <option value="">고르기</option>
          {products.map((p) => (
            <option key={p.slug} value={p.slug}>{p.name}</option>
          ))}
          <option value="other">그 밖의 제품 (직접 적기)</option>
        </select>
      </label>
      {product === "other" && (
        <label className="grid gap-1 font-bold">
          제품 이름
          <input name="kind" required maxLength={20} defaultValue={defaults?.kind} placeholder="예: 파레트랙" className={field} />
        </label>
      )}

      <label className="grid gap-1 font-bold">
        설치 장소
        <select name="purpose" required defaultValue={defaults?.purpose ?? ""} className={field}>
          <option value="">고르기</option>
          {purposes.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 font-bold">
        제목 <span className="font-normal text-muted">(비워 두면 “창고 중량랙 설치”처럼 자동으로 만들어요)</span>
        <input name="title" maxLength={60} defaultValue={defaults?.title} className={field} />
      </label>
      <label className="grid gap-1 font-bold">
        지역 <span className="font-normal text-muted">(선택)</span>
        <input name="region" maxLength={30} defaultValue={defaults?.region} placeholder="예: 인천 서구" className={field} />
      </label>
      <label className="grid gap-1 font-bold">
        작업 내용 <span className="font-normal text-muted">(선택)</span>
        <textarea name="work" maxLength={500} rows={3} defaultValue={defaults?.work} className="rounded-[2px] border border-steel-300 bg-white p-3" />
      </label>
    </>
  );
}
