// 관리 화면 공용 모양. 휴대폰은 큰 버튼, PC는 같은 모양에 배치만 넓게
export const card = "rounded-xl border border-line bg-white p-4 sm:p-5";
export const field = "min-h-13 w-full rounded-lg border border-steel-300 bg-white px-3 text-[17px]";
export const btn = "inline-flex min-h-14 items-center justify-center rounded-xl px-6 text-lg font-bold disabled:opacity-60";
export const btnPrimary = `${btn} bg-navy text-white`;
export const btnGhost = `${btn} border border-navy bg-white text-navy`;
// 수정 화면의 저장 줄: 화면 아래에 붙어 따라온다
export const saveBar = "sticky bottom-0 z-20 grid gap-2 border-t border-line bg-white py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]";
export const linkDanger = "inline-flex min-h-12 items-center justify-center rounded-lg border border-accent px-4 font-bold text-accent";
