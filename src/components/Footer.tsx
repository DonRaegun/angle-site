import Link from "next/link";
import { business } from "@/content/business";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-paper">
      <div className="mx-auto max-w-[1200px] px-4 py-8 text-sm leading-7 text-muted">
        <p className="font-bold text-ink">{business.name}</p>
        <p>
          대표 {business.ownerName} · 사업자등록번호 {business.bizRegNo}
        </p>
        <p>주소 {business.address}</p>
        <p>
          전화 {business.phoneDisplay}
          {business.shopPhone && ` · 가게 ${business.shopPhoneDisplay}`}
        </p>
        <p className="mt-3">
          <Link href="/privacy" className="font-bold text-ink underline">
            개인정보처리방침
          </Link>
        </p>
      </div>
    </footer>
  );
}
