/** 데이터를 받는 동안 먼저 보여 주는 화면 틀 */
export function Skeleton() {
  return (
    <div role="status" className="mt-4 grid animate-pulse gap-3 motion-reduce:animate-none">
      <span className="font-bold text-muted">불러오는 중…</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-20 rounded border border-line bg-white" />
      ))}
    </div>
  );
}
