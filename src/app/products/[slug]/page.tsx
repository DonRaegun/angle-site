import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { productBySlug, products } from "@/content/products";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, PageTitle, PhotoPlaceholder } from "@/components/ui";
import { CaseList } from "@/components/CaseList";

// 모든 실제 slug는 generateStaticParams로 미리 생성됨. 없는 주소만 블로킹 렌더(404 화면).
export const instant = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = productBySlug((await props.params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.summary },
  };
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const p = productBySlug((await props.params).slug);
  if (!p) notFound();
  const related = filterCases(cases, p.slug).slice(0, 3);

  return (
    <Container>
      <PageTitle lead={p.summary}>{p.name}</PageTitle>
      <div className="grid gap-8 py-6 lg:grid-cols-[1fr_20rem]">
        <div>
          <PhotoPlaceholder label="제품 사진 준비 중" />
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {p.sections.map((s) => (
              <div key={s.title} className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
                <dt className="font-bold">{s.title}</dt>
                <dd className="mt-1 sm:mt-0">{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="border border-line p-4">
            <p className="font-bold">원하는 크기로 제작할 수 있습니다</p>
            <p className="mt-1 text-sm text-muted">크기와 단수를 알려 주시면 확인 후 견적을 드립니다.</p>
            <div className="mt-4 grid gap-2">
              <ButtonLink href={`/design?product=${p.slug}`}>이 제품으로 설계하기</ButtonLink>
              <ButtonLink href="/quote" variant="secondary">
                견적 문의
              </ButtonLink>
            </div>
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="py-6">
          <h2 className="mb-4 text-xl font-bold">{p.name} 시공사례</h2>
          <CaseList items={related} />
        </section>
      )}
    </Container>
  );
}
