import type { Metadata } from "next";
import Link from "next/link";
import { business } from "@/content/business";
import { products } from "@/content/products";
import { Container, PageTitle, SectionHead } from "@/components/ui";
import { ServiceGrid } from "@/components/sections";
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

      <Container className="grid gap-10 py-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <h2 className="text-[24px] font-extrabold lg:text-[28px]">소개</h2>
        <div>
          <p className="text-lg">{business.intro}</p>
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
        <Container className="py-14 lg:py-20">
          <SectionHead eyebrow="제공 서비스" title="판매부터 설치까지" />
          <ServiceGrid />
        </Container>
      </section>

      <Container className="grid gap-10 py-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <h2 className="text-[24px] font-extrabold lg:text-[28px]">방문·출장 상담</h2>
        <p>
          방문 상담과 현장 출장 상담 모두 가능합니다. 방문 전에 전화로 일정을 확인해 주세요. 출장 가능 지역과 비용은{" "}
          {business.serviceArea}
        </p>
        <h2 className="text-[24px] font-extrabold lg:text-[28px]">연락처·오시는 길</h2>
        <ContactInfo />
      </Container>
    </>
  );
}
