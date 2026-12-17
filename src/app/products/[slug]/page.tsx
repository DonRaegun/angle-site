import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/content/products";
import { productBySlug } from "@/lib/siteProducts";
import { filterCases } from "@/content/cases";
import { allCases } from "@/lib/siteCases";
import { ButtonLink, Container, SectionHead, TextLink } from "@/components/ui";
import { ProductBody } from "@/components/ProductBody";
import { CaseList } from "@/components/CaseList";

// 모든 실제 slug는 generateStaticParams로 미리 생성됨. 없는 주소만 블로킹 렌더(404 화면).
export const instant = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = await productBySlug((await props.params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/products/${p.slug}` },
    // openGraph를 직접 쓰면 기본 공유 이미지가 빠지므로 제품 사진(없으면 기본 이미지)을 명시
    openGraph: { title: p.name, description: p.summary, images: [p.image?.src ?? "/opengraph-image.jpg"] },
  };
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const p = await productBySlug((await props.params).slug);
  if (!p) notFound();
  const related = filterCases(await allCases(), p.slug).slice(0, 3);

  return (
    <>
      {/* 제품 탭: 다른 제품으로 바로 이동 (전체 목록은 상단 메뉴 "제품 안내") */}
      <nav aria-label="제품 선택" className="border-b border-line bg-white">
        <Container>
          <ul className="flex justify-between overflow-x-auto text-[15px] font-bold whitespace-nowrap sm:-ml-4 sm:justify-start sm:gap-1 sm:text-base">
            {products.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/products/${o.slug}`}
                  aria-current={o.slug === p.slug ? "page" : undefined}
                  className="flex min-h-12 items-center border-b-[3px] border-transparent px-1 text-muted hover:text-navy aria-[current=page]:border-navy aria-[current=page]:text-navy sm:px-4"
                >
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      <ProductBody p={p} />

      <section className="bg-paper">
        <Container className="flex flex-col gap-4 py-7 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:py-12">
          <div>
            <h2 className="text-[20px] font-extrabold text-navy lg:text-[26px]">원하는 크기를 먼저 그려 보세요</h2>
            <p className="mt-1 text-muted lg:mt-2">치수를 넣으면 선반 모양을 돌려 보고 그대로 견적을 문의할 수 있습니다.</p>
          </div>
          <ButtonLink href={`/design?product=${p.slug}`} variant="accent" className="px-8">
            치수 넣어 보기
          </ButtonLink>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line">
          <Container className="py-9 lg:py-20">
            <SectionHead
              eyebrow="시공사례"
              title={`${p.name} 시공사례`}
              action={<TextLink href={`/cases?product=${p.slug}`}>전체 보기</TextLink>}
            />
            {/* 휴대폰은 두 건만 (나머지는 '전체 보기'), 태블릿 이상은 세 건 */}
            <div className="sm:hidden">
              <CaseList items={related.slice(0, 2)} />
            </div>
            <div className="max-sm:hidden">
              <CaseList items={related} />
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
