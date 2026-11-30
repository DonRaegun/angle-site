import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cases, filterCases, purposes } from "@/content/cases";
import { products } from "@/content/products";
import { Container, PageTitle } from "@/components/ui";
import { CaseList } from "@/components/CaseList";

export const metadata: Metadata = {
  title: "시공사례",
  description: "앵글 선반과 랙의 제작·설치 사례.",
  alternates: { canonical: "/cases" },
};

type Filter = { product?: string; purpose?: string };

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
  const href = (value?: string) => {
    const q = new URLSearchParams();
    const next = { ...current, [name]: value };
    if (next.product) q.set("product", next.product);
    if (next.purpose) q.set("purpose", next.purpose);
    const s = q.toString();
    return s ? `/cases?${s}` : "/cases";
  };
  const chip =
    "inline-flex min-h-11 items-center border px-4 text-[15px] font-bold border-line bg-white hover:border-navy aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white";
  return (
    <div className="grid gap-2 sm:grid-cols-[4rem_1fr] sm:items-center">
      <span className="text-sm font-bold text-muted">{label}</span>
      <div className="flex flex-wrap gap-2">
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
      <PageTitle eyebrow="시공사례" lead="직접 제작하고 설치한 현장 사진입니다. 제품과 용도로 골라 볼 수 있습니다.">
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
  return <Results current={{ product: one(sp.product), purpose: one(sp.purpose) }} />;
}

function Results({ current }: { current: Filter }) {
  const list = filterCases(cases, current.product, current.purpose);
  return (
    <>
      <nav aria-label="시공사례 필터" className="grid gap-4 border-b border-line py-8">
        <FilterLinks
          label="제품"
          name="product"
          current={current}
          options={products.map((p) => ({ value: p.slug, label: p.name }))}
        />
        <FilterLinks label="용도" name="purpose" current={current} options={purposes.map((p) => ({ value: p, label: p }))} />
      </nav>
      <p className="pt-8 text-[15px] text-muted">{list.length}건</p>
      <div className="pt-4 pb-16 lg:pb-24">
        <CaseList items={list} />
      </div>
    </>
  );
}
