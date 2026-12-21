import Link from "next/link";
import { business, isTBD, mapUrl } from "@/content/business";
import { navItems } from "./nav";

export function Footer() {
  const map = mapUrl();
  const hours = business.hours.filter((h) => !isTBD(h.value));
  return (
    <footer className="on-dark bg-navy-deep text-steel-200">
      <div className="mx-auto grid max-w-[1200px] gap-4 px-4 py-7 text-base leading-7 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:gap-10 lg:py-16">
        <div>
          <p className="text-2xl font-extrabold text-white">{business.name}</p>
          <p className="mt-1">{business.tagline}</p>
          {business.phone && (
            <a href={`tel:${business.phone}`} className="mt-2 block py-1.5 text-2xl font-extrabold tabular-nums text-white lg:mt-4">
              {business.phoneDisplay}
            </a>
          )}
          {hours.length > 0 && (
            <div className="mt-2 tabular-nums">
              <p className="font-bold text-white">영업시간</p>
              <ul>
                {hours.map((h) => (
                  <li key={h.label}>
                    <span className="mr-3 inline-block min-w-14">{h.label}</span>
                    {h.value}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {business.email && (
            <a href={`mailto:${business.email}`} className="block break-all py-2 hover:text-white">
              {business.email}
            </a>
          )}
        </div>

        <nav aria-label="하단 메뉴" className="max-lg:hidden">
          <p className="sr-only font-bold text-white lg:not-sr-only">바로가기</p>
          {/* 휴대폰은 상단 메뉴가 있어 숨긴다 */}
          <ul className="flex flex-wrap gap-x-5 lg:mt-3 lg:grid lg:grid-cols-2 lg:gap-x-6">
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
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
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
            <dd>
              {business.address}
              {map && (
                <a
                  href={map}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="-my-2 ml-3 inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4 max-lg:hidden"
                >
                  길찾기 <span aria-hidden="true" className="ml-1">↗</span>
                </a>
              )}
            </dd>
            {/* 전화번호는 위에 크게 있으므로 여기서는 생략 */}
          </dl>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-1 text-[15px] lg:py-4 sm:px-6">
          <Link href="/privacy" className="inline-flex min-h-11 items-center font-bold text-white hover:underline">
            개인정보처리방침
          </Link>
          <p>© {business.name}</p>
        </div>
      </div>
    </footer>
  );
}
