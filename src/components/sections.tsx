import Link from "next/link";
import { allProducts } from "@/lib/siteProducts";
import { Container, Eyebrow, Photo } from "./ui";
import { ProductDrawing } from "./ProductDrawing";

// 올릴 물건별 추천 — 제품 이름을 몰라도 고르도록 홈에 보여 준다. 사업주 확인 필요(아래 짝짓기).
const picks = [
  { what: "옷·수납박스·생활용품", slug: "boltless-angle", why: "볼트 없이 끼워 조립" },
  { what: "공구·부품·긴 물건", slug: "assembly-angle", why: "길이·높이를 원하는 대로" },
  { what: "매장 상품·서류·가벼운 박스", slug: "light-rack", why: "기둥과 빔으로 튼튼하게" },
  { what: "무거운 짐·창고 보관", slug: "heavy-rack", why: "무거운 물건에 맞는 구조" },
] as const;

/** 무엇을 올릴지로 제품 고르기 */
export async function ProductPicker() {
  const names = new Map((await allProducts()).map((p) => [p.slug, p.name]));
  return (
    <div className="mb-6 sm:mb-10">
      <p className="mb-2 text-lg font-bold">무엇을 올리실 건가요?</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {picks.map((k) => (
          <li key={k.slug}>
            <Link href={`/products/${k.slug}`} className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 rounded border border-line bg-white px-4 py-2 hover:border-navy">
              <span className="font-bold">{k.what}</span>
              <span className="text-[15px] text-muted">
                <b className="text-navy">{names.get(k.slug)}</b> · {k.why} →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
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
                  <li key={f} className="flex items-center gap-2">
                    <span aria-hidden="true" className="h-[2px] w-3 bg-navy" />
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
    { title: "문의", body: "전화나 방문으로 용도와 치수를 알려 주세요." },
    { title: "견적", body: "바로 견적을 안내해 드립니다." },
    { title: "제작", body: "필요한 길이로 잘라 만듭니다." },
    { title: "수령·설치", body: "직접 수령 또는 출장 설치. 설치비는 견적에 안내해 드립니다." },
  ];
  return (
    <section className="on-dark relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="bg-holes-dark absolute inset-0" />
      <Container className="relative py-7 lg:py-[72px]">
        <Eyebrow dark>진행 순서</Eyebrow>
        <h2 className="text-[26px] font-extrabold lg:text-[34px]">치수만 알려 주시면 바로 견적</h2>
        {/* 휴대폰에서도 2×2 — 한 줄씩 쌓으면 한 화면을 넘는다 */}
        <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 lg:mt-10 lg:grid-cols-4 lg:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-white/30 pt-3 lg:pt-5 lg:pr-8">
              <span className="text-[22px] leading-none font-extrabold text-white/40 tabular-nums lg:text-[40px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-1 text-lg font-bold lg:mt-3 lg:text-xl">{s.title}</p>
              <p className="mt-1.5 break-keep text-base text-white/90 lg:mt-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
