"use client";

import { useState } from "react";
import { business } from "@/content/business";
import { formatPhone } from "@/lib/quote";
import { changeStatus } from "./actions";
import { SubmitButton } from "./SubmitButton";

const won = (v: string) => Number(v.replace(/\D/g, ""));
const field = "min-h-12 w-full rounded-[2px] border border-steel-300 bg-white px-3";
const button = "inline-flex min-h-12 items-center justify-center rounded border border-navy px-4 font-bold text-navy";

/** 견적 답장 작성. 사이트가 보내지 않고, 복사하거나 문자·메일 앱을 열어 사장님이 직접 보낸다 */
export function ReplyDraft({ no, status, name, phone, email }: { no: string; status: string; name: string; phone: string; email: string }) {
  const [used, setUsed] = useState(false); // 복사하거나 문자·메일 앱을 연 뒤
  const [item, setItem] = useState("");
  const [make, setMake] = useState("");
  const [install, setInstall] = useState("");
  const [copied, setCopied] = useState("");
  const total = won(make) + won(install);
  const line = (label: string, v: number) => (v ? `${label} ${v.toLocaleString("ko-KR")}원` : "");
  const text = [
    `[${business.name} 견적] ${name} 님`,
    item.trim(),
    line("제작", won(make)),
    line("설치", won(install)),
    line("합계", total),
    `문의 ${business.phoneDisplay}`,
  ]
    .filter(Boolean)
    .join("\n");

  const copy = async (value: string, what: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(`${what} 복사했습니다.`);
    } catch {
      setCopied("복사가 되지 않아, 글을 직접 선택해 복사해 주세요.");
    }
  };

  return (
    <section className="mt-3 grid gap-3 rounded border border-line bg-white p-4">
      <h2 className="text-[17px] font-extrabold">견적 답장</h2>
      <label className="grid gap-1 font-bold">
        품목·크기
        <textarea value={item} onChange={(e) => setItem(e.target.value)} rows={3} placeholder="조립식앵글 1200×450×1800, 4단 1개" className={`${field} py-2`} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1 font-bold">
          제작 금액 (원)
          <input inputMode="numeric" value={make} onChange={(e) => setMake(e.target.value)} className={field} />
        </label>
        <label className="grid gap-1 font-bold">
          설치 금액 (원)
          <input inputMode="numeric" value={install} onChange={(e) => setInstall(e.target.value)} className={field} />
        </label>
      </div>
      <div className="rounded-xl border border-line bg-paper p-4">
        <h3 className="font-bold">손님이 받는 문자</h3>
        <p aria-label="보낼 내용" className="mt-1 break-words whitespace-pre-wrap">{text}</p>
      </div>
      <a href={`sms:${phone}?body=${encodeURIComponent(text)}`} onClick={() => setUsed(true)} className="inline-flex min-h-14 items-center justify-center rounded-xl bg-accent px-4 text-lg font-bold text-white">문자로 견적 보내기</a>
      <p className="-mt-1 text-center text-sm text-muted">문자 앱이 열립니다. 확인하고 전송을 눌러 주세요.</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => { setUsed(true); void copy(text, "견적 내용을"); }} className={button}>내용 복사</button>
        <button type="button" onClick={() => copy(formatPhone(phone), "받는 번호를")} className={button}>번호 복사</button>
        {email && (
          <a href={`mailto:${email}?subject=${encodeURIComponent(`[${business.name}] 견적 안내`)}&body=${encodeURIComponent(text)}`} onClick={() => setUsed(true)} className={button}>
            메일 앱 열기
          </a>
        )}
      </div>
      <p aria-live="polite" className="font-bold text-navy">{copied}</p>
      {used && status !== "sent" && (
        <form action={changeStatus} className="grid gap-1">
          <input type="hidden" name="no" value={no} />
          <input type="hidden" name="status" value="sent" />
          <p>보내셨으면 눌러 주세요.</p>
          <SubmitButton className="min-h-12 rounded bg-navy px-4 font-bold text-white">견적 보냄으로 표시</SubmitButton>
        </form>
      )}
    </section>
  );
}
