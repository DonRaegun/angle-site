"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { business } from "@/content/business";
import { navItems } from "./nav";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = (href: string) => (pathname.startsWith(href) ? "page" : undefined);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px]">
        <Link href="/" className="flex items-baseline gap-2 text-ink">
          <span className="text-xl font-extrabold tracking-tight lg:text-[22px]">{business.shortName}</span>
          <span className="hidden text-[13px] font-bold text-muted sm:inline">철제앵글·랙</span>
        </Link>

        <nav aria-label="주 메뉴" className="hidden lg:block">
          <ul className="flex items-center">
            {navItems
              .filter((item) => item.href !== "/quote")
              .map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current(item.href)}
                    className="relative block px-3 py-6 text-[15px] font-semibold text-ink hover:text-navy aria-[current=page]:text-navy aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-[2px] aria-[current=page]:after:bg-navy"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            {business.phone && (
              <li className="ml-4 border-l border-line pl-5">
                <a href={`tel:${business.phone}`} className="block leading-tight">
                  <span className="block text-xs text-muted">전화 상담</span>
                  <span className="text-[17px] font-extrabold tabular-nums text-navy">{business.phoneDisplay}</span>
                </a>
              </li>
            )}
            <li className="ml-5">
              <Link
                href="/quote"
                aria-current={current("/quote")}
                className="inline-flex min-h-[42px] items-center rounded bg-accent px-5 font-bold text-white hover:bg-accent-dark"
              >
                견적 문의
              </Link>
            </li>
          </ul>
        </nav>

        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="모바일 메뉴" className="border-t border-line bg-white lg:hidden">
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
                <span className="block text-sm text-muted">전화 상담</span>
                <span className="text-xl font-extrabold tabular-nums text-navy">{business.phoneDisplay}</span>
              </a>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
