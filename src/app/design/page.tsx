import type { Metadata } from "next";
import { business } from "@/content/business";
import { ButtonLink, Container, PageTitle, SectionHead } from "@/components/ui";
import { DesignTool } from "@/components/DesignTool";
import { DimensionGuide, ProductCatalog } from "@/components/sections";

export const metadata: Metadata = {
  title: "맞춤 제작",
  description: "설치할 공간과 용도에 맞춘 앵글·랙 맞춤 제작 상담.",
  alternates: { canonical: "/design" },
};

// 맞춤 제작 페이지: 설계 도구(2D 선 그림) + 필요한 치수 안내 + 제작 가능한 제품.
export default function DesignPage() {
  return (
    <>
      <PageTitle eyebrow="맞춤 제작" lead="설치할 공간의 크기와 보관할 물품을 알려 주시면 알맞은 제품과 구성을 상담해 드립니다.">
        공간에 맞춘 맞춤 제작
      </PageTitle>
      <Container className="py-12 lg:py-16">
        <SectionHead title="치수를 넣어 미리 보기" />
        <DesignTool />
      </Container>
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
      <Container className="py-12 lg:py-16">
        <SectionHead title="제작 가능한 제품" />
        <ProductCatalog />
      </Container>
    </>
  );
}
