import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { paginate } from "@/content/cases";
import { isAdmin } from "@/lib/admin";
import { listCases } from "@/lib/adminCases";
import { imageSrc } from "@/lib/siteCases";
import { Skeleton } from "../Skeleton";
import { btnGhost, btnPrimary, card, field } from "../ui";
import { deleteCase } from "./actions";
import { DeleteButton } from "./DeleteButton";

export const metadata: Metadata = { title: "시공사례 관리", robots: { index: false, follow: false } };

const PER_PAGE = 8;
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? "";
const href = (q: string, page: number) => {
  const s = new URLSearchParams();
  if (q) s.set("q", q);
  if (page > 1) s.set("page", String(page));
  return s.size ? `/admin/cases?${s}` : "/admin/cases";
};

export default function AdminCasesPage(props: PageProps<"/admin/cases">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[24px] font-extrabold">시공사례</h1>
        <Link href="/admin/cases/new" className={`${btnPrimary} min-h-12 w-full sm:w-auto`}>＋ 새 사례 올리기</Link>
      </div>
      <Suspense fallback={<Skeleton />}>
        <Content searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin/cases">, "searchParams">) {
  if (!(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const all = await listCases();
  const word = q.toLowerCase();
  const found = q ? all.filter((c) => [c.title, c.kind, c.purpose, c.region, c.work].join(" ").toLowerCase().includes(word)) : all;
  const { items, page, pages } = paginate(found, Number(one(sp.page)) || 1, PER_PAGE);
  return (
    <>
      <form action="/admin/cases" className="mt-4 flex gap-2">
        <input type="search" name="q" defaultValue={q} placeholder="제목·제품·장소·지역으로 찾기" aria-label="사례 검색" className={field} />
        <button className={`${btnPrimary} shrink-0`}>검색</button>
      </form>
      <p className="mt-3 text-muted">
        {q ? `“${q}” 검색 결과 ${found.length}건` : `사이트에 나오는 사례 ${all.length}건`}
        {q && <Link href="/admin/cases" className="ml-3 font-bold text-navy underline">검색 지우기</Link>}
      </p>
      {all.length === 0 && <p className="mt-3 text-muted">관리 목록이 비어 있어요. 기존 사례를 옮기는 SQL을 아직 실행하지 않았다면 먼저 실행해 주세요.</p>}
      {all.length > 0 && found.length === 0 && <p className="mt-3 font-bold">찾는 사례가 없어요. 다른 말로 찾아 보세요.</p>}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((c) => (
          <li key={c.slug} className={`${card} grid content-between gap-3`}>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {c.images[0] && <img src={imageSrc(c.images[0])} alt="" className="size-20 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <Link href={`/cases/${c.slug}`} className="line-clamp-2 font-bold underline">{c.title}</Link>
                <span className="text-[15px] text-muted">{c.purpose} · 사진 {c.images.length}장</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <Link href={`/admin/cases/${c.slug}`} className={`${btnGhost} min-h-12 flex-1`}>수정</Link>
              <form action={deleteCase}>
                <input type="hidden" name="slug" value={c.slug} />
                <DeleteButton />
              </form>
            </div>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="쪽 이동" className="mt-5 grid grid-cols-[minmax(0,9rem)_1fr_minmax(0,9rem)] items-center gap-3 text-center">
          {page > 1 ? <Link href={href(q, page - 1)} className={`${btnGhost} min-h-12`}>← 이전</Link> : <span />}
          <span className="font-bold">{page} / {pages} 페이지</span>
          {page < pages ? <Link href={href(q, page + 1)} className={`${btnGhost} min-h-12`}>다음 →</Link> : <span />}
        </nav>
      )}
    </>
  );
}
