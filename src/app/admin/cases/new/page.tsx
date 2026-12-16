import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { Skeleton } from "../../Skeleton";
import { CaseForm } from "../CaseForm";

export const metadata: Metadata = { title: "새 시공사례", robots: { index: false, follow: false } };

export default function NewCasePage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6"><div className="max-w-[720px]">
      <Link href="/admin/cases" className="inline-flex min-h-11 items-center font-bold text-navy underline">← 시공사진 목록</Link>
      <h1 className="mt-1 text-[24px] font-extrabold">새 시공사진 올리기</h1>
      <Suspense fallback={<Skeleton />}>
        <Gate />
      </Suspense>
    </div></div>
  );
}

async function Gate() {
  if (!(await isAdmin())) redirect("/admin");
  return (
    <div className="mt-4">
      <CaseForm />
    </div>
  );
}
