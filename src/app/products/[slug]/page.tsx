import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business, CONSULT, TBD } from "@/content/business";
import { productBySlug, products } from "@/content/products";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, Photo, SectionHead, TextLink } from "@/components/ui";
import { CaseList } from "@/components/CaseList";
import { ProductDrawing } from "@/components/ProductDrawing";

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
    // openGraph를 직접 쓰면 기본 공유 이미지가 빠지므로 제품 사진(없으면 기본 이미지)을 명시
    openGraph: { title: p.name, description: p.summary, images: [p.image?.src ?? "/opengraph-image.jpg"] },
  };
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const p = productBySlug((await props.params).slug);
  if (!p) notFound();
  const related = filterCases(cases, p.slug).slice(0, 3);

  const known = p.sections.filter((s) => s.body !== TBD);
  const unknown = p.sections.filter((s) => s.body === TBD);

  return (
    <>
      {/* 제품 탭: 목록으로 돌아가기와 다른 제품 이동을 한 곳에서 */}
      <nav aria-label="제품 선택" className="border-b border-line bg-white">
        <Container>
          <ul className="flex justify-between overflow-x-auto text-[14px] font-bold whitespace-nowrap sm:justify-start sm:gap-1 sm:text-base">
            <li className="border-r border-line pr-1 sm:mr-2 sm:pr-2">
              <Link href="/products" className="flex min-h-12 items-center px-1 text-muted hover:text-navy sm:px-2">
                ← 전체
              </Link>
            </li>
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

      <section className="border-b border-line bg-paper">
        <Container className="grid gap-8 py-10 lg:grid-cols-2 lg:gap-14 lg:py-14">
          <div className="lg:order-2 lg:self-center">
            <h1 className="text-[32px] font-extrabold lg:text-[40px]">{p.name}</h1>
            <p className="mt-4 text-[17px] text-muted lg:text-lg">{p.summary}</p>
            <ul className="mt-6 grid gap-2 border-t border-line pt-6 font-bold">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-[2px] w-4 bg-navy" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/quote" variant="accent" className="px-8">
                견적 문의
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
            <p className="mt-5 text-[15px] text-muted">공간과 용도를 알려 주시면 알맞은 크기와 구성으로 안내해 드립니다.</p>
          </div>
          {p.image ? (
            <Photo img={p.image} eager className="order-first lg:order-1" />
          ) : (
            <ProductDrawing slug={p.slug} className="order-first lg:order-1" />
          )}
        </Container>
      </section>

      {p.variantGroups && (
        <section className="border-b border-line">
          <Container className="py-12 lg:py-16">
            <SectionHead eyebrow="규격·색상" title="앵글 종류" lead={p.variantsNote} />
            <div className="grid gap-10">
              {p.variantGroups.map((g) => (
                <div key={g.title}>
                  <h3 className="mb-4 border-b-2 border-navy pb-2 text-xl font-extrabold">{g.title}</h3>
                  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">
                    {g.items.map((x) => (
                      <li key={x.label}>
                        <Photo img={x.img} ratio="aspect-square" className="border border-line bg-white" />
                        <p className="mt-3 text-center font-bold">{x.label}</p>
                        {x.note && <p className="mt-1 text-center text-xs text-muted">{x.note}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      <Container className="py-14 lg:py-20">
        <section>
          <SectionHead eyebrow="제품 정보" title="구조와 규격" />
          {/* 전부 미확정인 항목은 줄째로 숨긴다 ("상담 시 안내" 줄이 여러 개 이어지지 않게). 일부만 미확정이면 그 부분만 상담 안내로 */}
          {known.length > 0 && (
            <dl className="border-t-2 border-navy">
              {known.map((s) => (
                <div key={s.title} className="grid border-b border-line sm:grid-cols-[14rem_1fr]">
                  <dt className="px-4 pt-4 font-bold text-navy sm:bg-paper sm:py-5">{s.title}</dt>
                  <dd className="px-4 pt-1 pb-4 sm:px-6 sm:py-5">{s.body.replace(TBD, CONSULT)}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-4 text-[15px] text-muted">
            {unknown.length > 0 && `${unknown.map((s) => s.title).join(", ")} 등 `}세부 규격은 상담 시 안내해 드립니다. 궁금한 점은 전화로
            문의해 주세요.
          </p>
        </section>
      </Container>

      <section className="on-dark bg-navy-deep text-white">
        <Container className="flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between lg:py-12">
          <div>
            <h2 className="text-[22px] font-extrabold lg:text-[26px]">원하는 크기를 먼저 그려 보세요</h2>
            <p className="mt-2 text-steel-300">치수를 넣으면 선반 모양을 돌려 보고 그대로 견적을 문의할 수 있습니다.</p>
          </div>
          <ButtonLink href="/design" variant="accent" className="px-8">
            치수 넣어 보기
          </ButtonLink>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line">
          <Container className="py-14 lg:py-20">
            <SectionHead
              eyebrow="시공사례"
              title={`${p.name} 시공사례`}
              action={<TextLink href={`/cases?product=${p.slug}`}>전체 보기</TextLink>}
            />
            <CaseList items={related} />
          </Container>
        </section>
      )}
    </>
  );
}
