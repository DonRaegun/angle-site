"use client";

import { useState } from "react";
import { login } from "./actions";

export function LoginForm({ wrong }: { wrong: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <form action={login} className="mx-auto mt-10 grid max-w-sm gap-4 rounded-2xl border border-line bg-white p-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.webp" alt="" className="mx-auto w-16" />
      <p className="text-center text-2xl font-extrabold">대한앵글산업 관리</p>
      <div className="grid gap-1.5">
        <label htmlFor="admin-password" className="font-bold">비밀번호</label>
        <div className="flex items-center rounded-xl border border-steel-300 focus-within:border-navy">
          <input id="admin-password" type={show ? "text" : "password"} name="password" required autoComplete="current-password" className="min-h-14 min-w-0 flex-1 rounded-xl px-3 text-lg" />
          <button type="button" onClick={() => setShow(!show)} className="min-h-14 px-4 font-bold text-navy">{show ? "숨기기" : "보기"}</button>
        </div>
      </div>
      {wrong && <p role="alert" className="font-bold text-accent">비밀번호를 확인해 주세요.</p>}
      <button className="min-h-14 rounded-xl bg-navy text-lg font-bold text-white">들어가기</button>
    </form>
  );
}
