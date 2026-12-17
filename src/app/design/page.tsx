import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui";
import { DesignTool, DesignToolFromParams } from "@/components/DesignTool";

export const metadata: Metadata = {
  title: "3D 치수 보기",
  description: "설치할 공간과 용도에 맞춘 앵글·랙 맞춤 제작 상담.",
  alternates: { canonical: "/design" },
};

// 맞춤 제작 페이지: 설계 도구(2D 선 그림).
export default function DesignPage() {
  return (
    <>
      {/* 도구가 첫 화면에 바로 보이게 제목 띠 없이 */}
      <Container className="pt-6 pb-12 lg:pt-10 lg:pb-16">
        <h1 className="text-[26px] font-extrabold lg:text-[32px]">치수를 넣어 3D로 미리 보기</h1>
        <p className="mt-1 text-muted">설치할 공간의 치수를 넣으면 선반 모양을 그려 드립니다.</p>
        <p className="mt-1 mb-5 text-[14px] text-muted lg:text-[15px]">① 크기 입력 → ② 완성 모습 확인 → ③ 견적 요청</p>
        {/* 주소의 ?product= 를 읽는 부분만 클라이언트에서 — 미리 그려 둔 화면은 제품을 안 고른 상태 */}
        <Suspense fallback={<DesignTool />}>
          <DesignToolFromParams />
        </Suspense>
      </Container>
    </>
  );
}
