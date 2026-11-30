import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseBySlug, cases } from "@/content/cases";
import { productBySlug } from "@/content/products";
import { ButtonLink, Container, PageTitle, PhotoPlaceholder, SampleBadge } from "@/components/ui";

// 모든 실제 slug는 generateStaticParams로 미리 생성됨. 없는 주소만 블로킹 렌더(404 화면).
export const instant = false;

export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/cases/[slug]">): Promise<Metadata> {
  const c = caseBySlug((await props.params).slug);
  if (!c) return {};
  const description = `${productBySlug(c.product)?.name} · ${c.purpose} · ${c.region}`;
  return {
    title: c.title,
    description,
    alternates: { canonical: `/cases/${c.slug}` },
    openGraph: { title: c.title, description, images: c.images[0] ? [c.images[0].src] : undefined },
    robots: c.isSample ? { index: false } : undefined,
  };
}

export default async function CasePage(props: PageProps<"/cases/[slug]">) {
  const c = caseBySlug((await props.params).slug);
  if (!c) notFound();
  const product = productBySlug(c.product);

  return (
    <Container>
      <PageTitle>
        {c.title}
        {c.isSample && <SampleBadge />}
      </PageTitle>
      <div className="grid gap-8 py-6 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-4">
          {c.images.length === 0 && <PhotoPlaceholder />}
          {c.images.map((img) => (
            // 사진을 누르면 원본을 열어 확대(모바일은 기본 핀치 확대)
            <a key={img.src} href={img.src} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element -- D-08 */}
              <img src={img.src} alt={img.alt} loading="lazy" className="w-full" />
            </a>
          ))}
        </div>
        <aside>
          <dl className="grid grid-cols-[5rem_1fr] gap-y-2 border-y border-line py-4">
            <dt className="font-bold">제품</dt>
            <dd>{product && <Link href={`/products/${product.slug}`} className="text-navy underline">{product.name}</Link>}</dd>
            <dt className="font-bold">용도</dt>
            <dd>{c.purpose}</dd>
            <dt className="font-bold">지역</dt>
            <dd>{c.region}</dd>
            <dt className="font-bold">규격</dt>
            <dd>{c.spec}</dd>
            <dt className="font-bold">등록일</dt>
            <dd>{c.date}</dd>
          </dl>
          <h2 className="mt-4 font-bold">작업 내용</h2>
          <p className="mt-1">{c.work}</p>
          <ButtonLink href="/quote" className="mt-6 w-full">
            비슷한 제작 견적 문의
          </ButtonLink>
        </aside>
      </div>
      <p className="pb-6">
        <Link href="/cases" className="inline-flex min-h-11 items-center text-navy underline">
          목록으로
        </Link>
      </p>
    </Container>
  );
}
