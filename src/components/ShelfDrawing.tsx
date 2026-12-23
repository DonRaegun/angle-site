/** 가로·깊이·높이 위치를 알려 주는 선반 개념도 */
export function ShelfDrawing({ className = "" }: { className?: string }) {
  const shelves = [70, 170, 270, 370];
  return (
    <div className={`mx-auto w-full ${className}`}>
      <svg
        viewBox="0 0 400 480"
        className="w-full overflow-visible text-steel-600"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        {/* 뒤쪽 기둥·선반 (깊이) */}
        <g strokeOpacity="0.35" strokeWidth="1.5">
          <line x1="150" y1="30" x2="150" y2="370" />
          <line x1="330" y1="30" x2="330" y2="370" />
          {shelves.map((y) => (
            <line key={y} x1="150" y1={y - 40} x2="330" y2={y - 40} />
          ))}
        </g>
        {/* 깊이 연결선 */}
        <g strokeOpacity="0.5" strokeWidth="1.5">
          {shelves.map((y) => (
            <g key={y}>
              <line x1="90" y1={y} x2="150" y2={y - 40} />
              <line x1="270" y1={y} x2="330" y2={y - 40} />
            </g>
          ))}
        </g>
        {/* 앞쪽 기둥·선반 */}
        <g stroke="var(--color-navy)" strokeWidth="3">
          <line x1="90" y1="70" x2="90" y2="410" />
          <line x1="270" y1="70" x2="270" y2="410" />
          {shelves.map((y) => (
            <line key={y} x1="90" y1={y} x2="270" y2={y} />
          ))}
        </g>
        {/* 치수선 */}
        <g strokeWidth="1">
          <line x1="90" y1="440" x2="270" y2="440" />
          <line x1="90" y1="432" x2="90" y2="448" />
          <line x1="270" y1="432" x2="270" y2="448" />
          <line x1="50" y1="70" x2="50" y2="410" />
          <line x1="42" y1="70" x2="58" y2="70" />
          <line x1="42" y1="410" x2="58" y2="410" />
          <line x1="280" y1="425" x2="340" y2="385" />
        </g>
        <g fill="currentColor" stroke="none" fontSize="24" fontWeight="700">
          <text x="180" y="470" textAnchor="middle">
            가로
          </text>
          <text x="42" y="245" textAnchor="end">
            높이
          </text>
          <text x="350" y="388">
            깊이
          </text>
        </g>
      </svg>
</div>
  );
}
