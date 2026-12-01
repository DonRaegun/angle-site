import Link from "next/link";
import { business } from "@/content/business";
import { products } from "@/content/products";
import { services } from "@/content/services";
import { ButtonLink, Container, Eyebrow, Photo, TextLink } from "./ui";
import { ProductDrawing } from "./ProductDrawing";

/** 서비스 3종 — 왼쪽 제목·설명, 오른쪽 번호 목록 (제품 4열과 겹치지 않는 비대칭 배치) */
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
          미리 만들어 둔 제품이 아니라, 설치할 공간에 맞춰 앵글을 잘라 제작하고 출장 설치까지 해 드립니다.
        </p>
      </div>
      <ol className="border-t-2 border-navy">
        {services.map((s) => (
          <li key={s.title} className="border-b border-line">
            <Link
              href={s.href}
              className="group grid min-h-[88px] grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 py-4"
            >
              <span className="text-[15px] font-bold tabular-nums text-steel-300">{s.no}</span>
              <span>
                <span className="block text-xl font-bold group-hover:text-navy">{s.title}</span>
                <span className="mt-1 block text-[15px] text-muted">{s.body}</span>
              </span>
              <span aria-hidden="true" className="font-bold text-navy">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 제품 카탈로그 — 사진·이름·특징. 모바일은 가로형 목록으로 짧게 */
export function ProductCatalog({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.slug} className="border-b border-line pb-5 last:border-0 sm:border-0 sm:pb-0">
          <Link href={`/products/${p.slug}`} className="group grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-4 sm:block">
            <div className="overflow-hidden">
              {p.image ? (
                <Photo img={p.image} className="transition-transform duration-300 group-hover:scale-[1.02]" />
              ) : (
                <ProductDrawing slug={p.slug} className="transition-transform duration-300 group-hover:scale-[1.02]" />
              )}
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-4 sm:mt-[18px] sm:border-b sm:border-line sm:pb-3">
                <H className="text-lg font-bold group-hover:text-navy sm:text-[22px]">{p.name}</H>
                <span aria-hidden="true" className="font-bold text-navy">
                  →
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-[15px] text-muted sm:mt-3 sm:line-clamp-none sm:text-base">{p.summary}</p>
              <ul className="mt-4 hidden gap-1 text-[15px] font-bold text-ink sm:grid">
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
    { title: "문의", body: "전화나 방문으로 용도와 치수(가로·깊이·높이·단수)를 알려 주세요." },
    { title: "견적", body: "알려 주신 치수로 바로 견적을 안내해 드립니다. 현장에 따라 방문해 확인하기도 합니다." },
    { title: "제작", body: "앵글을 필요한 길이로 잘라 맞춤 제작합니다." },
    { title: "수령·설치", body: "가게에서 직접 가져가시거나 출장 설치를 맡기실 수 있습니다." },
  ];
  return (
    <section className="on-dark relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="bg-holes-dark absolute inset-0" />
      <Container className="relative py-12 lg:py-[72px]">
        <Eyebrow dark>진행 순서</Eyebrow>
        <h2 className="text-[26px] font-extrabold lg:text-[34px]">치수만 알려 주시면 바로 견적</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-white/30 pt-5 lg:pr-8">
              <span className="text-[40px] leading-none font-extrabold text-white/25 tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 text-xl font-bold">{s.title}</p>
              <p className="mt-2 break-keep text-[15px] text-steel-200">{s.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/** 개인·사업체 고객별 이용 경로 */
export function CustomerPaths() {
  const paths = [
    {
      who: "개인 고객",
      title: "생활 공간에 맞춘 수납",
      places: "베란다 · 다용도실 · 가정용 창고",
      body: "설치할 공간의 크기와 보관할 물품에 맞춰 필요한 선반을 제작합니다.",
      link: { href: "/design", label: "맞춤 제작 안내", variant: "secondary" as const },
    },
    {
      who: "사업체 고객",
      title: "사업장에 맞춘 보관 설비",
      places: "매장 · 물류창고 · 작업장",
      body: "상품 진열과 물품 보관 등 작업 환경에 맞는 앵글과 랙을 상담해 드립니다. 현장 방문 상담과 출장 조립·설치도 가능합니다.",
      link: { href: "/quote?type=custom", label: "사업체 견적 상담", variant: "accent" as const },
    },
  ];
  return (
    <div className="grid border border-line lg:grid-cols-2">
      {paths.map((p, i) => (
        <section
          key={p.who}
          className={`flex flex-col p-6 sm:p-10 ${i === 1 ? "border-t border-line bg-paper lg:border-t-0 lg:border-l" : ""}`}
        >
          <p className="text-sm font-bold text-navy">{p.who}</p>
          <h3 className="mt-2 text-[22px] font-bold lg:text-[24px]">{p.title}</h3>
          <p className="mt-3 font-bold text-ink">{p.places}</p>
          <p className="mt-2 flex-1 text-muted">{p.body}</p>
          <ButtonLink href={p.link.href} variant={p.link.variant} className="mt-6 self-start">
            {p.link.label}
          </ButtonLink>
        </section>
      ))}
    </div>
  );
}

/**
 * 3D 맞춤 설계 소개 — 개발 중임을 분명히 표시 (완성된 기능처럼 보이지 않게).
 * compact: 메인용 짧은 띠 / 기본: /design 페이지용 전체 설명
 */
export function DesignTeaser({ headingLevel = "h2", compact = false }: { headingLevel?: "h1" | "h2"; compact?: boolean }) {
  const H = headingLevel;
  const status = (
    <p className="inline-flex items-center border border-steel-300/60 px-3 py-1 text-sm font-bold text-steel-300">
      개발 중 · 아직 사용할 수 없습니다
    </p>
  );
  const call = (className: string) =>
    business.phone && (
      <a href={`tel:${business.phone}`} className={className}>
        맞춤 제작 상담 {business.phoneDisplay}
      </a>
    );

  if (compact)
    return (
      <section className="on-dark bg-navy-deep text-white">
        <Container className="grid gap-6 py-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:py-10">
          <div>
            {status}
            <H className="mt-4 text-[24px] font-bold lg:text-[28px]">원하는 앵글을 직접 설계하는 기능을 준비하고 있습니다</H>
            <p className="mt-3 max-w-[640px] text-steel-300">
              앵글 종류와 크기, 선반 단수를 정해 완성된 형태를 3D로 확인하는 맞춤 설계 기능을 개발하고 있습니다. 현재는 전화로
              맞춤 제작 상담이 가능합니다.
            </p>
          </div>
          <div className="flex flex-col items-start gap-1 lg:items-end">
            {call("inline-flex min-h-11 items-center font-bold tabular-nums text-white hover:underline")}
            <TextLink href="/design" className="text-white">
              설계 기능 안내
            </TextLink>
          </div>
        </Container>
      </section>
    );

  const steps = [
    { no: "1", title: "제품과 크기 입력", body: "제품을 고르고 가로·깊이·높이(mm)와 선반 단수를 입력합니다." },
    { no: "2", title: "3D로 구조 확인", body: "입력한 크기대로 선반 구조를 돌려 보며 확인합니다." },
    { no: "3", title: "설계 그대로 견적 요청", body: "확인한 설계가 견적 문의에 자동으로 첨부됩니다." },
  ];
  return (
    <section className="on-dark bg-navy-deep text-white">
      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center lg:py-20">
        <div>
          {status}
          <H className="mt-5 text-[28px] font-extrabold lg:text-[40px]">
            크기를 입력하면
            <br />
            3D로 확인하는 맞춤 설계
          </H>
          <p className="mt-4 max-w-[560px] text-[17px] text-steel-300">
            원하는 크기의 선반을 직접 설계하고 그대로 견적을 요청하는 기능을 준비하고 있습니다. 지금은 전화로 크기를 알려
            주시면 확인 후 안내해 드립니다.
          </p>
          <ol className="mt-8 grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3">
            {steps.map((s) => (
              <li key={s.no}>
                <span className="text-[15px] font-bold tabular-nums text-steel-300">단계 {s.no}</span>
                <p className="mt-1 font-bold">{s.title}</p>
                <p className="mt-1 text-[15px] text-steel-300">{s.body}</p>
              </li>
            ))}
          </ol>
          {call(
            "mt-10 inline-flex min-h-12 items-center justify-center rounded border border-white/60 px-6 font-bold tabular-nums text-white hover:bg-white/10",
          )}
        </div>
        <ShelfDrawing tone="dark" />
      </Container>
    </section>
  );
}

/** 맞춤 제작 문의 시 필요한 치수 안내 (견적 문의·맞춤 제작 페이지 공용) */
export function DimensionGuide({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const dimensions = [
    { title: "가로", body: "설치할 공간의 너비" },
    { title: "깊이", body: "물품을 올리는 데 필요한 폭" },
    { title: "높이", body: "원하는 선반 전체 높이" },
    { title: "단수", body: "필요한 선반 개수" },
  ];
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
      <div>
        <H className="text-[24px] font-extrabold lg:text-[28px]">맞춤 제작 문의 시 필요한 치수</H>
        <p className="mt-2 text-muted">단위는 mm로 재 주세요. 정확하지 않아도 대략적인 크기면 상담할 수 있습니다.</p>
        <dl className="mt-6 border-t-2 border-navy">
          {dimensions.map((d) => (
            <div key={d.title} className="grid grid-cols-[5rem_1fr] border-b border-line py-4">
              <dt className="font-bold">{d.title}</dt>
              <dd className="text-muted">{d.body}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ShelfDrawing caption="치수 안내용 개념도 · 실제 제작 도면이 아닙니다" className="max-w-[360px]" />
    </div>
  );
}

/** 선반 구조·치수 설명 그림 (사진이 아닌 개념도). tone: 배경 밝기 */
export function ShelfDrawing({
  tone = "light",
  caption = "설명용 그림 · 실제 제품 도면이 아닙니다",
  className = "",
}: {
  tone?: "light" | "dark";
  caption?: string;
  className?: string;
}) {
  const shelves = [70, 170, 270, 370];
  const dark = tone === "dark";
  return (
    <figure className={`mx-auto w-full max-w-[420px] ${className}`}>
      <svg
        viewBox="0 0 400 460"
        className={`w-full ${dark ? "text-steel-300" : "text-steel-600"}`}
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        {/* 뒤쪽 기둥·선반 (깊이) */}
        <g strokeOpacity="0.35" strokeWidth="1.5">
          <line x1="150" y1="30" x2="150" y2="370" />
          <line x1="330" y1="30" x2="330" y2="370" />
          {shelves.map((y) => (
            <line key={y} x1="150" y1={y - 40} x2="330" y2={y - 40} />
          ))}
        </g>
        {/* 깊이 연결선 */}
        <g strokeOpacity="0.5" strokeWidth="1.5">
          {shelves.map((y) => (
            <g key={y}>
              <line x1="90" y1={y} x2="150" y2={y - 40} />
              <line x1="270" y1={y} x2="330" y2={y - 40} />
            </g>
          ))}
        </g>
        {/* 앞쪽 기둥·선반 */}
        <g stroke={dark ? "#fff" : "var(--color-navy)"} strokeWidth="3">
          <line x1="90" y1="70" x2="90" y2="410" />
          <line x1="270" y1="70" x2="270" y2="410" />
          {shelves.map((y) => (
            <line key={y} x1="90" y1={y} x2="270" y2={y} />
          ))}
        </g>
        {/* 치수선 */}
        <g strokeWidth="1">
          <line x1="90" y1="440" x2="270" y2="440" />
          <line x1="90" y1="432" x2="90" y2="448" />
          <line x1="270" y1="432" x2="270" y2="448" />
          <line x1="50" y1="70" x2="50" y2="410" />
          <line x1="42" y1="70" x2="58" y2="70" />
          <line x1="42" y1="410" x2="58" y2="410" />
          <line x1="280" y1="425" x2="340" y2="385" />
        </g>
        <g fill="currentColor" stroke="none" fontSize="15" fontWeight="700">
          <text x="180" y="432" textAnchor="middle">
            가로
          </text>
          <text x="42" y="245" textAnchor="end">
            높이
          </text>
          <text x="350" y="388">
            깊이
          </text>
        </g>
      </svg>
      <figcaption className={`mt-3 text-center text-sm ${dark ? "text-steel-300" : "text-muted"}`}>{caption}</figcaption>
    </figure>
  );
}
