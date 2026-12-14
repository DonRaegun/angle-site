import { Suspense } from "react";
import { AdminTabs } from "./AdminTabs";

// 관리 화면은 손님용 머리글·바닥글을 감추고(globals.css) 작은 머리글과 메뉴만 쓴다
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin className="min-h-dvh bg-paper">
      <header className="bg-navy text-white">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          {/* Link 대신 a: 이전 화면이 남지 않게 전체를 새로 연다 */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin" className="inline-flex min-h-11 items-center text-lg font-extrabold">대한앵글산업 관리</a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="inline-flex min-h-11 items-center text-[15px] underline">사이트 보기</a>
        </div>
      </header>
      <div className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6">
        <Suspense fallback={<div className="h-12" />}>
          <AdminTabs />
        </Suspense>
      </div>
      {children}
    </div>
  );
}
