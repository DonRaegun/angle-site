import type { CSSProperties } from "react";
import { business, CONSULT, TBD } from "@/content/business";
import type { SiteProduct } from "@/lib/siteProducts";
import { ButtonLink, Container, Photo, SectionHead } from "./ui";
import { ProductDrawing } from "./ProductDrawing";

/** 제품 페이지 본문 (소개 · 사진 카드 구역 · 구조와 규격). 손님 화면과 관리자 미리보기가 같이 쓴다 */
export function ProductBody({ p }: { p: Pick<SiteProduct, "slug" | "name" | "summary" | "features" | "image" | "zones" | "sections"> }) {
  const known = p.sections.filter((s) => s.body !== TBD);
  const unknown = p.sections.filter((s) => s.body === TBD);
  // 사진이 3장 이하인 묶음 둘(620·420)은 PC에서 좌우로 놓는다. 칸 폭은 사진 수에 비례
  const sideBySide = (groups: (typeof p.zones)[number]["groups"]) => groups.length === 2 && groups.every((g) => g.items.length <= 3);
  return (
    <>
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
              <ButtonLink href={`/quote?type=custom&product=${p.slug}`} variant="accent" className="px-8">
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

      {p.zones.map((z) => (
        <section key={z.key} className="border-b border-line">
          <Container className="py-9 lg:py-16">
            <SectionHead eyebrow="제품 구성" title={z.title} lead={z.lead || undefined} />
            <div
              className={`grid gap-10 ${sideBySide(z.groups) ? "lg:grid-cols-(--cols)" : ""}`}
              style={{ "--cols": z.groups.map((g) => `minmax(0,${g.items.length}fr)`).join(" ") } as CSSProperties}
            >
              {z.groups.map((g, gi) => (
                <div key={gi}>
                  <h3 className="mb-4 border-b-2 border-navy pb-2 text-xl font-extrabold">{g.title}</h3>
                  <ul className={`grid gap-4 sm:grid-cols-4 lg:gap-6 ${g.items.length === 3 ? "grid-cols-3" : "grid-cols-2"} ${sideBySide(z.groups) ? (g.items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2") : ""}`}>
                    {g.items.map((x, xi) => (
                      <li key={xi}>
                        <Photo img={x.img} ratio="aspect-square" className="border border-line bg-white" />
                        <p className="mt-3 text-center font-bold">{x.label}</p>
                        {x.note && <p className="mt-1 text-center text-sm text-muted">{x.note}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Container>
        </section>
      ))}

      <Container className="py-9 lg:py-20">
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
    </>
  );
}
