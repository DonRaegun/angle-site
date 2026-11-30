import type { Metadata } from "next";
import { business } from "@/content/business";
import { Container, PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "견적 문의",
  description: "맞춤 제작, 기성 제품, 자재 구매, 출장 설치 견적 문의.",
  alternates: { canonical: "/quote" },
};

// Phase 2에서 온라인 문의 양식(사진 첨부·DB 저장)으로 교체한다. 그 전까지는 동작하지 않는 양식을 두지 않는다.
export default function QuotePage() {
  return (
    <Container>
      <PageTitle lead="원하는 제품, 크기, 수량, 설치 지역을 알려 주시면 확인 후 견적을 드립니다.">견적 문의</PageTitle>
      <div className="grid gap-6 py-6">
        <div className="border border-line p-4">
          <p className="font-bold">전화 문의</p>
          {business.phone ? (
            <a
              href={`tel:${business.phone}`}
              className="mt-3 inline-flex min-h-12 items-center rounded bg-navy px-5 text-lg font-bold text-white"
            >
              {business.phoneDisplay}
            </a>
          ) : (
            <p className="mt-2">{business.phoneDisplay}</p>
          )}
        </div>
        <div className="border border-line p-4">
          <p className="font-bold">온라인 문의</p>
          <p className="mt-1 text-muted">온라인 문의 접수는 준비 중입니다. 지금은 전화로 문의해 주세요.</p>
        </div>
        <div>
          <p className="font-bold">문의하실 때 알려 주시면 빠릅니다</p>
          <ul className="mt-2 list-disc pl-5">
            <li>제품 종류 (타공앵글, 무볼트앵글, 경량랙, 중량랙, 자재)</li>
            <li>가로·깊이·높이(mm)와 선반 단수, 수량</li>
            <li>보관할 물건과 사용 장소</li>
            <li>배송 또는 출장 설치 여부, 설치 지역, 희망 일정</li>
            <li>설치할 곳 사진</li>
          </ul>
        </div>
      </div>
    </Container>
  );
}
