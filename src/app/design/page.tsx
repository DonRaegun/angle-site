import type { Metadata } from "next";
import { ButtonLink, Container, PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "맞춤 설계",
  description: "원하는 크기와 선반 단수를 입력해 3D로 확인하고 견적을 요청하는 맞춤 설계.",
  alternates: { canonical: "/design" },
};

// Phase 3에서 3D 설계 화면으로 교체한다. three.js는 이 라우트에서만 동적으로 불러온다.
export default function DesignPage() {
  return (
    <Container>
      <PageTitle lead="원하는 크기와 선반 단수를 입력하면 3D로 확인할 수 있는 기능을 준비하고 있습니다.">맞춤 설계</PageTitle>
      <div className="py-6">
        <p>지금은 견적 문의로 원하는 크기를 알려 주시면 확인 후 안내해 드립니다.</p>
        <ButtonLink href="/quote" className="mt-4">
          견적 문의
        </ButtonLink>
      </div>
    </Container>
  );
}
