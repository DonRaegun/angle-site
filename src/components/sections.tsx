import Link from "next/link";
import { products } from "@/content/products";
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
  { title: "가정·베란다", note: "생활용품 수납", slugs: ["assembly-angle", "boltless-angle"] },
  { title: "사무실·매장", note: "서류·상품 정리", slugs: ["boltless-angle", "light-rack"] },
  { title: "공장·작업장", note: "공구·부품 보관", slugs: ["light-rack", "heavy-rack"] },
  { title: "창고·물류", note: "재고·무거운 물품 보관", slugs: ["heavy-rack", "light-rack"] },
] as const;

/** 용도별 찾기 — 쓰는 곳을 고르면 어울리는 제품으로 연결 */
export function UseFinder() {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {uses.map((u) => (
        <li key={u.title} className="border border-line p-4 sm:p-5">
          <h3 className="font-bold sm:text-lg">{u.title}</h3>
          <p className="mt-1 text-sm text-muted sm:text-[15px]">{u.note}</p>
          <ul className="mt-3 grid gap-1">
            {u.slugs.map((s) => (
              <li key={s}>
                <Link href={`/products/${s}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-navy hover:underline">
                  {products.find((p) => p.slug === s)?.name}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** 제품 비교표 — 확인된 사실만. 하중 등 수치는 사업주 확인 후 추가 */
export function ProductCompare() {
  const rows = [
    // 어울리는 곳: 위 용도별 찾기와 같은 추정(사업주 확인 필요)
    ["조립식앵글", "베란다·창고 맞춤 수납", "볼트·너트 체결", "원하는 길이로 절단", "620은 청회색·백색·아연, 420은 청회색·백색"],
    ["무볼트앵글", "가정·사무실 수납", "볼트 없이 끼움", "선반 높이를 단별로 조절", "가로·깊이 300~1200mm(100mm 단위)·450mm, 백색"],
    ["경량랙", "매장·사무실 상품·박스 보관", "기둥 프레임 + 빔", "독립형·연결형", "—"],
    ["중량랙", "공장·창고 무거운 물품 보관", "기둥·빔·보강 구조", "독립형·연결형", "—"],
  ];
  const heads = ["제품", "어울리는 곳", "결합 방식", "구성", "규격·색상"];
  return (
    // 휴대폰에서는 옆으로 밀지 않게 제품별로 세로로 쌓는다
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[15px] max-sm:block sm:min-w-[40rem]">
        <caption className="sr-only">제품 4종 비교</caption>
        <thead className="max-sm:sr-only">
          <tr className="border-b-2 border-navy">
            {heads.map((h) => (
              <th key={h} scope="col" className="py-3 pr-4 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block max-sm:border-t-2 max-sm:border-navy">
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-line max-sm:block max-sm:py-3">
              <th scope="row" className="py-3 pr-4 font-bold max-sm:block max-sm:py-0 max-sm:text-base">
                {r[0]}
              </th>
              {r.slice(1).map((c, i) => (
                <td key={i} className="py-3 pr-4 text-muted max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:gap-2 max-sm:py-0 max-sm:pt-1">
                  <span aria-hidden="true" className="font-bold text-ink sm:hidden">{heads[i + 1]}</span>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 제품 카탈로그 — 사진·이름·특징. 모바일은 가로형 목록으로 짧게 */
export function ProductCatalog({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.slug} className="flex flex-col border-b border-line pb-5 last:border-0 sm:border-0 sm:pb-0">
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
          {/* 카드 링크 밖에 둔다 (링크 안에 링크 불가). 눌러 들어가면 제품이 골라진 견적 양식 */}
          <Link
            href={`/quote?type=custom&product=${p.slug}`}
            className="mt-3 ml-[8.5rem] flex min-h-11 items-center justify-center rounded border border-navy px-4 text-[15px] font-bold text-navy hover:bg-navy hover:text-white sm:mt-auto sm:ml-0"
          >
            <span className="sr-only">{p.name} </span>견적 문의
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
    { title: "수령·설치", body: "가게에서 직접 가져가시거나 출장 설치를 맡기실 수 있습니다. 설치비는 견적에 함께 안내해 드립니다." },
  ];
  return (
    <section className="on-dark relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="bg-holes-dark absolute inset-0" />
      <Container className="relative py-12 lg:py-[72px]">
        <Eyebrow dark>진행 순서</Eyebrow>
        <h2 className="text-[26px] font-extrabold lg:text-[34px]">치수만 알려 주시면 바로 견적</h2>
        {/* 휴대폰에서도 2×2 — 한 줄씩 쌓으면 한 화면을 넘는다 */}
        <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 lg:mt-10 lg:grid-cols-4 lg:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-white/30 pt-5 lg:pr-8">
              <span className="text-[32px] leading-none font-extrabold text-white/40 tabular-nums lg:text-[40px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-2 text-lg font-bold lg:mt-3 lg:text-xl">{s.title}</p>
              <p className="mt-1.5 break-keep text-[15px] text-white/90 lg:mt-2">{s.body}</p>
            </li>
          ))}
        </ol>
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
    { title: "칸", body: "선반과 선반 사이 공간. 4단이면 3칸입니다 (단수와 다름)" },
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
      <div>
        <ShelfDrawing caption="치수 안내용 개념도 · 실제 제작 도면이 아닙니다" className="max-w-[360px]" />
        <p className="mt-4 max-w-[360px] text-[15px] text-muted">
          예시) 그림처럼 선반이 4개면 <strong className="text-ink">4단</strong>이고, 선반 사이 공간이 3곳이라 <strong className="text-ink">3칸</strong>입니다.
        </p>
      </div>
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
