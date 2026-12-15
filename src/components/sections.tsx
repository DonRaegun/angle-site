import Link from "next/link";
import { products as productList } from "@/content/products";
import { allProducts } from "@/lib/siteProducts";
import { services } from "@/content/services";
import { Container, Eyebrow, Photo } from "./ui";
import { ProductDrawing } from "./ProductDrawing";

/** 서비스 — 왼쪽 제목·설명, 오른쪽 번호 목록 (제품 4열과 겹치지 않는 비대칭 배치) */
export function ServiceSection({ eyebrow = "제공 서비스" }: { eyebrow?: string }) {
  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-[26px] font-extrabold lg:text-[34px]">
          공간에 맞춰 자르고,
          <br />
          조립해 드립니다
        </h2>
        <p className="mt-4 text-muted">
          미리 만들어 둔 제품이 아니라, 설치할 공간에 맞춰 앵글을 잘라 제작하고, 원하시면 출장 설치도 맡기실 수 있습니다.
        </p>
      </div>
      <ol className="border-t-2 border-navy">
        {services.map((s) => (
          <li key={s.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-b border-line py-5">
            <span className="text-[15px] font-bold tabular-nums text-steel-300">{s.no}</span>
            <span>
              <span className="block text-xl font-bold">{s.title}</span>
              <span className="mt-1 block text-[15px] text-muted">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// 용도별 추천 제품 — 제품 이름을 몰라도 쓰는 곳으로 찾도록. 사업주 확인 필요(아래 매핑).
const uses = [
  { title: "가정·베란다", slugs: ["assembly-angle", "boltless-angle"] },
  { title: "사무실·매장", slugs: ["boltless-angle", "light-rack"] },
  { title: "공장·작업장", slugs: ["light-rack", "heavy-rack"] },
  { title: "창고·물류", slugs: ["heavy-rack", "light-rack"] },
] as const;

/** 용도별 찾기 — 쓰는 곳을 고르면 어울리는 제품으로 연결 */
export function UseFinder() {
  return (
    <ul className="grid max-sm:border-t max-sm:border-line sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
      {uses.map((u) => (
        // 휴대폰은 한 줄(쓰는 곳 + 제품 버튼)로 짧게
        <li key={u.title} className="border-line max-sm:grid max-sm:grid-cols-[6rem_minmax(0,1fr)] max-sm:items-center max-sm:gap-3 max-sm:border-b max-sm:py-2 sm:border sm:px-4 sm:py-3">
          <h3 className="font-bold sm:text-lg">{u.title}</h3>
          <ul className="grid gap-2 max-sm:grid-cols-2 sm:flex sm:flex-wrap sm:gap-x-4 sm:gap-y-0">
            {u.slugs.map((s) => (
              <li key={s}>
                <Link href={`/products/${s}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-navy hover:underline max-sm:w-full max-sm:justify-center max-sm:border max-sm:border-line max-sm:text-[15px]">
                  {productList.find((p) => p.slug === s)?.name}
                  <span aria-hidden="true" className="max-sm:hidden">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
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
              <p className="mt-3 text-muted max-sm:hidden">{p.summary}</p>
              <ul className="mt-4 mb-4 hidden gap-1 text-[15px] font-bold text-ink sm:grid">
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
              <p className="mt-1.5 break-keep text-[15px] text-white/90 lg:mt-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
