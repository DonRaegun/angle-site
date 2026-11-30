import type { Metadata } from "next";
import { materialCategories } from "@/content/materials";
import { business } from "@/content/business";
import { ButtonLink, Container, PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "자재 판매",
  description: "기둥, 조립식앵글 자재, 빔, 선반, 합판, 철판, 볼트·너트, 보강대 등 앵글 관련 자재 판매와 절단 가공.",
  alternates: { canonical: "/materials" },
};

export default function MaterialsPage() {
  return (
    <>
      <PageTitle eyebrow="자재 판매" lead="필요한 자재만 따로 구매할 수 있습니다. 원하는 길이로 절단·가공해 드립니다.">
        자재 판매·가공
      </PageTitle>
      <Container className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:py-16">
        <section aria-labelledby="cats">
          <h2 id="cats" className="text-[24px] font-extrabold lg:text-[28px]">
            자재 분류
          </h2>
          {/* 표 형태의 카탈로그 격자 (테두리 겹침 없이 1px 선) */}
          <ul className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {materialCategories.map((c, i) => (
              <li key={c.id} className="bg-white p-5">
                <span className="text-sm font-bold tabular-nums text-steel-300">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-1 text-lg font-extrabold">{c.name}</h3>
                {c.items.length === 0 ? (
                  <p className="mt-1 text-[15px] text-muted">품목·규격 안내 준비 중</p>
                ) : (
                  <ul className="mt-2 text-[15px]">
                    {c.items.map((it) => (
                      <li key={it.id}>
                        {it.name} {it.spec} ({it.unit})
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
        <aside className="self-start border-t-4 border-navy bg-paper p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-extrabold">자재 구매 문의</h2>
          <p className="mt-2 text-[15px] text-muted">자재 이름, 규격, 수량, 필요한 길이를 알려 주시면 재고와 가격을 확인해 안내해 드립니다.</p>
          <div className="mt-6 grid gap-2">
            <ButtonLink href="/quote?type=materials" variant="accent">
              자재 구매 문의
            </ButtonLink>
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className="inline-flex min-h-12 items-center justify-center rounded border border-navy px-6 font-bold tabular-nums text-navy hover:bg-white"
              >
                전화 {business.phoneDisplay}
              </a>
            )}
          </div>
        </aside>
      </Container>
    </>
  );
}
