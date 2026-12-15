import type { Metadata } from "next";
import { Container, PageTitle } from "@/components/ui";
import { ProductCatalog } from "@/components/sections";
import { JointCompare } from "@/components/JointCompare";

export const metadata: Metadata = {
  title: "제품 안내",
  description: "조립식앵글, 무볼트앵글, 경량랙, 중량랙 제품 안내.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <>
      <PageTitle eyebrow="제품 안내" lead="제품을 선택하면 구조와 규격 안내를 볼 수 있습니다. 원하는 크기로 맞춤 제작도 가능합니다.">
        취급 제품
      </PageTitle>
      <Container className="py-9 lg:py-16">
        <ProductCatalog headingLevel="h2" />
      </Container>
      <JointCompare />
    </>
  );
}
