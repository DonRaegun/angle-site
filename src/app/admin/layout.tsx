// 관리 화면은 손님용 머리글·바닥글을 감추고(globals.css) 작은 머리글만 쓴다
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin className="min-h-dvh bg-paper">
      <div className="bg-navy text-white">
        <div className="mx-auto flex h-14 max-w-[720px] items-center justify-between px-4 sm:px-6 lg:[body:has([data-wide])_&]:max-w-[1200px]">
          {/* Link 대신 a: 이전 화면이 남지 않게 전체를 새로 연다 */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin" className="inline-flex min-h-11 items-center font-extrabold">대한앵글 · 문의 관리</a>
          <span className="flex items-center gap-4 text-[15px]">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/admin/cases" className="inline-flex min-h-11 items-center underline">시공사례</a>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="inline-flex min-h-11 items-center underline">사이트 보기</a>
          </span>
        </div>
      </div>
      {children}
    </div>
  );
}
