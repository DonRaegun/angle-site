import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getQuote, photoUrls, toQuote } from "@/lib/admin";
import { canDelete } from "@/lib/adminStatus";
import { buildQuoteEmail, itemLine } from "@/lib/quoteEmail";
import { formatPhone } from "@/lib/quote";
import { removeQuote } from "../actions";
import { Inbox, inboxParams, inboxQuery } from "../Inbox";
import { MarkRead } from "../MarkRead";
import { Opening } from "../Opening";
import { Skeleton } from "../Skeleton";
import { ReplyDraft } from "../ReplyDraft";
import { StatusBadge } from "../StatusBadge";
import { StatusButtons } from "../StatusButtons";
import { SubmitButton } from "../SubmitButton";

export const metadata: Metadata = { title: "문의 내용", robots: { index: false, follow: false } };
export const instant = false;

export default function QuoteDetailPage({ params, searchParams }: PageProps<"/admin/[no]">) {
  return (
    <div className="px-4 py-4 sm:px-6 lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start lg:gap-6 lg:py-5">
      <div className="hidden min-w-0 lg:block">
        <Suspense fallback={<Skeleton />}>
          <List params={params} searchParams={searchParams} />
        </Suspense>
      </div>
      <div className="min-w-0">
        <Suspense fallback={<span className="inline-block min-h-11 lg:hidden" />}>
          <Back searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<Skeleton />}>
          <Detail params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function List({ params, searchParams }: PageProps<"/admin/[no]">) {
  return <Inbox params={inboxParams(await searchParams)} selected={(await params).no} />;
}

async function Back({ searchParams }: Pick<PageProps<"/admin/[no]">, "searchParams">) {
  return <Link href={`/admin${inboxQuery(inboxParams(await searchParams))}`} className="inline-flex min-h-11 items-center font-bold text-navy underline lg:hidden">← 문의 목록<Opening /></Link>;
}

async function Detail({ params }: Pick<PageProps<"/admin/[no]">, "params">) {
  const row = await getQuote((await params).no); // 로그인 확인은 getQuote 안에서
  if (!row) notFound();
  const q = toQuote(row);
  // 알림 메일의 "이름: 값" 줄만 쓴다 (제품과 남긴 말씀은 따로 보여 준다)
  const info = buildQuoteEmail({ ...q, items: [], message: "" }, row.request_no, row.photo_paths.length).text.split("\n").slice(1);
  const photos = await photoUrls(row.photo_paths);
  const card = "mt-3 rounded-xl border border-line bg-white p-4 break-words";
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

      {/* 넓은 PC: 왼쪽은 읽는 곳, 오른쪽은 답하는 곳 */}
      <div className="xl:grid xl:grid-cols-2 xl:items-start xl:gap-4">
      <div className="min-w-0">
      {(q.message || photos.length > 0) && (
        <section className={card}>
          <h2 className={heading}>남긴 말씀</h2>
          {q.message && <p className="mt-2 whitespace-pre-wrap text-lg">{q.message}</p>}
          {photos.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {photos.map((url, i) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- 10분짜리 비공개 주소 */}
                    <img src={url} alt={`첨부 사진 ${i + 1}`} className="aspect-square w-full rounded-lg border border-line object-cover" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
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
      <section className={card}>
        <h2 className={heading}>고객·설치 정보</h2>
        <ul className="mt-2 grid gap-1">
          {info.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
      <section className={card}>
        <h2 className={heading}>지금 어디까지 했나요?</h2>
        <StatusButtons no={row.request_no} status={row.status} />
      </section>
      </div>
      <div className="min-w-0">
      <ReplyDraft key={row.request_no} no={row.request_no} status={row.status} name={row.name} phone={row.phone} email={row.email} />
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
