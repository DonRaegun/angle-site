import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allCases, caseBySlug } from "@/lib/siteCases";
import { productBySlug } from "@/content/products";
import { ButtonLink, Container, Eyebrow, Photo, SampleBadge, TextLink } from "@/components/ui";
import { CaseGallery } from "@/components/CaseGallery";

// 모든 실제 slug는 generateStaticParams로 미리 생성됨. 없는 주소만 블로킹 렌더(404 화면).
export const instant = false;

export async function generateStaticParams() {
  return (await allCases()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/cases/[slug]">): Promise<Metadata> {
  const c = await caseBySlug((await props.params).slug);
  if (!c) return {};
  const description = [c.kind, c.purpose, c.region].filter(Boolean).join(" · ");
  return {
    title: c.title,
    description,
    alternates: { canonical: `/cases/${c.slug}` },
    openGraph: { title: c.title, description, images: c.images[0] ? [c.images[0].src] : undefined },
    // robots 키를 undefined로 넣으면 레이아웃의 공개 전 noindex를 덮어쓴다 — 예시 사례일 때만 넣음
    ...(c.isSample ? { robots: { index: false } } : {}),
  };
}

export default async function CasePage(props: PageProps<"/cases/[slug]">) {
  const c = await caseBySlug((await props.params).slug);
  if (!c) notFound();
  const product = c.product ? productBySlug(c.product) : undefined;
  // 다른 사례 3건 — 같은 제품 먼저 (사례를 보고 끝나지 않게)
  const others = (await allCases())
    .filter((o) => o.slug !== c.slug && !o.isSample)
    .sort((a, b) => Number(b.product === c.product && !!c.product) - Number(a.product === c.product && !!c.product))
    .slice(0, 3);

  // 어떤 사례를 보고 온 문의인지 알 수 있게 사례 이름을 견적서로 넘긴다
  const quote = new URLSearchParams({ type: "custom", ...(c.product && { product: c.product }), case: c.title });

  return (
    <Container className="py-10 lg:py-14">
      <Eyebrow>
        <Link href="/cases" className="hover:text-navy hover:underline">
          시공사례
        </Link>
      </Eyebrow>
      <h1 className="text-[28px] font-extrabold lg:text-[40px]">
        {c.title}
        {c.isSample && <SampleBadge />}
      </h1>
      <p className="mt-2 text-muted">{[c.kind, c.purpose, c.region].filter(Boolean).join(" · ")}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div className="grid gap-4">
          <CaseGallery images={c.images} />
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <dl className="grid grid-cols-[5rem_1fr] gap-y-3 border-t-2 border-navy pt-5">
            <dt className="font-bold">제품</dt>
            <dd>
              {product ? (
                <Link href={`/products/${product.slug}`} className="font-bold text-navy underline">
                  {product.name}
                </Link>
              ) : (
                c.kind
              )}
            </dd>
            <dt className="font-bold">용도</dt>
            <dd>{c.purpose}</dd>
            {/* 확인 전 항목은 비워 두면 숨김 */}
            {c.region && (
              <>
                <dt className="font-bold">지역</dt>
                <dd>{c.region}</dd>
              </>
            )}
            {c.spec && (
              <>
                <dt className="font-bold">규격</dt>
                <dd>{c.spec}</dd>
              </>
            )}
            <dt className="font-bold">등록일</dt>
            <dd className="tabular-nums">{c.date}</dd>
          </dl>
          {c.work && (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="font-bold">작업 내용</h2>
              <p className="mt-2 text-muted">{c.work}</p>
            </div>
          )}
          <ButtonLink href={`/quote?${quote}`} variant="accent" className="mt-8 w-full">
            비슷한 제작 견적 문의
          </ButtonLink>
          <TextLink href="/cases" className="mt-3">
            목록으로
          </TextLink>
        </aside>
      </div>

      {others.length > 0 && (
        <section className="mt-14 border-t border-line pt-10">
          <h2 className="text-xl font-extrabold">다른 시공사례</h2>
          {/* 휴대폰은 두 칸: 세 칸이면 제목이 잘려서 세 번째는 숨김 */}
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6">
            {others.map((o) => (
              <li key={o.slug} className="max-sm:nth-3:hidden">
                <Link href={`/cases/${o.slug}`} className="group block">
                  <div className="overflow-hidden">
                    <Photo img={o.images[0]} label="사진 준비 중" className="transition-transform duration-300 group-hover:scale-[1.02]" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-[15px] font-bold group-hover:text-navy sm:text-base">{o.title}</p>
                </Link>
              </li>
            ))}
          </ul>
          <TextLink href="/cases" className="mt-4">
            시공사례 전체 보기
          </TextLink>
        </section>
      )}
    </Container>
  );
}
