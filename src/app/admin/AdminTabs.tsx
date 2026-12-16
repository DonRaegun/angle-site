"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "./actions";

const tabs = [
  { href: "/admin", label: "문의" },
  { href: "/admin/cases", label: "시공사진" },
  { href: "/admin/products", label: "제품 관리" },
];

/** 휴대폰은 화면 아래 메뉴, PC는 왼쪽 메뉴. 휴대폰의 상세·수정 화면에서는 그 화면의 버튼에 자리를 내준다 */
export function AdminTabs({ unread }: { unread: number }) {
  const path = usePathname();
  // "/admin"은 문의 목록과 문의 상세(/admin/20261201-001)를 모두 포함, 나머지는 자기 아래 화면까지
  const on = (href: string) => (href === "/admin" ? path === "/admin" || /^\/admin\/\d/.test(path) : path.startsWith(href));
  const top = tabs.some((t) => t.href === path);
  return (
    <nav aria-label="관리 메뉴" data-admin-nav={top ? "top" : "sub"} className={`fixed z-40 bg-white max-lg:inset-x-0 max-lg:bottom-0 max-lg:grid-cols-3 max-lg:border-t max-lg:border-line max-lg:pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:left-0 lg:flex lg:w-[220px] lg:flex-col lg:gap-1.5 lg:bg-navy lg:px-3.5 lg:py-5 ${top ? "max-lg:grid" : "max-lg:hidden"}`}>
      <p className="hidden px-3 pb-5 text-xl font-extrabold text-white lg:block">대한앵글산업<br />관리</p>
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={on(t.href) ? "page" : undefined} className={`flex items-center gap-1.5 font-bold max-lg:h-[68px] max-lg:justify-center max-lg:border-t-[3px] max-lg:text-[17px] lg:min-h-[54px] lg:justify-between lg:rounded-xl lg:px-3.5 lg:text-lg ${on(t.href) ? "text-navy max-lg:border-navy max-lg:bg-steel-50 lg:bg-white" : "text-muted max-lg:border-transparent lg:text-white/75 lg:hover:bg-white/10"}`}>
          {t.label}
          {t.href === "/admin" && unread > 0 && (
            <span className="grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-sm text-white">
              {unread}<span className="sr-only">건 안 읽음</span>
            </span>
          )}
        </Link>
      ))}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="mt-auto hidden min-h-12 items-center rounded-xl px-3.5 font-semibold text-white/75 hover:bg-white/10 lg:flex">사이트 보기</a>
      <form action={logout} className="hidden lg:block">
        <button className="flex min-h-12 w-full items-center rounded-xl px-3.5 font-semibold text-white/75 hover:bg-white/10">로그아웃</button>
      </form>
    </nav>
  );
}
