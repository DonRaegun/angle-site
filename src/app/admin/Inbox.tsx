import Link from "next/link";
import { business } from "@/content/business";
import { paginate } from "@/content/cases";
import { listQuotes } from "@/lib/admin";
import { age, statuses, views, type Status } from "@/lib/adminStatus";
import { inquiryTypeLabels } from "@/lib/quote";
import { matchesQuote } from "@/lib/quoteSearch";
import { logout } from "./actions";
import { ExcelDownload } from "./ExcelDownload";
import { Opening } from "./Opening";
import { StatusBadge } from "./StatusBadge";
import { btnGhost } from "./ui";

const PER_PAGE = 10;
const when = (iso: string) => new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });

export type InboxParams = { view: string; q: string; page: number };

const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? "";
export const inboxParams = (sp: Record<string, string | string[] | undefined>): InboxParams => ({ view: one(sp.view), q: one(sp.q).trim(), page: Number(one(sp.page)) || 1 });

export function inboxQuery({ view, q, page }: Partial<InboxParams>) {
  const s = new URLSearchParams();
  if (view && view !== "open") s.set("view", view);
  if (q) s.set("q", q);
  if (page && page > 1) s.set("page", String(page));
  return s.size ? `?${s}` : "";
}

/** 문의 목록. 휴대폰은 첫 화면, PC는 문의 상세의 왼쪽 칸에도 같은 목록이 나온다 */
export async function Inbox({ params, selected }: { params: InboxParams; selected?: string }) {
  const all = await listQuotes();
  const current = views.find((v) => v.key === params.view) ?? views[0];
  const view = current.key;
  const found = all.filter((r) => current.has(r.status) && matchesQuote(r, params.q));
  // 처리할 문의: 안 읽음 → 답변 전 → 연락함 → 견적 보냄, 같은 상태에서는 오래 기다린 것부터
  if (view === "open") {
    const rank = (v: string) => statuses.indexOf(v as Status);
    found.sort((a, b) => rank(a.status) - rank(b.status) || a.created_at.localeCompare(b.created_at));
  }
  const { items, page, pages } = paginate(found, params.page, PER_PAGE);
  const here = { view, q: params.q, page };
  const path = selected ? `/admin/${selected}` : "/admin";
  const count = (key: string) => all.filter((r) => views.find((v) => v.key === key)!.has(r.status)).length;
  const unread = count("new");
  // 처리방침의 보유 기간: 자동 삭제가 없어 알려 준다. 완료(거래) 건은 법정 기간 보관이라 뺀다
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - Number(business.retentionMonths));
  const expired = all.filter((r) => r.status !== "done" && new Date(r.created_at) < cutoff).length;
  const seg = (on: boolean) => `flex min-h-12 items-center justify-center gap-1 rounded-lg px-1 text-center text-[15px] font-bold ${on ? "bg-white text-navy shadow-sm" : "text-muted"}`;
  const other = !["open", "closed"].includes(view);
  return (
    <>
      <h2 className="text-[24px] font-extrabold">
        {unread > 0 ? <>안 읽은 문의가 <span className="text-accent">{unread}건</span> 있어요</> : "문의"}
      </h2>
      {expired > 0 && <p className="mt-2 font-bold text-accent">보관 기간({business.retentionMonths}개월)이 지난 문의가 {expired}건 있습니다. 취소로 바꾼 뒤 삭제해 주세요.</p>}
      <nav aria-label="문의 상태" className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-steel-100 p-1">
        <Link href={`${path}${inboxQuery({ q: params.q })}`} aria-current={view === "open" ? "page" : undefined} className={seg(view === "open")}>처리할 문의 {count("open")}</Link>
        <Link href={`${path}${inboxQuery({ view: "closed", q: params.q })}`} aria-current={view === "closed" ? "page" : undefined} className={seg(view === "closed")}>끝난 문의 {count("closed")}</Link>
        {/* key: 고르고 나면 펼친 목록이 닫힌다 */}
        <details key={view} className="relative">
          <summary className={`${seg(other)} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>{other ? current.label : "상태별"} ▾</summary>
          <ul className="absolute right-0 z-10 mt-2 grid w-48 gap-1 rounded-xl border border-line bg-white p-2 shadow-lg">
            {views.filter((v) => !["open", "closed"].includes(v.key)).map((v) => (
              <li key={v.key}>
                <Link href={`${path}${inboxQuery({ view: v.key, q: params.q })}`} aria-current={v.key === view ? "page" : undefined} className={`flex min-h-12 items-center justify-between rounded-lg px-3 font-bold text-navy ${v.key === view ? "bg-steel-100" : "hover:bg-steel-50"}`}>
                  {v.label} <span>{count(v.key)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
      {(all.length > PER_PAGE || params.q) && (
        <form action={path} className="mt-3 flex gap-2">
          {view !== "open" && <input type="hidden" name="view" value={view} />}
          <input key={params.q} type="search" name="q" defaultValue={params.q} placeholder="이름·전화번호로 찾기" aria-label="문의 검색" className="min-h-12 min-w-0 flex-1 rounded-xl border border-steel-300 bg-white px-3" />
          <button className={`${btnGhost} min-h-12 px-4 text-base`}>검색</button>
        </form>
      )}
      {params.q && (
        <p className="mt-3 text-muted">
          “{params.q}” 검색 결과 {found.length}건
          <Link href={`${path}${inboxQuery({ view })}`} className="ml-3 inline-flex min-h-11 items-center font-bold text-navy underline">검색 지우기</Link>
        </p>
      )}
      {found.length === 0 && !params.q && (
        <p className="mt-6 text-muted">
          {all.length === 0 ? "접수된 문의가 아직 있지 않습니다." : view === "open" ? "처리할 문의를 모두 마쳤습니다." : `${current.label} 문의는 0건입니다.`}
        </p>
      )}
      <ul className="mt-3 grid gap-2.5">
        {items.map((r) => (
          <li key={r.request_no}>
            <Link href={`/admin/${r.request_no}${inboxQuery(here)}`} aria-current={r.request_no === selected ? "true" : undefined} className={`grid gap-1 rounded-xl border border-l-[5px] bg-white p-3.5 hover:border-navy aria-[current]:border-navy aria-[current]:bg-steel-50 ${r.status === "new" ? "border-line border-l-accent" : "border-line"}`}>
              <span className="flex items-center justify-between gap-2">
                <StatusBadge status={r.status} />
                <span className="text-[15px] text-muted">{views[0].has(r.status) ? age(r.created_at) : when(r.created_at)}</span>
              </span>
              <span className="break-words">
                <span className="text-[19px] font-extrabold">{r.name}</span>
                <span className="ml-2 text-[15px] text-muted">{[r.company, r.region].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="line-clamp-2 break-words text-[17px]">{r.message || inquiryTypeLabels.find((t) => t.value === r.inquiry_type)?.label}</span>
              <Opening />
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="쪽 이동" className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
          {page > 1 ? <Link href={`${path}${inboxQuery({ ...here, page: page - 1 })}`} className={`${btnGhost} min-h-12 px-2 text-base`}>← 이전</Link> : <span />}
          <span className="font-bold">{page} / {pages}</span>
          {page < pages ? <Link href={`${path}${inboxQuery({ ...here, page: page + 1 })}`} className={`${btnGhost} min-h-12 px-2 text-base`}>다음 →</Link> : <span />}
        </nav>
      )}
      {all.length > 0 && (
        <div className="mt-5">
          <ExcelDownload />
        </div>
      )}
      <form action={logout} className="mt-3 text-center lg:hidden">
        <button className="min-h-11 px-2 text-muted underline">로그아웃</button>
      </form>
    </>
  );
}
