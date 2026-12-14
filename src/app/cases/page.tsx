import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { filterCases, paginate, purposes } from "@/content/cases";
import { allCases } from "@/lib/siteCases";
import { products } from "@/content/products";
import { Container, PageTitle } from "@/components/ui";
import { CaseList } from "@/components/CaseList";

export const metadata: Metadata = {
  title: "시공사례",
  description: "앵글 선반과 랙의 제작·설치 사례.",
  alternates: { canonical: "/cases" },
};

type Filter = { product?: string; purpose?: string };

const PER_PAGE = 8; // 1280px 이상 4열 × 2줄, 그보다 좁은 화면은 3열·2열(마지막 줄이 비는 건 감수)

/** 필터를 유지한 목록 주소. page가 1이면 생략 */
function listHref(f: Filter, page = 1) {
  const q = new URLSearchParams();
  if (f.product) q.set("product", f.product);
  if (f.purpose) q.set("purpose", f.purpose);
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `/cases?${s}` : "/cases";
}

function FilterLinks({
  label,
  name,
  options,
  current,
}: {
  label: string;
  name: keyof Filter;
  options: { value: string; label: string }[];
  current: Filter;
}) {
  // 필터를 바꾸면 1쪽부터
  const href = (value?: string) => listHref({ ...current, [name]: value });
  const chip =
    "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border px-4 text-[15px] font-bold border-line bg-white hover:border-navy aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white";
  return (
    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[4rem_minmax(0,1fr)]">
      <span className="text-sm font-bold text-muted">{label}</span>
      {/* 휴대폰은 한 줄로 옆으로 밀어 보기 (사진이 첫 화면에 보이게) */}
      <div className="flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] max-sm:pr-10 max-sm:[mask-image:linear-gradient(to_right,black_80%,transparent)] sm:flex-wrap">
      <Link href={href(undefined)} aria-current={!current[name]} className={chip}>
        전체
      </Link>
      {options.map((o) => (
        <Link key={o.value} href={href(o.value)} aria-current={current[name] === o.value} className={chip}>
          {o.label}
        </Link>
      ))}
      </div>
    </div>
  );
}

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default function CasesPage(props: PageProps<"/cases">) {
  return (
    <>
      <PageTitle eyebrow="시공사례" lead="시공한 현장 사진입니다. 제품과 용도로 골라 볼 수 있습니다.">
        시공사례
      </PageTitle>
      <Container>
      {/* 필터는 요청 시점 값(searchParams)이므로 정적 껍데기 안에서 스트리밍 */}
      {/* fallback에 전체 목록을 두면 필터 결과 전에 다른 사례가 잠깐 보이므로 빈 자리만 둔다 */}
      <Suspense fallback={<div className="min-h-[50vh]" />}>
        <FilteredResults searchParams={props.searchParams} />
      </Suspense>
      </Container>
    </>
  );
}

async function FilteredResults({ searchParams }: { searchParams: PageProps<"/cases">["searchParams"] }) {
  const sp = await searchParams;
  return <Results current={{ product: one(sp.product), purpose: one(sp.purpose) }} page={Number(one(sp.page) ?? 1)} />;
}

async function Results({ current, page: wanted }: { current: Filter; page: number }) {
  const all = await allCases();
  const list = filterCases(all, current.product, current.purpose);
  const { items, page, pages } = paginate(list, wanted, PER_PAGE);
  // 사례가 하나도 없는 선택지는 숨긴다 (눌러서 0건이 나오지 않게). 지금 고른 것은 남긴다
  const has = (name: keyof Filter, value: string) =>
    current[name] === value || filterCases(all, name === "product" ? value : undefined, name === "purpose" ? value : undefined).length > 0;
  return (
    <>
      <nav aria-label="시공사례 필터" className="grid gap-2 border-b border-line py-4 sm:gap-4 sm:py-8">
        <FilterLinks
          label="제품"
          name="product"
          current={current}
          options={products.filter((p) => has("product", p.slug)).map((p) => ({ value: p.slug, label: p.name }))}
        />
        <FilterLinks label="용도" name="purpose" current={current} options={purposes.filter((p) => has("purpose", p)).map((p) => ({ value: p, label: p }))} />
      </nav>
      <p className="pt-4 text-[15px] text-muted sm:pt-8">
        {list.length}건{pages > 1 && ` · ${page}/${pages}쪽`}
      </p>
      <div className="pt-4 pb-16 lg:pb-24">
        <CaseList items={items} dense />
        {pages > 1 && <Pager current={current} page={page} pages={pages} />}
      </div>
    </>
  );
}

/** 쪽 번호: 이전 · 1 2 3 · 다음 */
// shortcut: 모든 쪽 번호를 다 보여 준다 — 쪽이 10개를 넘으면 중간을 … 으로 줄이기
function Pager({ current, page, pages }: { current: Filter; page: number; pages: number }) {
  const box = "inline-flex min-h-11 min-w-11 items-center justify-center border border-line px-3 font-bold hover:border-navy";
  return (
    <nav aria-label="시공사례 쪽 번호" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={listHref(current, page - 1)} className={box}>
          <span aria-hidden="true">←</span>
          <span className="ml-1">이전</span>
        </Link>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={listHref(current, n)}
          aria-current={n === page ? "page" : undefined}
          aria-label={`${n}쪽`}
          className={`${box} tabular-nums aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white`}
        >
          {n}
        </Link>
      ))}
      {page < pages && (
        <Link href={listHref(current, page + 1)} className={box}>
          <span className="mr-1">다음</span>
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </nav>
  );
}
