import type { Metadata } from "next";
import Link from "next/link";
import { business, isTBD, orElse } from "@/content/business";
import { products } from "@/content/products";
import { Container, PageTitle } from "@/components/ui";
import { ServiceSection } from "@/components/sections";
import { ContactInfo } from "@/components/ContactInfo";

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
        </div>
      </Container>

      <section className="bg-paper">
        <Container className="py-9 lg:py-20">
          <ServiceSection />
        </Container>
      </section>

      <Container className="grid gap-6 py-9 lg:gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <h2 className="text-[24px] font-extrabold lg:text-[28px]">방문·출장 상담</h2>
        <p>
          방문 상담과 현장 출장 상담 모두 가능합니다. 방문 전에 전화로 일정을 확인해 주세요.{" "}
          {orElse(business.serviceArea, "출장 가능 지역과 비용은 설치 지역과 작업 조건에 따라 상담해 드립니다.")}
        </p>
        <h2 id="location" className="scroll-mt-24 text-[24px] font-extrabold lg:text-[28px]">연락처·오시는 길</h2>
        <div>
          <ContactInfo />
          {/* 구글 지도 임베드는 API 키 없이 주소만으로 된다. 네이버 지도 임베드는 API 키가 필요해 네이버는 링크로만 둔다. */}
          {/* 지도가 느리게 뜨는 동안 빈 박스로 보이지 않게 안내 문구를 깔아 두고, 불러오면 iframe이 그 위를 덮는다 */}
          {!isTBD(business.address) && (
            <div className="relative mt-6 aspect-[4/3] w-full border border-line bg-paper sm:aspect-[16/9]">
              <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted">지도를 불러오는 중입니다. 잠시만 기다려 주세요.</p>
              <iframe
                title={`${business.name} 위치 지도`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(business.address)}&z=17&hl=ko&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="relative h-full w-full"
              />
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
