import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { adminConfigured, isAdmin, listQuotes } from "@/lib/admin";
import { statusLabels } from "@/lib/adminStatus";
import { inquiryTypes } from "@/lib/quote";
import { login, logout } from "./actions";

export const metadata: Metadata = { title: "문의 관리", robots: { index: false, follow: false } };

const when = (iso: string) => new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold">문의 관리</h1>
      <Suspense fallback={<p className="mt-6">불러오는 중…</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const { wrong, all } = await searchParams;
  if (!(await isAdmin())) {
    if (!adminConfigured()) return <p className="mt-6">관리 화면 설정이 필요합니다.</p>;
    return (
      <form action={login} className="mt-6 grid max-w-sm gap-3">
        <label className="grid gap-1 font-bold">
          비밀번호
          <input type="password" name="password" required autoComplete="current-password" className="min-h-12 rounded-[2px] border border-steel-300 px-3" />
        </label>
        {wrong && <p role="alert" className="font-bold text-accent">비밀번호를 확인해 주세요.</p>}
        <button className="min-h-12 rounded bg-navy font-bold text-white">로그인</button>
      </form>
    );
  }
  const list = await listQuotes(!all);
  const fresh = list.filter((r) => r.status === "new").length;
  const tab = (on: boolean) => `inline-flex min-h-11 items-center rounded border border-navy px-4 font-bold ${on ? "bg-navy text-white" : "text-navy"}`;
  return (
    <>
      <p className="mt-2 font-bold text-accent">새 문의 {fresh}건</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link href="/admin" className={tab(!all)}>처리할 문의</Link>
        <Link href="/admin?all=1" className={tab(Boolean(all))}>전체</Link>
        <form action={logout} className="ml-auto">
          <button className="min-h-11 px-2 text-muted underline">로그아웃</button>
        </form>
      </div>
      {list.length === 0 && <p className="mt-6 text-muted">{all ? "접수된 문의가 아직 있지 않습니다." : "처리할 문의를 모두 마쳤습니다."}</p>}
      <ul className="mt-4 border-t border-line">
        {list.map((r) => (
          <li key={r.request_no} className="border-b border-line">
            <Link href={`/admin/${r.request_no}`} className="grid gap-1 py-3 hover:bg-paper">
              <span className="font-bold">
                <span className={r.status === "new" ? "text-accent" : "text-navy"}>[{statusLabels[r.status] ?? r.status}]</span> {r.name}
                {r.company && ` · ${r.company}`}
              </span>
              <span className="text-[15px] text-muted">
                {inquiryTypes.find((t) => t.value === r.inquiry_type)?.label} · {when(r.created_at)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
