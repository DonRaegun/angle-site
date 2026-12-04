import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getQuote, photoUrls, toQuote } from "@/lib/admin";
import { statuses, statusLabels } from "@/lib/adminStatus";
import { buildQuoteEmail } from "@/lib/quoteEmail";
import { changeStatus } from "../actions";
import { MarkRead } from "../MarkRead";
import { ReplyDraft } from "../ReplyDraft";

export const metadata: Metadata = { title: "문의 내용", robots: { index: false, follow: false } };
export const instant = false;

export default function QuoteDetailPage({ params }: PageProps<"/admin/[no]">) {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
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
  // 알림 메일과 같은 정리 (첫 안내 두 줄은 뺀다)
  const summary = buildQuoteEmail(q, row.request_no, row.photo_paths.length).text.split("\n").slice(1).join("\n");
  const photos = await photoUrls(row.photo_paths);
  return (
    <>
      <h1 className="mt-2 text-2xl font-extrabold">{row.name} 님 문의</h1>
      <a href={`tel:${row.phone}`} className="mt-4 inline-flex min-h-12 items-center rounded bg-navy px-6 font-bold text-white">전화 걸기</a>

      <h2 className="mt-8 font-extrabold">처리 상태</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {statuses.filter((s) => s !== "new").map((s) => (
          <form key={s} action={changeStatus}>
            <input type="hidden" name="no" value={row.request_no} />
            <input type="hidden" name="status" value={s} />
            <button aria-pressed={row.status === s} className="min-h-11 rounded border border-navy px-4 font-bold text-navy aria-pressed:bg-navy aria-pressed:text-white">
              {statusLabels[s]}
            </button>
          </form>
        ))}
      </div>

      <h2 className="mt-8 font-extrabold">문의 내용</h2>
      <p className="mt-2 border border-line bg-paper p-4 break-words whitespace-pre-wrap">{summary}</p>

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

      <ReplyDraft key={row.request_no} no={row.request_no} status={row.status} name={row.name} phone={row.phone} email={row.email} />
      {row.status === "new" && <MarkRead no={row.request_no} />}
    </>
  );
}
