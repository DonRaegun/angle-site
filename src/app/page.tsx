import Link from "next/link";
import { business, mapUrl } from "@/content/business";
import { heroImage } from "@/content/images";
import { products } from "@/content/products";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, Eyebrow, Photo, SectionHead, TextLink } from "@/components/ui";
import { CustomerPaths, DesignTeaser, ProductCatalog, ServiceGrid, ShelfDrawing, UsageSpaces } from "@/components/sections";
import { CaseList } from "@/components/CaseList";
import { ContactInfo } from "@/components/ContactInfo";

export default function Home() {
  const map = mapUrl();
  // 실제 시공사례가 생기기 전까지는 예시 사례 대신 활용 공간을 보여 준다 (실제 사례로 오인 방지)
  const realCases = filterCases(cases).filter((c) => !c.isSample);

  return (
    <>
      {/* 메인 배너: 왼쪽 헤드라인, 오른쪽 대표 사진(없으면 구조 설명 그림) */}
      <section className="on-dark bg-navy-deep text-white">
        <div className="grid lg:min-h-[500px] lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)]">
          <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:py-16 lg:pr-12 lg:pl-[max(1.5rem,calc((100vw-1200px)/2+1.5rem))]">
            <Eyebrow dark>대전 대덕구 · 철제앵글·랙 전문</Eyebrow>
            <h1 className="text-[34px] font-extrabold leading-[1.2] sm:text-[44px] lg:text-[52px]">
              공간에 맞춘
              <br />
              철제 앵글·랙 제작
            </h1>
            <p className="mt-5 max-w-[540px] text-[17px] text-steel-300">
              타공앵글, 무볼트앵글, 경량랙, 중량랙 판매부터 맞춤 제작, 자재 절단, 출장 설치까지 {business.name}에서 상담합니다.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/quote" variant="accent" className="min-h-[52px] px-8">
                견적 문의
              </ButtonLink>
              {business.phone && (
                <a
                  href={`tel:${business.phone}`}
                  className="inline-flex min-h-[52px] items-center justify-center rounded border border-white/60 px-6 font-bold tabular-nums hover:bg-white/10"
                >
                  전화 {business.phoneDisplay}
                </a>
              )}
            </div>
          </div>
          {heroImage ? (
            <Photo img={heroImage} eager ratio="aspect-[4/3] lg:aspect-auto lg:h-full" />
          ) : (
            <div className="hidden items-center justify-center bg-white/[0.04] px-10 py-10 lg:flex">
              <ShelfDrawing tone="dark" className="max-w-[340px]" caption="구조 설명 그림 · 실제 사진으로 교체 예정" />
            </div>
          )}
        </div>
        {/* 제품 바로가기 — 배너 아래 전체 폭 */}
        <nav aria-label="제품 바로가기" className="border-t border-white/10">
          <ul className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-4">
            {products.map((p, i) => (
              <li key={p.slug} className={`border-white/10 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} sm:border-l sm:first:border-l-0`}>
                <Link
                  href={`/products/${p.slug}`}
                  className="flex min-h-14 items-center justify-between px-4 font-bold text-steel-300 hover:bg-white/5 hover:text-white sm:px-6"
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
          <SectionHead eyebrow="서비스" title="판매부터 설치까지 한 곳에서" />
          <ServiceGrid />
        </Container>
      </section>

      <section>
        <Container className="py-12 lg:py-20">
          {realCases.length > 0 ? (
            <>
              <SectionHead
                eyebrow="시공사례"
                title="직접 제작·설치한 현장"
                action={<TextLink href="/cases">시공사례 전체 보기</TextLink>}
              />
              <CaseList items={realCases.slice(0, 5)} feature />
            </>
          ) : (
            <>
              <SectionHead title="이런 공간에 활용할 수 있습니다" lead="보관할 물건과 공간을 알려 주시면 알맞은 제품과 크기를 안내해 드립니다." />
              <UsageSpaces />
            </>
          )}
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-12 lg:py-16">
          <SectionHead title="가정부터 사업장까지" />
          <CustomerPaths />
        </Container>
      </section>

      <DesignTeaser compact />

      <section className="bg-paper">
        <Container className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-16">
          <div>
            <SectionHead title="영업시간·위치" />
            <ContactInfo />
          </div>
          <aside className="self-start border-t-4 border-navy bg-white p-6 sm:p-8">
            <p className="font-bold">전화 상담</p>
            {business.phone ? (
              <a href={`tel:${business.phone}`} className="mt-2 block text-[28px] font-extrabold tabular-nums text-navy">
                {business.phoneDisplay}
              </a>
            ) : (
              <p className="mt-2 text-muted">{business.phoneDisplay}</p>
            )}
            <p className="mt-2 text-[15px] text-muted">방문 전에 전화로 일정을 확인해 주세요.</p>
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
