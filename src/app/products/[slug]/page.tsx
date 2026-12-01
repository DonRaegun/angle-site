import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business, CONSULT, TBD } from "@/content/business";
import { productBySlug, products } from "@/content/products";
import { cases, filterCases } from "@/content/cases";
import { ButtonLink, Container, Eyebrow, Photo, SectionHead, TextLink } from "@/components/ui";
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
      <section className="border-b border-line bg-paper">
        <Container className="grid gap-8 py-10 lg:grid-cols-2 lg:gap-14 lg:py-14">
          <div className="lg:order-2 lg:self-center">
            <Eyebrow>
              <Link href="/products" className="hover:text-navy hover:underline">
                제품 안내
              </Link>
            </Eyebrow>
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
            <p className="mt-5 text-[15px] text-muted">
              원하는 크기로 맞춤 제작할 수 있습니다. 크기를 입력해 3D로 확인하는 설계 기능은 준비 중입니다.{" "}
              <Link href={`/design?product=${p.slug}`} className="font-bold text-navy underline">
                설계 기능 안내
              </Link>
            </p>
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

      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_16rem] lg:py-20">
        <section>
          <SectionHead eyebrow="제품 정보" title="구조와 규격" />
          {/* 전부 미확정인 항목은 줄째로 숨긴다 ("상담 시 안내" 줄이 여러 개 이어지지 않게). 일부만 미확정이면 그 부분만 상담 안내로 */}
          {known.length > 0 && (
            <dl className="border-t-2 border-navy">
              {known.map((s) => (
                <div key={s.title} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="font-bold">{s.title}</dt>
                  <dd>{s.body.replace(TBD, CONSULT)}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-4 text-[15px] text-muted">
            {unknown.length > 0 && `${unknown.map((s) => s.title).join(", ")} 등 `}세부 규격은 상담 시 안내해 드립니다. 궁금한 점은 전화로
            문의해 주세요.
          </p>
        </section>
        <nav aria-label="다른 제품" className="lg:pt-2">
          <p className="font-bold">다른 제품</p>
          <ul className="mt-3 border-t border-line">
            {products
              .filter((o) => o.slug !== p.slug)
              .map((o) => (
                <li key={o.slug} className="border-b border-line">
                  <Link href={`/products/${o.slug}`} className="flex min-h-12 items-center justify-between font-bold hover:text-navy">
                    {o.name}
                    <span aria-hidden="true" className="text-navy">
                      →
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </Container>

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
