import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { listUploadedCases } from "@/lib/adminCases";
import { photoUrl } from "@/lib/siteCases";
import { Skeleton } from "../Skeleton";
import { deleteCase } from "./actions";
import { CaseForm } from "./CaseForm";

export const metadata: Metadata = { title: "시공사례 관리", robots: { index: false, follow: false } };

export default function AdminCasesPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-5 sm:px-6">
      <h1 className="text-[22px] font-extrabold">시공사례 관리</h1>
      <Suspense fallback={<Skeleton />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  if (!(await isAdmin())) redirect("/admin");
  const list = await listUploadedCases();
  return (
    <>
      <p className="mt-2 text-muted">사진을 올리면 사이트의 시공사례에 바로 나옵니다.</p>
      <div className="mt-4">
        <CaseForm />
      </div>
      <h2 className="mt-8 text-[18px] font-extrabold">올린 사례 {list.length}건</h2>
      {list.length === 0 && <p className="mt-2 text-muted">아직 올린 사례가 없습니다.</p>}
      <ul className="mt-3 grid gap-2">
        {list.map((c) => (
          <li key={c.slug} className="flex items-center gap-3 rounded border border-line bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.images[0] && <img src={photoUrl(c.images[0].path)} alt="" className="size-16 shrink-0 rounded object-cover" />}
            <div className="min-w-0 flex-1">
              <Link href={`/cases/${c.slug}`} className="block truncate font-bold underline">{c.title}</Link>
              <span className="text-[15px] text-muted">{c.date} · 사진 {c.images.length}장</span>
            </div>
            <Link href={`/admin/cases/${c.slug}`} className="inline-flex min-h-11 items-center px-2 text-navy underline">수정</Link>
            <form action={deleteCase}>
              <input type="hidden" name="slug" value={c.slug} />
              <button className="min-h-11 px-2 text-accent underline">삭제</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
