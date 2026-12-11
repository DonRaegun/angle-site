import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { listCases } from "@/lib/adminCases";
import { imageSrc } from "@/lib/siteCases";
import { Skeleton } from "../Skeleton";
import { btnGhost, card } from "../ui";
import { deleteCase } from "./actions";
import { CaseForm } from "./CaseForm";
import { DeleteButton } from "./DeleteButton";
import Link from "next/link";

export const metadata: Metadata = { title: "시공사례 관리", robots: { index: false, follow: false } };

export default function AdminCasesPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-5 sm:px-6 lg:max-w-[1200px]">
      <h1 className="text-[24px] font-extrabold">시공사례</h1>
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  if (!(await isAdmin())) redirect("/admin");
  const list = await listCases();
  return (
    <div className="mt-4 grid items-start gap-6 lg:grid-cols-[26rem_minmax(0,1fr)]">
      <section aria-labelledby="new-case">
        <h2 id="new-case" className="mb-3 text-[19px] font-extrabold">새 사례 올리기</h2>
        <CaseForm />
      </section>
      <section aria-labelledby="case-list">
        <h2 id="case-list" className="mb-3 text-[19px] font-extrabold">사이트에 나오는 사례 {list.length}건</h2>
        {list.length === 0 && <p className="text-muted">관리 목록이 비어 있어요. 기존 사례를 옮기는 SQL을 아직 실행하지 않았다면 먼저 실행해 주세요.</p>}
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((c) => (
            <li key={c.slug} className={`${card} grid gap-3`}>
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
      </section>
    </div>
  );
}
