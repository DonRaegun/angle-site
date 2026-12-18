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
        {/* 포커스 표시는 칸 안의 입력창이 아니라 바깥 틀 하나로 (입력창에 따로 생기면 이중 테두리처럼 보임) */}
        <div className="flex items-center rounded-xl border border-steel-300 focus-within:border-navy focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-navy">
          {/* 사이트 전체의 포커스 규칙(globals.css)이 클래스보다 우선하므로 ! 로 눌러 둔다 */}
          <input id="admin-password" type={show ? "text" : "password"} name="password" required autoComplete="current-password" className="min-h-14 min-w-0 flex-1 rounded-l-xl px-3 text-lg focus-visible:outline-none!" />
          <button type="button" onClick={() => setShow(!show)} className="min-h-14 px-4 font-bold text-navy">{show ? "숨기기" : "보기"}</button>
        </div>
      </div>
      {wrong && <p role="alert" className="font-bold text-accent">비밀번호를 확인해 주세요.</p>}
      <button className="min-h-14 rounded-xl bg-navy text-lg font-bold text-white">들어가기</button>
    </form>
  );
}
