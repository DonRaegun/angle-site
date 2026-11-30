import type { Metadata } from "next";
import { business } from "@/content/business";
import { ButtonLink, Container, PageTitle, SectionHead } from "@/components/ui";
import { DesignTeaser, DimensionGuide, ProductCatalog } from "@/components/sections";

export const metadata: Metadata = {
  title: "맞춤 제작",
  description: "설치할 공간과 용도에 맞춘 앵글·랙 맞춤 제작 상담. 3D 맞춤 설계 기능은 개발 중입니다.",
  alternates: { canonical: "/design" },
};

// 3D 설계(Phase 3)가 완성되기 전까지는 맞춤 제작 상담 안내 페이지. three.js는 이 라우트에서만 동적으로 불러온다.
export default function DesignPage() {
  return (
    <>
      <PageTitle eyebrow="맞춤 제작" lead="설치할 공간의 크기와 보관할 물품을 알려 주시면 알맞은 제품과 구성을 상담해 드립니다.">
        공간에 맞춘 맞춤 제작
      </PageTitle>
      <Container className="py-12 lg:py-16">
        <DimensionGuide />
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/quote?type=custom" variant="accent">
            견적 문의
          </ButtonLink>
          {business.phone && (
            <a
              href={`tel:${business.phone}`}
              className="inline-flex min-h-12 items-center justify-center rounded border border-navy px-6 font-bold tabular-nums text-navy hover:bg-paper"
            >
              전화 {business.phoneDisplay}
            </a>
          )}
        </div>
      </Container>
      <DesignTeaser compact />
      <Container className="py-12 lg:py-16">
        <SectionHead title="제작 가능한 제품" />
        <ProductCatalog />
      </Container>
    </>
  );
}
