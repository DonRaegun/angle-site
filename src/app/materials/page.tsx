import type { Metadata } from "next";
import { materialCategories } from "@/content/materials";
import { ButtonLink, Container, PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "자재 판매",
  description: "기둥, 타공앵글 자재, 빔, 선반, 합판, 철판, 볼트·너트, 보강대 등 앵글 관련 자재 판매와 절단 가공.",
  alternates: { canonical: "/materials" },
};

export default function MaterialsPage() {
  return (
    <Container>
      <PageTitle lead="필요한 자재만 따로 구매할 수 있습니다. 원하는 길이로 절단해 드립니다.">자재 판매</PageTitle>
      <div className="py-6">
        <ul className="divide-y divide-line border-y border-line">
          {materialCategories.map((c) => (
            <li key={c.id} className="py-4 sm:grid sm:grid-cols-[12rem_1fr]">
              <h2 className="font-bold">{c.name}</h2>
              {c.items.length === 0 ? (
                <p className="text-muted">품목·규격 안내 준비 중</p>
              ) : (
                <ul>
                  {c.items.map((i) => (
                    <li key={i.id}>
                      {i.name} {i.spec} ({i.unit})
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 border border-line p-4">
          <p className="font-bold">자재 구매 문의</p>
          <p className="mt-1 text-muted">자재 이름, 규격, 수량을 알려 주시면 재고와 가격을 확인해 안내해 드립니다.</p>
          <ButtonLink href="/quote?type=materials" className="mt-4">
            자재 구매 문의
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
