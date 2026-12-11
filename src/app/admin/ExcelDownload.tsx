"use client";

import { useSyncExternalStore } from "react";

const KEY = "admin-excel-month";
const month = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 7);

// shortcut: 받은 기록은 이 브라우저에만 남는다, 여러 기기에서 받게 되면 서버에 저장한다
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
const due = () => {
  try {
    return localStorage.getItem(KEY) !== month();
  } catch {
    return false;
  }
};
const remember = () => {
  try {
    localStorage.setItem(KEY, month());
  } catch {}
  listeners.forEach((f) => f());
};

/** 엑셀 내려받기 버튼. 이번 달에 이 기기에서 받은 기록이 없으면 알림을 함께 보여 준다 */
export function ExcelDownload() {
  const show = useSyncExternalStore(subscribe, due, () => false);
  return (
    <div className={show ? "rounded-xl border border-line bg-steel-50 p-3" : ""}>
      {show && <p className="mb-2 font-bold text-navy">이번 달 엑셀 파일을 받아 주세요.</p>}
      {/* Link가 아닌 a: 파일 내려받기 */}
      <a href="/admin/export" download onClick={remember} className="inline-flex min-h-12 items-center rounded-lg border border-navy bg-white px-4 font-bold text-navy">
        엑셀 파일 내려받기
      </a>
      <p className="mt-2 text-sm text-muted">월 1회 받기를 권합니다. 손님 연락처가 들어 있으니 가게 PC에 보관해 주세요.</p>
    </div>
  );
}
