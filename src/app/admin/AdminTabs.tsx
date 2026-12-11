"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "문의" },
  { href: "/admin/cases", label: "시공사례" },
  { href: "/admin/products", label: "제품 사진" },
];

export function AdminTabs() {
  const path = usePathname();
  // "/admin"은 문의 목록과 문의 상세(/admin/20261201-001)를 모두 포함, 나머지는 자기 아래 화면까지
  const on = (href: string) => (href === "/admin" ? path === "/admin" || /^\/admin\/\d/.test(path) : path.startsWith(href));
  return (
    <nav aria-label="관리 메뉴" className="grid grid-cols-3 gap-2 sm:flex">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={on(t.href) ? "page" : undefined} className={`flex min-h-12 items-center justify-center rounded-xl border px-5 text-[17px] font-bold ${on(t.href) ? "border-navy bg-navy text-white" : "border-line bg-white text-navy"}`}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
