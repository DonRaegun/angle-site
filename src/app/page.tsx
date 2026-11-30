import Link from "next/link";
import { business, mapUrl } from "@/content/business";
import { products } from "@/content/products";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, Eyebrow, SectionHead, TextLink } from "@/components/ui";
import { CustomerPaths, DesignTeaser, ProductCatalog, ServiceSection } from "@/components/sections";
import { HeroCarousel } from "@/components/HeroCarousel";
import { CaseList } from "@/components/CaseList";
import { ContactInfo } from "@/components/ContactInfo";

export default function Home() {
  const map = mapUrl();
  // 실제 시공사례가 생기기 전까지는 예시 사례 대신 활용 공간을 보여 준다 (실제 사례로 오인 방지)
  const realCases = filterCases(cases).filter((c) => !c.isSample);

  return (
    <>
      {/* 메인 배너: 왼쪽 헤드라인, 오른쪽 주력 제품 2종 슬라이드(무볼트앵글·타공앵글) */}
      <section className="on-dark bg-navy-deep text-white">
        <div className="relative">
          <div className="mx-auto grid max-w-[1320px] items-center gap-8 px-4 py-10 sm:px-6 lg:min-h-[460px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10 lg:py-8 xl:px-20">
            <div>
              <Eyebrow dark>대전 대덕구 · 철제앵글·랙 전문</Eyebrow>
              <h1 className="text-[34px] font-extrabold leading-[1.2] sm:text-[44px] lg:text-[52px]">
                공간에 맞춘
                <br />
                철제 앵글·랙 제작
              </h1>
              <p className="mt-5 text-[17px] text-steel-300">
                필요한 크기와 용도에 맞춰 제작합니다.
                <br />
                제품 및 자재 판매부터 출장 설치까지 상담해 드립니다.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/quote" variant="accent" className="min-h-[52px] px-8 text-[17px]">
                  견적 문의
                </ButtonLink>
                {business.phone && (
                  <a
                    href={`tel:${business.phone}`}
                    className="inline-flex min-h-[52px] items-center justify-center rounded border-2 border-white px-6 text-[17px] font-bold tabular-nums hover:bg-white/10"
                  >
                    전화 상담 {business.phoneDisplay}
                  </a>
                )}
              </div>
            </div>
            <HeroCarousel />
          </div>
        </div>
        {/* 제품 바로가기 — 배너 아래 전체 폭 */}
        <nav aria-label="제품 바로가기" className="bg-navy">
          <ul className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-4 sm:py-2">
            {products.map((p, i) => (
              <li
                key={p.slug}
                className={`border-white/25 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} sm:border-l sm:first:border-l-0`}
              >
                <Link
                  href={`/products/${p.slug}`}
                  className="flex min-h-12 items-center justify-center gap-3 text-[17px] font-bold text-white hover:underline sm:text-[19px]"
                >
                  {p.name}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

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
