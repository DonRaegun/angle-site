import { Suspense } from "react";
import { isAdmin, listQuotes } from "@/lib/admin";
import { AdminTabs } from "./AdminTabs";

async function Nav() {
  if (!(await isAdmin())) return null;
  // 숫자를 못 읽어도 메뉴는 나와야 한다
  const unread = await listQuotes().then((all) => all.filter((r) => r.status === "new").length, () => 0);
  return <AdminTabs unread={unread} />;
}

// 관리 화면은 손님용 머리글·바닥글을 감추고(globals.css) 작은 머리글과 메뉴만 쓴다. PC는 머리글 대신 왼쪽 메뉴
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin className="group/admin min-h-dvh bg-paper has-[[data-admin-nav=top]]:max-lg:pb-[76px] lg:has-[[data-admin-nav]]:pl-[220px]">
      <header className="bg-navy text-white lg:group-has-[[data-admin-nav]]/admin:hidden">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          {/* Link 대신 a: 이전 화면이 남지 않게 전체를 새로 연다 */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin" className="inline-flex min-h-11 items-center text-lg font-extrabold">대한앵글산업 관리</a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="inline-flex min-h-11 items-center text-[15px] underline">사이트 보기</a>
        </div>
      </header>
      <Suspense>
        <Nav />
      </Suspense>
      {children}
    </div>
  );
}
