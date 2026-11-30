import type { Metadata } from "next";
import { business } from "@/content/business";
import { Container, PageTitle, TextLink } from "@/components/ui";
import { DimensionGuide } from "@/components/sections";

export const metadata: Metadata = {
  title: "견적 문의",
  description: "맞춤 제작, 기성 제품, 자재 구매, 출장 설치 견적 문의.",
  alternates: { canonical: "/quote" },
};

const checklist = [
  { title: "제품 종류", body: "조립식앵글, 무볼트앵글, 경량랙, 중량랙 중 원하는 제품을 알려 주세요. 제품을 정하지 못하셨다면 용도부터 말씀해 주세요." },
  { title: "설치 크기", body: "설치할 공간의 가로, 깊이, 높이를 알려 주세요." },
  { title: "선반 구성", body: "필요한 선반 단수와 제작 수량을 알려 주세요." },
  { title: "사용 목적", body: "보관할 물품과 사용 환경을 알려 주세요. 설치할 곳 사진이 있으면 상담이 빠릅니다." },
  { title: "설치 여부", body: "제품이나 자재 구매만 필요한지, 출장 설치가 필요한지 알려 주세요." },
];

// Phase 2에서 온라인 문의 양식(사진 첨부·DB 저장)으로 교체한다. 그 전까지는 동작하지 않는 양식을 두지 않는다.
export default function QuotePage() {
  return (
    <>
      <PageTitle eyebrow="견적 문의" lead="제품 종류, 규격, 사용 자재와 출장 설치 여부에 따라 견적이 달라집니다. 정확한 비용은 상담 후 안내해 드립니다.">
        견적 문의
      </PageTitle>
      <Container className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-16">
        <section aria-labelledby="call">
          <div className="on-dark bg-navy-deep p-6 text-white sm:p-8">
            <h2 id="call" className="font-bold text-steel-300">
              전화 문의
            </h2>
            {business.phone ? (
              <a
                href={`tel:${business.phone}`}
                className="mt-2 block text-[32px] font-extrabold tabular-nums leading-tight sm:text-[40px]"
              >
                {business.phoneDisplay}
              </a>
            ) : (
              <p className="mt-2 text-xl">{business.phoneDisplay}</p>
            )}
            <p className="mt-1 text-steel-300">대표번호</p>
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="mt-6 flex min-h-14 items-center justify-center rounded bg-white text-lg font-bold text-navy hover:bg-steel-100"
              >
                전화 걸기
              </a>
            )}
            {business.shopPhone && (
              <p className="mt-5 border-t border-white/15 pt-5 text-steel-300">
                가게{" "}
                <a href={`tel:${business.shopPhone}`} className="font-bold tabular-nums text-white underline-offset-4 hover:underline">
                  {business.shopPhoneDisplay}
                </a>
              </p>
            )}
          </div>
          <div className="mt-6 border-l-4 border-steel-200 bg-paper p-5">
            <p className="font-bold">온라인 문의 접수는 준비 중입니다</p>
            <p className="mt-1 text-[15px] text-muted">사진을 첨부해 온라인으로 문의하는 기능을 만들고 있습니다. 지금은 전화로 문의해 주세요.</p>
          </div>
          <TextLink href="/about" className="mt-4">
            영업시간·오시는 길
          </TextLink>
        </section>

        <section aria-labelledby="checklist">
          <h2 id="checklist" className="text-[24px] font-extrabold lg:text-[28px]">
            문의하실 때 알려 주시면 빠릅니다
          </h2>
          <ol className="mt-6 border-t-2 border-navy">
            {checklist.map((c, i) => (
              <li key={c.title} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-5">
                <span className="font-extrabold tabular-nums text-steel-300">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-bold">{c.title}</p>
                  <p className="mt-1 text-muted">{c.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <section className="border-t border-line bg-paper">
        <Container className="py-12 lg:py-16">
          <DimensionGuide />
        </Container>
      </section>
    </>
  );
}
