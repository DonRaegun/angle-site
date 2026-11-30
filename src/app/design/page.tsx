import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { DesignTeaser, ProductCatalog } from "@/components/sections";

export const metadata: Metadata = {
  title: "맞춤 설계",
  description: "원하는 크기와 선반 단수를 입력해 3D로 확인하고 견적을 요청하는 맞춤 설계.",
  alternates: { canonical: "/design" },
};

// Phase 3에서 3D 설계 화면으로 교체한다. three.js는 이 라우트에서만 동적으로 불러온다.
export default function DesignPage() {
  return (
    <>
      <DesignTeaser headingLevel="h1" />
      <Container className="py-14 lg:py-20">
        <h2 className="text-[24px] font-extrabold lg:text-[30px]">설계 기능이 열리기 전에는</h2>
        <p className="mt-3 max-w-[680px] text-muted">
          제품 안내에서 구조를 확인하고, 원하는 크기와 단수를 전화나 견적 문의로 알려 주세요. 확인 후 맞춤 제작 견적을 안내해
          드립니다.
        </p>
        <div className="mt-10">
          <ProductCatalog />
        </div>
      </Container>
    </>
  );
}
