"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { business } from "@/content/business";
import { navItems, quoteLink } from "./nav";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // 메뉴가 열리면 하단 고정 바를 숨긴다 (메뉴 안에 전화·견적이 이미 있음) — MobileActionBar의 in-[.menu-open]:hidden
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = (href: string) => (pathname.startsWith(href) ? "page" : undefined);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 min-[400px]:gap-6 sm:px-6 lg:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-ink">
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 webp, Next 이미지 최적화 미사용(D-08) */}
          <img src="/logo-mark.webp" alt="" className="h-10 w-auto lg:h-12" />
          <span className="grid leading-tight">
            <span className="text-xl font-extrabold tracking-tight lg:text-[22px]">{business.shortName}</span>
            <span className="text-[14px] font-bold text-muted">철제앵글·랙 전문</span>
          </span>
        </Link>

        <nav aria-label="주 메뉴" className="hidden lg:block">
          <ul className="flex items-center">
            {navItems
              .filter((item) => item.href !== "/quote")
              .map((item) => (
                // 하위 메뉴: 마우스를 올리거나 키보드 포커스가 들어오면 펼친다. 마우스 클릭 뒤 포커스가 남아 열린 채로 있지 않게 blur.
                <li key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    onMouseUp={(e) => e.currentTarget.blur()}
                    aria-current={current(item.href)}
                    className="relative block px-3 py-6 text-base font-semibold text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-navy after:opacity-0 group-hover:text-navy group-hover:after:opacity-100 group-focus-within:text-navy group-focus-within:after:opacity-100 aria-[current=page]:text-navy aria-[current=page]:after:opacity-100"
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="invisible absolute left-1/2 top-full min-w-40 -translate-x-1/2 border border-line border-t-2 border-t-navy bg-white py-2 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link
                            href={c.href}
                            onMouseUp={(e) => e.currentTarget.blur()}
                            className="block whitespace-nowrap px-5 py-2.5 text-base text-ink hover:bg-paper hover:text-navy focus-visible:bg-paper"
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            {business.phone && (
              <li className="ml-4 border-l border-line pl-5">
                <a href={`tel:${business.phone}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-ink">
                  전화 상담 <span className="text-[17px] font-extrabold tabular-nums text-navy">{business.phoneDisplay}</span>
                </a>
              </li>
            )}
            <li className="ml-5">
              <Link
                href={quoteLink(pathname)}
                aria-current={current("/quote")}
                className="inline-flex min-h-[42px] items-center rounded bg-accent px-5 font-bold text-white hover:bg-accent-dark"
              >
                견적 문의
              </Link>
            </li>
          </ul>
        </nav>

        <Link href="/about#location" className="ml-auto inline-flex min-h-11 items-center whitespace-nowrap text-base font-semibold text-ink lg:hidden">
          오시는 길
        </Link>

        <button
          type="button"
          className="-mr-2 flex h-11 items-center justify-center gap-1 whitespace-nowrap px-2 text-base font-semibold text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
          <span className="max-[340px]:sr-only">{open ? "닫기" : "메뉴"}</span>
        </button>
      </div>

      {/* 닫힐 때도 접히도록 늘 그려 두고, invisible 로 초점·화면 읽기에서 뺀다 */}
      <nav
        id="mobile-menu"
        aria-label="모바일 메뉴"
        className={`grid bg-white transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none lg:hidden ${open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-line">
            <ul className="mx-auto max-w-[1200px] px-4 py-2 sm:px-6">
              {navItems.map((item) => (
                <li key={item.href} className="border-b border-line last:border-0">
                  <Link
                    href={item.href}
                    aria-current={current(item.href)}
                    className="flex min-h-14 items-center justify-between text-[18px] font-bold aria-[current=page]:text-navy"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                    <span aria-hidden="true" className="text-steel-300">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {business.phone && (
              <div className="border-t border-line bg-paper px-4 py-4 sm:px-6">
                <a href={`tel:${business.phone}`} className="block">
                  <span className="block text-[15px] text-muted">전화 상담</span>
                  <span className="text-xl font-extrabold tabular-nums text-navy">{business.phoneDisplay}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
