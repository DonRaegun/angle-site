import type { Metadata } from "next";
import { Suspense } from "react";
import { business } from "@/content/business";
import { Container, PageTitle, TextLink } from "@/components/ui";
import { QuoteForm, QuoteFormFromParams } from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: "견적 문의",
  description: "맞춤 제작, 출장 설치 견적 문의.",
  alternates: { canonical: "/quote" },
};

export default function QuotePage() {
  return (
    <>
      <PageTitle eyebrow="견적 문의" lead="치수만 알려 주시면 바로 견적을 안내해 드립니다. 이름·연락처·문의 유형을 적고 개인정보 수집·이용에 동의하시면 접수됩니다.">
        견적 문의
      </PageTitle>

      <Container className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16 lg:py-16">
        {/* 전화가 편한 손님용 — 넓은 화면은 오른쪽 고정, 좁은 화면은 한 줄 안내(하단 고정바에 전화 버튼이 있음) */}
        <aside className="lg:order-2">
          {business.phone && (
            <p className="border-l-4 border-navy bg-paper px-4 py-3 text-[15px] lg:hidden">
              전화가 편하시면{" "}
              <a href={`tel:${business.phone}`} className="font-extrabold whitespace-nowrap text-navy underline">
                {business.phoneDisplay}
              </a>
            </p>
          )}
          <div className="on-dark sticky top-24 hidden bg-navy-deep p-7 text-white lg:block">
            <p className="font-bold text-steel-300">전화 문의</p>
            {business.phone ? (
              <a href={`tel:${business.phone}`} className="mt-2 block text-[28px] leading-tight font-extrabold tabular-nums">
                {business.phoneDisplay}
              </a>
            ) : (
              <p className="mt-2 text-xl">{business.phoneDisplay}</p>
            )}
            {business.email && (
              <a href={`mailto:${business.email}`} className="mt-1 block break-all text-[15px] text-steel-300 hover:text-white">
                {business.email}
              </a>
            )}
            <p className="mt-3 text-[15px] text-steel-300">양식 작성이 번거로우시면 전화로 치수만 말씀해 주세요. 도면·사진은 이메일로 보내셔도 됩니다.</p>
            <TextLink href="/about#location" className="mt-6 text-white!">
              오시는 길
            </TextLink>
          </div>
        </aside>

        <section id="quote-form" aria-label="견적 문의 양식" className="scroll-mt-20">
          {/* 주소의 ?type=·?product= 를 읽는 부분만 클라이언트에서 — 미리 그려 둔 화면은 빈 양식 */}
          <Suspense fallback={<QuoteForm />}>
            <QuoteFormFromParams />
          </Suspense>
        </section>
      </Container>

    </>
  );
}
