import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { adminConfigured, isAdmin, listQuotes } from "@/lib/admin";
import { age, statuses, views, type Status } from "@/lib/adminStatus";
import { inquiryTypes } from "@/lib/quote";
import { login, logout } from "./actions";
import { StatusBadge } from "./StatusBadge";

export const metadata: Metadata = { title: "문의 관리", robots: { index: false, follow: false } };

const when = (iso: string) => new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-5 sm:px-6">
      <h1 className="sr-only">문의 관리</h1>
      <Suspense fallback={<p className="mt-6">불러오는 중…</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const { wrong, view } = await searchParams;
  if (!(await isAdmin())) {
    if (!adminConfigured()) return <p className="mt-6">관리 화면 설정이 필요합니다.</p>;
    return (
      <form action={login} className="mx-auto mt-8 grid max-w-sm gap-3 rounded border border-line bg-white p-5">
        <label className="grid gap-1 font-bold">
          비밀번호
          <input type="password" name="password" required autoComplete="current-password" className="min-h-13 rounded-[2px] border border-steel-300 px-3" />
        </label>
        {wrong && <p role="alert" className="font-bold text-accent">비밀번호를 확인해 주세요.</p>}
        <button className="min-h-13 rounded bg-navy font-bold text-white">로그인</button>
      </form>
    );
  }
  const all = await listQuotes();
  const current = views.find((v) => v.key === view) ?? views[0];
  const list = all.filter((r) => current.has(r.status));
  // 처리할 문의: 안 읽음 → 답변 전 → 연락함 → 견적 보냄, 같은 상태에서는 오래 기다린 것부터
  if (current.key === "open") {
    const rank = (v: string) => statuses.indexOf(v as Status);
    list.sort((a, b) => rank(a.status) - rank(b.status) || a.created_at.localeCompare(b.created_at));
  }
  const tab = (on: boolean) => `flex min-h-12 items-center justify-center gap-1.5 rounded border border-navy px-3 font-bold ${on ? "bg-navy text-white" : "bg-white text-navy"}`;
  return (
    <>
      <nav aria-label="문의 상태" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {views.map((v) => (
          <Link key={v.key} href={v.key === "open" ? "/admin" : `/admin?view=${v.key}`} aria-current={v === current ? "page" : undefined} className={`${tab(v === current)} ${v.key === "open" ? "col-span-2" : ""}`}>
            {v.label} <span>{all.filter((r) => v.has(r.status)).length}</span>
          </Link>
        ))}
      </nav>
      {list.length === 0 && (
        <p className="mt-6 text-muted">
          {all.length === 0 ? "접수된 문의가 아직 있지 않습니다." : current.key === "open" ? "처리할 문의를 모두 마쳤습니다." : `${current.label} 문의는 0건입니다.`}
        </p>
      )}
      <ul className="mt-4 grid gap-2">
        {list.map((r) => (
          <li key={r.request_no}>
            <Link href={`/admin/${r.request_no}`} className={`grid gap-1.5 rounded border bg-white p-4 hover:border-navy ${r.status === "new" ? "border-l-4 border-accent" : "border-line"}`}>
              <span className="flex flex-wrap items-center gap-2">
                <StatusBadge status={r.status} />
                <span className="text-[17px] font-extrabold">
                  {r.name}
                  {r.company && ` · ${r.company}`}
                </span>
                {views[0].has(r.status) && <span className="ml-auto text-[15px] font-bold text-navy">{age(r.created_at)}</span>}
              </span>
              <span className="text-[15px] text-muted">
                {inquiryTypes.find((t) => t.value === r.inquiry_type)?.label} · {when(r.created_at)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {/* Link가 아닌 a: 파일 내려받기 */}
        <a href="/admin/export" download className="inline-flex min-h-12 items-center rounded border border-navy bg-white px-4 font-bold text-navy">
          엑셀용 파일 내려받기
        </a>
        <form action={logout}>
          <button className="min-h-11 px-2 text-muted underline">로그아웃</button>
        </form>
      </div>
      <p className="mt-2 text-sm text-muted">문의 전체를 저장합니다. 손님 연락처가 들어 있으니 가게 PC에 보관해 주세요.</p>
    </>
  );
}
