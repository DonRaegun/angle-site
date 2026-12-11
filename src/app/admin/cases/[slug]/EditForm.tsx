"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveCase, type CaseState } from "../actions";
import { CaseFields, type CaseDefaults } from "../CaseFields";

export function EditForm({ slug, defaults }: { slug: string; defaults: CaseDefaults }) {
  const [state, formAction, pending] = useActionState<CaseState, FormData>(saveCase.bind(null, slug), { status: "idle" });
  return (
    <form action={formAction} className="grid gap-4 rounded border border-line bg-white p-5">
      <CaseFields defaults={defaults} />
      {state.status === "error" && <p role="alert" className="font-bold text-accent">{state.message}</p>}
      <button disabled={pending} className="min-h-13 rounded bg-navy font-bold text-white disabled:opacity-60">
        {pending ? "저장 중…" : "저장하기"}
      </button>
      <Link href="/admin/cases" className="inline-flex min-h-11 items-center justify-center text-muted underline">취소</Link>
    </form>
  );
}
