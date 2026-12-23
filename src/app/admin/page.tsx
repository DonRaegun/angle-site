import type { Metadata } from "next";
import { Suspense } from "react";
import { adminConfigured, isAdmin } from "@/lib/admin";
import { Inbox, inboxParams } from "./Inbox";
import { LoginForm } from "./LoginForm";
import { Skeleton } from "./Skeleton";

export const metadata: Metadata = { title: "문의 관리", robots: { index: false, follow: false } };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="sr-only">문의 관리</h1>
      <Suspense fallback={<Skeleton />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const sp = await searchParams;
  if (!(await isAdmin())) {
    if (!adminConfigured()) return <p className="mx-auto mt-6 max-w-[1152px]">관리 화면 설정이 필요합니다.</p>;
    return <LoginForm wrong={Boolean(sp.wrong)} />;
  }
  return (
    <div className="mx-auto max-w-[720px] lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="min-w-0"><Inbox params={inboxParams(sp)} /></div>
      <p className="hidden rounded-xl border border-dashed border-line p-10 text-center text-muted lg:block">왼쪽에서 문의를 누르면 내용이 여기에 나옵니다.</p>
    </div>
  );
}
