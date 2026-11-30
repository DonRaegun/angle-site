import Link from "next/link";
import { business, isTBD } from "@/content/business";
import { navItems } from "./nav";

export function Footer() {
  return (
    <footer className="on-dark bg-navy-deep text-steel-300">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 text-[15px] leading-7 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:py-16">
        <div>
          <p className="text-2xl font-extrabold text-white">{business.name}</p>
          <p className="mt-1">{business.tagline}</p>
          {business.phone && (
            <a href={`tel:${business.phone}`} className="mt-5 block text-2xl font-extrabold tabular-nums text-white">
              {business.phoneDisplay}
            </a>
          )}
          {business.shopPhone && (
            <p>
              가게{" "}
              <a href={`tel:${business.shopPhone}`} className="tabular-nums text-white underline-offset-4 hover:underline">
                {business.shopPhoneDisplay}
              </a>
            </p>
          )}
        </div>

        <nav aria-label="하단 메뉴">
          <p className="font-bold text-white">바로가기</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-bold text-white">사업자 정보</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
            <dt>상호</dt>
            <dd>{business.name}</dd>
            <dt>대표</dt>
            <dd>{business.ownerName}</dd>
            {/* 확인 전에는 표시하지 않음 — 공개 배포는 check:launch가 막는다 */}
            {!isTBD(business.bizRegNo) && (
              <>
                <dt>사업자등록번호</dt>
                <dd>{business.bizRegNo}</dd>
              </>
            )}
            <dt>주소</dt>
            <dd>{business.address}</dd>
            <dt>전화</dt>
            <dd>
              {business.phoneDisplay}
              {business.shopPhone && ` · 가게 ${business.shopPhoneDisplay}`}
            </dd>
          </dl>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm sm:px-6">
          <Link href="/privacy" className="inline-flex min-h-11 items-center font-bold text-white hover:underline">
            개인정보처리방침
          </Link>
          <p>© {business.name}</p>
        </div>
      </div>
    </footer>
  );
}
