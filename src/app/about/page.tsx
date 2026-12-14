import type { Metadata } from "next";
import Link from "next/link";
import { business, isTBD, orElse } from "@/content/business";
import { products } from "@/content/products";
import { Container, PageTitle } from "@/components/ui";
import { ServiceSection } from "@/components/sections";
import { ContactInfo } from "@/components/ContactInfo";
import { KakaoMap } from "@/components/KakaoMap";

export const metadata: Metadata = {
  title: "업체 소개·오시는 길",
  description: "취급 제품, 제공 서비스, 영업시간, 연락처, 위치 안내.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageTitle eyebrow="업체 소개" lead={business.tagline}>
        {business.name}
      </PageTitle>

      <Container className="grid gap-6 py-9 lg:gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <h2 className="text-[24px] font-extrabold lg:text-[28px]">소개</h2>
        <div>
          <p className="text-lg">
            {/* 소개 문구 확정 전에는 이미 확인된 사실(지역·취급 제품·서비스)만으로 소개 */}
            {orElse(
              business.intro,
              `${business.name}은 대전 대덕구에서 조립식앵글, 무볼트앵글, 경량랙, 중량랙을 취급합니다. 개인 고객과 사업체 고객을 대상으로 공간에 맞춘 제작과 출장 설치를 상담해 드립니다.`,
            )}
          </p>
          <p className="mt-6 font-bold">취급 제품</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {products.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/products/${p.slug}`}
                  className="inline-flex min-h-11 items-center border border-line px-4 font-bold hover:border-navy hover:text-navy"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-muted">그 밖의 맞춤 제작: 공장 작업대, 매장 진열대</p>
        </div>
      </Container>

      <section className="bg-paper">
        <Container className="py-9 lg:py-20">
          <ServiceSection />
        </Container>
      </section>

      <Container className="py-9 lg:py-20">
        <h2 id="location" className="scroll-mt-24 text-[24px] font-extrabold lg:text-[28px]">방문·상담·오시는 길</h2>
        <p className="mt-2 mb-6 text-muted">방문 상담과 현장 출장 상담 모두 가능합니다.</p>
        {/* PC는 연락처와 지도를 좌우로 (세로 길이를 줄인다) */}
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
          <ContactInfo />
          {/* 지도가 느리게 뜨는 동안 빈 박스로 보이지 않게 KakaoMap이 안내 문구를 깔아 둔다 */}
          {!isTBD(business.address) && (
            <div className="relative aspect-[4/3] w-full border border-line bg-paper sm:aspect-[16/9] lg:aspect-auto lg:h-full">
              <KakaoMap />
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
