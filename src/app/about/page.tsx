import type { Metadata } from "next";
import Link from "next/link";
import { business } from "@/content/business";
import { products } from "@/content/products";
import { Container, PageTitle } from "@/components/ui";
import { ContactInfo } from "@/components/ContactInfo";

export const metadata: Metadata = {
  title: "업체 소개·오시는 길",
  description: "취급 제품, 제공 서비스, 영업시간, 연락처, 위치 안내.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <Container>
      <PageTitle>업체 소개</PageTitle>
      <div className="grid gap-8 py-6">
        <section>
          <h2 className="text-xl font-bold">소개</h2>
          <p className="mt-2">{business.intro}</p>
        </section>
        <section>
          <h2 className="text-xl font-bold">취급 제품</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4">
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="inline-flex min-h-11 items-center text-navy underline">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">제공 서비스</h2>
          <ul className="mt-2 list-disc pl-5">
            <li>기성 제품 판매</li>
            <li>고객 요구사항에 따른 맞춤 제작</li>
            <li>앵글 및 관련 자재 판매</li>
            <li>자재 절단 및 가공</li>
            <li>출장 조립 및 설치</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">방문·출장 상담</h2>
          <p className="mt-2">
            방문 상담과 현장 출장 상담 모두 가능합니다. 방문 전에 전화로 일정을 확인해 주세요. 출장 가능 지역과 비용은{" "}
            {business.serviceArea}
          </p>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-bold">연락처·오시는 길</h2>
          <ContactInfo />
        </section>
      </div>
    </Container>
  );
}
