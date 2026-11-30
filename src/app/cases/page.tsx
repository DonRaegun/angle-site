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
    "inline-flex min-h-11 items-center rounded border px-3 text-[15px] border-line aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 shrink-0 text-sm font-bold">{label}</span>
      <Link href={href(undefined)} aria-current={!current[name]} className={chip}>
        전체
      </Link>
      {options.map((o) => (
        <Link key={o.value} href={href(o.value)} aria-current={current[name] === o.value} className={chip}>
          {o.label}
        </Link>
      ))}
    </div>
  );
}

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default function CasesPage(props: PageProps<"/cases">) {
  return (
    <Container>
      <PageTitle lead="직접 제작하고 설치한 사례입니다.">시공사례</PageTitle>
      {/* 필터는 요청 시점 값(searchParams)이므로 정적 껍데기 안에서 스트리밍 */}
      {/* fallback에 전체 목록을 두면 필터 결과 전에 다른 사례가 잠깐 보이므로 빈 자리만 둔다 */}
      <Suspense fallback={<div className="min-h-[50vh]" />}>
        <FilteredResults searchParams={props.searchParams} />
      </Suspense>
    </Container>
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
      <nav aria-label="시공사례 필터" className="grid gap-3 py-4">
        <FilterLinks
          label="제품"
          name="product"
          current={current}
          options={products.map((p) => ({ value: p.slug, label: p.name }))}
        />
        <FilterLinks label="용도" name="purpose" current={current} options={purposes.map((p) => ({ value: p, label: p }))} />
      </nav>
      <div className="py-4">
        <CaseList items={list} />
      </div>
    </>
  );
}
