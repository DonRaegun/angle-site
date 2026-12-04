import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getQuote, photoUrls, toQuote } from "@/lib/admin";
import { canDelete, statuses, statusLabels } from "@/lib/adminStatus";
import { buildQuoteEmail, itemLine } from "@/lib/quoteEmail";
import { formatPhone } from "@/lib/quote";
import { changeStatus, removeQuote } from "../actions";
import { MarkRead } from "../MarkRead";
import { ReplyDraft } from "../ReplyDraft";
import { StatusBadge } from "../StatusBadge";
import { SubmitButton } from "../SubmitButton";

export const metadata: Metadata = { title: "문의 내용", robots: { index: false, follow: false } };
export const instant = false;

export default function QuoteDetailPage({ params }: PageProps<"/admin/[no]">) {
  return (
    <div data-wide className="mx-auto max-w-[720px] px-4 py-4 sm:px-6 lg:max-w-[1200px]">
      <Link href="/admin" className="inline-flex min-h-11 items-center font-bold text-navy underline">← 문의 목록</Link>
      <Suspense fallback={<p className="mt-4">불러오는 중…</p>}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}

async function Detail({ params }: Pick<PageProps<"/admin/[no]">, "params">) {
  const row = await getQuote((await params).no); // 로그인 확인은 getQuote 안에서
  if (!row) notFound();
  const q = toQuote(row);
  // 알림 메일의 "이름: 값" 줄만 쓴다 (제품과 남긴 말씀은 따로 보여 준다)
  const info = buildQuoteEmail({ ...q, items: [], message: "" }, row.request_no, row.photo_paths.length).text.split("\n").slice(1);
  const photos = await photoUrls(row.photo_paths);
  const card = "mt-3 rounded border border-line bg-white p-4 break-words";
  const heading = "text-[17px] font-extrabold";
  const call = "flex min-h-13 items-center justify-center rounded border border-navy px-6 font-bold";
  const buttons = (
    <>
      <a href={`tel:${row.phone}`} className={`${call} bg-navy text-white`}>전화 걸기</a>
      <a href={`sms:${row.phone}`} className={`${call} bg-white text-navy`}>문자 보내기</a>
    </>
  );
  return (
    <>
      {/* PC: 이름·상태·연락 버튼을 한 줄에 */}
      <div className="lg:flex lg:flex-wrap lg:items-center lg:gap-x-4">
      <h1 className="mt-1 text-2xl font-extrabold">{row.name} 님 문의</h1>
      <p className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={row.status} />
        <span className="text-[17px] font-bold">{formatPhone(row.phone)}</span>
      </p>
      <div className="mt-3 hidden gap-2 sm:flex lg:mt-1 lg:ml-auto">{buttons}</div>
      </div>
      {/* 휴대폰: 화면 아래 고정. 입력 중(키보드 열림)에는 감춘다 */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-white px-4 py-1.5 in-[.keyboard-open]:hidden sm:hidden" style={{ paddingBottom: "calc(0.375rem + env(safe-area-inset-bottom))" }}>
        {buttons}
      </div>

      {/* PC(1024px 이상): 왼쪽은 읽는 곳, 오른쪽은 답하는 곳 */}
      <div className="lg:grid lg:grid-cols-[42fr_58fr] lg:items-start lg:gap-6">
      <div className="min-w-0">
      {q.items.length > 0 && (
        <section className={card}>
          <h2 className={heading}>요청 제품</h2>
          <ol className="mt-2 grid gap-2 font-bold">
            {q.items.map((it, i) => (
              <li key={i}>{i + 1}. {itemLine(it)}</li>
            ))}
          </ol>
        </section>
      )}
      {q.message && (
        <section className={card}>
          <h2 className={heading}>남긴 말씀</h2>
          <p className="mt-2 whitespace-pre-wrap">{q.message}</p>
        </section>
      )}
      <section className={card}>
        <h2 className={heading}>고객·설치 정보</h2>
        <ul className="mt-2 grid gap-1">
          {info.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-3 gap-2">
          {photos.map((url, i) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- 10분짜리 비공개 주소 */}
                <img src={url} alt={`첨부 사진 ${i + 1}`} className="aspect-square w-full border border-line object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}

      </div>
      <div className="min-w-0">
      <ReplyDraft key={row.request_no} no={row.request_no} status={row.status} name={row.name} phone={row.phone} email={row.email} />

      <section className={card}>
        <h2 className={heading}>처리 상태</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {statuses.filter((s) => s !== "new").map((s) => (
            <form key={s} action={changeStatus}>
              <input type="hidden" name="no" value={row.request_no} />
              <input type="hidden" name="status" value={s} />
              <SubmitButton aria-pressed={row.status === s} className="min-h-12 w-full rounded border border-navy font-bold text-navy aria-pressed:bg-navy aria-pressed:text-white">
                {statusLabels[s]}
              </SubmitButton>
            </form>
          ))}
        </div>
      </section>
      {(row.status === "done" || row.status === "canceled") &&
        (canDelete(row.status, row.created_at) ? (
          // 두 번 눌러야 지워진다
          <details className={card}>
            <summary className="min-h-11 cursor-pointer content-center font-bold text-accent">이 문의 삭제</summary>
            <p className="mt-2">문의 내용과 첨부 사진이 완전히 지워지며 되돌릴 수 없습니다. 남길 내용은 먼저 엑셀 파일로 받아 주세요.</p>
            <form action={removeQuote} className="mt-3">
              <input type="hidden" name="no" value={row.request_no} />
              <SubmitButton className="min-h-12 w-full rounded bg-accent font-bold text-white">삭제하기</SubmitButton>
            </form>
          </details>
        ) : (
          <p className="mt-3 text-sm text-muted">삭제는 접수한 다음 날부터 할 수 있습니다.</p>
        ))}
      </div>
      </div>
      {row.status === "new" && <MarkRead no={row.request_no} />}
    </>
  );
}
