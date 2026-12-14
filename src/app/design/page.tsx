import type { Metadata } from "next";
import { business } from "@/content/business";
import { ButtonLink, Container, SectionHead } from "@/components/ui";
import { DesignTool } from "@/components/DesignTool";
import { DimensionGuide, ProductCatalog } from "@/components/sections";

export const metadata: Metadata = {
  title: "3D 치수 보기",
  description: "설치할 공간과 용도에 맞춘 앵글·랙 맞춤 제작 상담.",
  alternates: { canonical: "/design" },
};

// 맞춤 제작 페이지: 설계 도구(2D 선 그림) + 필요한 치수 안내 + 제작 가능한 제품.
export default function DesignPage() {
  return (
    <>
      {/* 도구가 첫 화면에 바로 보이게 제목 띠 없이 */}
      <Container className="py-6 lg:py-10">
        <h1 className="text-[26px] font-extrabold lg:text-[32px]">치수를 넣어 3D로 미리 보기</h1>
        <p className="mt-1 mb-6 text-muted">설치할 공간의 치수를 넣으면 선반 모양을 그려 드립니다. 그대로 견적을 문의할 수 있습니다.</p>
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
