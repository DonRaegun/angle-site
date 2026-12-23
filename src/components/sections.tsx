import Link from "next/link";
import { business } from "@/content/business";
import { allProducts } from "@/lib/siteProducts";
import { ButtonLink, Container, Eyebrow, Photo } from "./ui";
import { ProductDrawing } from "./ProductDrawing";

// 올릴 물건별 추천 — 제품 이름을 몰라도 사진과 용도로 고르도록 홈에 보여 준다. 사업주 확인 필요(아래 짝짓기).
const picks = [
  { what: "옷·수납박스·생활용품", slug: "boltless-angle", why: "볼트 없이 조립하고 선반 높이 조절" },
  { what: "공구·부품·긴 물건", slug: "assembly-angle", why: "원하는 길이로 절단 제작" },
  { what: "매장 상품·서류·가벼운 박스", slug: "light-rack", why: "독립형·연결형으로 구성 가능" },
  { what: "무거운 짐·창고 보관", slug: "heavy-rack", why: "무거운 물품을 위한 보강 구조" },
] as const;

/** 무엇을 올릴지로 제품 고르기: 사진 → 용도 → 제품명. 휴대폰은 보조 설명 없이 두 칸. */
export async function ProductPicker() {
  const bySlug = new Map((await allProducts()).map((p) => [p.slug, p]));
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
      {picks.map((k) => {
        const p = bySlug.get(k.slug);
        if (!p) return null;
        return (
          <li key={k.slug}>
            <Link href={`/products/${k.slug}`} className="group block">
              <div className="overflow-hidden">
                {p.image ? (
                  <Photo img={p.image} ratio="aspect-[4/3] max-sm:aspect-[3/2]" className="transition-transform duration-300 group-hover:scale-[1.02]" />
                ) : (
                  <ProductDrawing slug={p.slug} className="transition-transform duration-300 group-hover:scale-[1.02]" />
                )}
              </div>
              {/* 휴대폰은 두 칸씩 놓여 한 칸만 두 줄로 넘어가면 제품 이름 줄이 어긋나므로 두 줄 높이를 잡아 둔다 */}
              <p className="mt-2 text-base leading-snug font-bold text-ink max-sm:min-h-[2.75em] sm:mt-4 sm:text-lg">{k.what}</p>
              <div className="mt-1 flex items-baseline justify-between gap-2 sm:border-b sm:border-line sm:pb-3">
                <span className="font-bold text-navy group-hover:underline sm:text-[17px]">{p.name}</span>
                <span aria-hidden="true" className="font-bold text-navy">
                  →
                </span>
              </div>
              <p className="mt-2 text-muted max-sm:hidden">{k.why}</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** 제품 카탈로그 — 사진·이름·특징. 휴대폰은 사진·이름만 두 칸씩 (설명은 제품 페이지에서) */
export async function ProductCatalog({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const products = await allProducts();
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.slug}>
          <Link href={`/products/${p.slug}`} className="group block">
            <div className="overflow-hidden">
              {p.image ? (
                <Photo img={p.image} ratio="aspect-[4/3] max-sm:aspect-[3/2]" className="transition-transform duration-300 group-hover:scale-[1.02]" />
              ) : (
                <ProductDrawing slug={p.slug} className="transition-transform duration-300 group-hover:scale-[1.02]" />
              )}
            </div>
            <div>
              <div className="mt-2 flex items-baseline justify-between gap-2 sm:mt-[18px] sm:gap-4 sm:border-b sm:border-line sm:pb-3">
                <H className="text-lg font-bold group-hover:text-navy sm:text-[22px]">{p.name}</H>
                <span aria-hidden="true" className="font-bold text-navy">
                  →
                </span>
              </div>
              <p className="mt-2 text-muted max-sm:hidden">{p.summary}</p>
              <ul className="mt-4 mb-4 hidden gap-1 text-base font-bold text-ink sm:grid">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    {/* 두 줄로 넘어가도 표시가 첫 줄 가운데에 오게 */}
                    <span aria-hidden="true" className="mt-[0.7em] h-[2px] w-3 shrink-0 bg-navy" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** 문의부터 수령·설치까지 진행 순서 */
export function ProcessSection() {
  const steps = [
    // 사업주 확인(2026-12-01): 보통 손님이 치수를 재 오면 바로 견적, 현장에 따라 방문 확인, 직접 수령도 있음
    // 첫 화면이 "치수를 몰라도 괜찮습니다"라서 여기서도 치수를 먼저 요구하지 않는다
    { title: "상담", body: "무엇을 보관하실지 알려 주세요. 치수도 함께 상담해 드립니다." },
    { title: "견적", body: "용도와 크기에 맞춰 견적을 안내해 드립니다." },
    { title: "제작", body: "정해진 치수에 맞춰 제작합니다." },
    { title: "수령·설치", body: "직접 수령 또는 출장 설치. 설치비는 견적에 안내해 드립니다." },
  ];
  return (
    <section className="bg-paper">
      <Container className="py-7 lg:py-[72px]">
        <Eyebrow>진행 순서</Eyebrow>
        <h2 className="text-[26px] font-extrabold lg:text-[34px]">상담부터 설치까지</h2>
        {/* 휴대폰에서도 2×2 — 한 줄씩 쌓으면 한 화면을 넘는다 */}
        <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 lg:mt-10 lg:grid-cols-4 lg:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-steel-200 pt-3 lg:pt-5 lg:pr-8">
              <span className="text-[22px] leading-none font-extrabold text-accent tabular-nums lg:text-[40px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-1 text-lg font-bold lg:mt-3 lg:text-xl">{s.title}</p>
              <p className="mt-1.5 break-keep text-base text-muted lg:mt-2">{s.body}</p>
            </li>
          ))}
        </ol>
        {/* 진행 순서를 다 읽은 PC 손님의 마지막 문의 자리. 휴대폰은 하단 고정 바가 있다 */}
        <div className="mt-10 hidden items-center justify-between gap-8 border-t-2 border-steel-200 pt-8 lg:flex">
          <div>
            <p className="text-lg">어떤 선반이 맞을지 고민되시나요?</p>
            {business.phone && (
              <a href={`tel:${business.phone}`} className="mt-1 inline-flex min-h-11 items-center gap-3 font-bold">
                전화 상담
                <span className="text-[28px] font-extrabold tabular-nums text-navy">{business.phoneDisplay}</span>
              </a>
            )}
          </div>
          <ButtonLink href="/quote" variant="accent" className="min-h-14 px-8 text-[18px]">
            견적 문의하기
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
