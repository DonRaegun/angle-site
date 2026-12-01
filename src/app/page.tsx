import { business, mapUrl } from "@/content/business";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, SectionHead, TextLink } from "@/components/ui";
import { CustomerPaths, DesignTeaser, ProcessSection, ProductCatalog, ServiceSection } from "@/components/sections";
import { HeroBanner } from "@/components/HeroBanner";
import { CaseList } from "@/components/CaseList";
import { ContactInfo } from "@/components/ContactInfo";

export default function Home() {
  const map = mapUrl();
  // 실제 시공사례가 생기기 전까지는 예시 사례 대신 활용 공간을 보여 준다 (실제 사례로 오인 방지)
  const realCases = filterCases(cases).filter((c) => !c.isSample);

  return (
    <>
      <HeroBanner />

      <section>
        <Container className="py-12 lg:py-20">
          <SectionHead
            eyebrow="취급 제품"
            title="용도에 맞는 네 가지 제품"
            lead="가벼운 수납부터 무거운 물품 보관까지, 보관할 물건과 공간에 맞춰 고르세요."
            action={<TextLink href="/products">제품 전체 보기</TextLink>}
          />
          <ProductCatalog />
        </Container>
      </section>

      <section className="bg-paper">
        <Container className="py-12 lg:py-[72px]">
          <ServiceSection />
        </Container>
      </section>

      <ProcessSection />

      {realCases.length > 0 && (
        <section>
          <Container className="py-12 lg:py-20">
            <SectionHead
              eyebrow="시공사례"
              title="직접 제작·설치한 현장"
              action={<TextLink href="/cases">시공사례 전체 보기</TextLink>}
            />
            <CaseList items={realCases.slice(0, 5)} feature />
          </Container>
        </section>
      )}

      <section className={realCases.length > 0 ? "border-t border-line" : ""}>
        <Container className="py-12 lg:py-20">
          <SectionHead title="가정부터 사업장까지" lead="설치 공간과 사용 목적에 맞는 제품을 상담해 드립니다." />
          <CustomerPaths />
        </Container>
      </section>

      <DesignTeaser compact />

      <section className="bg-paper">
        <Container className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-16">
          <div>
            <SectionHead title="방문 및 제작 상담" />
            <ContactInfo showPhone={false} />
          </div>
          <aside className="self-start border-t-4 border-navy bg-white p-6 sm:p-8">
            <p className="font-bold">제품 및 맞춤 제작 상담</p>
            {business.phone ? (
              <a href={`tel:${business.phone}`} className="mt-2 block text-[28px] font-extrabold tabular-nums text-navy">
                {business.phoneDisplay}
              </a>
            ) : (
              <p className="mt-2 text-muted">{business.phoneDisplay}</p>
            )}
            <p className="mt-2 text-[15px] text-muted">제품 종류와 필요한 크기를 알려 주시면 견적 상담이 빠릅니다.</p>
            <div className="mt-6 grid gap-2">
              <ButtonLink href="/quote" variant="accent">
                견적 문의
              </ButtonLink>
              {map && (
                <a
                  href={map}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center rounded border border-navy px-6 font-bold text-navy hover:bg-paper"
                >
                  네이버 지도로 길찾기
                </a>
              )}
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
