"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { business } from "@/content/business";
import { quoteLink } from "./nav";

const isTextInput = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.matches("input, textarea, select") || el.isContentEditable);

/** 모바일 하단 고정 전화·견적 버튼. 입력 중(키보드 열림)에는 숨겨 양식을 가리지 않는다. */
export function MobileActionBar() {
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const onQuote = pathname === "/quote";

  useEffect(() => {
    const onIn = (e: FocusEvent) => isTextInput(e.target) && setHidden(true);
    const onOut = () => setHidden(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("keyboard-open", hidden);
  }, [hidden]);

  if (hidden || pathname.startsWith("/admin")) return null; // 관리 화면에는 손님용 버튼을 두지 않는다

  return (
    <div
      data-testid="action-bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white shadow-[0_-2px_8px_rgba(15,29,48,0.08)] in-[.menu-open]:hidden lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid h-[var(--action-bar-h)] max-w-[1200px] grid-cols-[2fr_3fr] gap-2 px-4 py-2 sm:px-6">
        {business.phone ? (
          <a
            href={`tel:${business.phone}`}
            className="flex items-center justify-center rounded-lg bg-navy text-[17px] font-bold text-white"
          >
            전화 문의
          </a>
        ) : (
          <span className="flex items-center justify-center rounded-lg border border-line text-[15px] text-muted">
            전화번호 준비 중
          </span>
        )}
        {/* 견적 문의 페이지에서는 같은 페이지로 가지 않고 양식 첫 칸으로 */}
        <Link
          href={onQuote ? "#quote-form" : quoteLink(pathname)}
          className="flex items-center justify-center rounded-lg bg-accent text-[17px] font-bold text-white"
        >
          {onQuote ? "양식 작성하기" : "견적 문의"}
        </Link>
      </div>
    </div>
  );
}
